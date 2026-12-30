import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const MOBILE_ROOT = path.resolve(__dirname, '..');
const DEFAULT_PORT = 5174;
const VIRTUAL_NIC_PATTERN = /(vethernet|hyper-v|wsl|docker|virtualbox|vmware|loopback|vbox)/i;

function readEnvFileVar(key) {
  const envPath = path.join(MOBILE_ROOT, '.env');
  if (!fs.existsSync(envPath)) return null;

  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIndex = trimmed.indexOf('=');
    if (eqIndex <= 0) continue;
    if (trimmed.slice(0, eqIndex).trim() === key) {
      return trimmed.slice(eqIndex + 1).trim();
    }
  }
  return null;
}

function getLocalIpv4Candidates() {
  const interfaces = os.networkInterfaces();
  const candidates = [];

  for (const [name, entries] of Object.entries(interfaces)) {
    if (!entries) continue;
    for (const entry of entries) {
      if (entry.family !== 'IPv4' || entry.internal) continue;
      candidates.push({
        name,
        address: entry.address,
        virtual: VIRTUAL_NIC_PATTERN.test(name),
      });
    }
  }

  return candidates;
}

function resolveLanIp() {
  const explicitHost = process.env.MOBILE_DEV_HOST?.trim();
  if (explicitHost) return explicitHost;

  const candidates = getLocalIpv4Candidates();
  const apiUrl = readEnvFileVar('VITE_API_URL');
  let preferredHost = null;

  if (apiUrl) {
    try {
      preferredHost = new URL(apiUrl).hostname;
    } catch {
      preferredHost = null;
    }
  }

  if (preferredHost) {
    const exactMatch = candidates.find((c) => c.address === preferredHost);
    if (exactMatch) return exactMatch.address;
  }

  const wifiOrLan = candidates.find(
    (c) => !c.virtual && /(wi-?fi|wlan|ethernet)/i.test(c.name),
  );
  if (wifiOrLan) return wifiOrLan.address;

  const physical = candidates.find((c) => !c.virtual);
  if (physical) return physical.address;

  return candidates[0]?.address ?? preferredHost ?? '127.0.0.1';
}

function resolveAndroidEnv() {
  const env = { ...process.env };
  delete env.NODE_OPTIONS;
  delete env.ELECTRON_RUN_AS_NODE;

  const defaultJavaHome = 'C:\\Program Files\\Android\\Android Studio\\jbr';
  const localAppData = env.LOCALAPPDATA ?? path.join(os.homedir(), 'AppData', 'Local');
  const defaultSdkHome = path.join(localAppData, 'Android', 'Sdk');

  if (!env.JAVA_HOME && fs.existsSync(defaultJavaHome)) {
    env.JAVA_HOME = defaultJavaHome;
  }
  if (!env.ANDROID_HOME && fs.existsSync(defaultSdkHome)) {
    env.ANDROID_HOME = defaultSdkHome;
  }
  return env;
}

function resolveAdbExecutable(env) {
  const sdkHome = env.ANDROID_HOME;
  if (sdkHome) {
    const candidate = path.join(
      sdkHome,
      'platform-tools',
      process.platform === 'win32' ? 'adb.exe' : 'adb',
    );
    if (fs.existsSync(candidate)) return candidate;
  }
  return 'adb';
}

function detectPhysicalDeviceTarget(env) {
  const explicitTarget = process.env.CAP_TARGET?.trim();
  if (explicitTarget) return explicitTarget;

  const adb = resolveAdbExecutable(env);
  try {
    const output = execFileSync(adb, ['devices'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
    const online = output
      .split(/\r?\n/)
      .slice(1)
      .map((line) => line.trim().split(/\s+/))
      .filter((parts) => parts.length >= 2 && parts[1] === 'device')
      .map((parts) => parts[0]);

    const physical = online.filter((id) => !id.startsWith('emulator-'));
    if (physical.length === 0) return null;

    const wifiTarget = physical.find(
      (id) => /^\d+\.\d+\.\d+\.\d+:\d+$/.test(id) || /_adb-tls-connect\._tcp/i.test(id),
    );
    return wifiTarget ?? physical[0];
  } catch {
    return null;
  }
}

function waitForPort(port, timeoutMs = 30000) {
  const startedAt = Date.now();
  return new Promise((resolve, reject) => {
    const attempt = () => {
      const socket = net.createConnection({ port, host: '127.0.0.1' });
      socket.once('connect', () => {
        socket.destroy();
        resolve();
      });
      socket.once('error', () => {
        socket.destroy();
        if (Date.now() - startedAt >= timeoutMs) {
          reject(new Error(`Timed out waiting for Vite dev server on port ${port}.`));
          return;
        }
        setTimeout(attempt, 250);
      });
    };
    attempt();
  });
}

function snapshotAndroidCapConfig() {
  const trackedPaths = [
    path.join(MOBILE_ROOT, 'android', 'app', 'src', 'main', 'assets', 'capacitor.config.json'),
    path.join(MOBILE_ROOT, 'android', 'app', 'src', 'main', 'AndroidManifest.xml'),
    path.join(
      MOBILE_ROOT,
      'android',
      'app',
      'src',
      'main',
      'res',
      'xml',
      'network_security_config.xml',
    ),
  ];
  const snapshots = trackedPaths.map((filePath) => ({
    filePath,
    existed: fs.existsSync(filePath),
    content: fs.existsSync(filePath) ? fs.readFileSync(filePath, 'utf8') : null,
  }));

  return () => {
    for (const snap of snapshots) {
      try {
        if (!snap.existed) {
          if (fs.existsSync(snap.filePath)) {
            fs.rmSync(snap.filePath, { force: true });
          }
          continue;
        }
        if (snap.content !== null) {
          const current = fs.existsSync(snap.filePath)
            ? fs.readFileSync(snap.filePath, 'utf8')
            : null;
          if (current !== snap.content) {
            fs.writeFileSync(snap.filePath, snap.content, 'utf8');
          }
        }
      } catch {
        continue;
      }
    }
  };
}

async function main() {
  const dryRun = process.argv.includes('--dry-run');
  const port = Number(process.env.MOBILE_DEV_PORT ?? DEFAULT_PORT);
  const lanIp = resolveLanIp();
  const liveUrl = process.env.MOBILE_DEV_URL?.trim() || `http://${lanIp}:${port}`;
  const env = resolveAndroidEnv();
  const target = detectPhysicalDeviceTarget(env);
  const capBin = path.join(MOBILE_ROOT, 'node_modules', '@capacitor', 'cli', 'bin', 'capacitor');
  const capArgs = [capBin, 'run', 'android', '--url', liveUrl];

  if (target) {
    capArgs.push('--target', target);
  }

  if (dryRun) {
    console.log(JSON.stringify({ liveUrl, target, command: `npx cap ${capArgs.slice(1).join(' ')}` }));
    return;
  }

  console.log(`[mobile:live-reload] Waiting for Vite dev server on port ${port}...`);
  await waitForPort(port);

  const restoreAndroidCapConfig = snapshotAndroidCapConfig();

  console.log(`[mobile:live-reload] Launching Capacitor Live Reload at ${liveUrl}`);
  const child = spawn(process.execPath, capArgs, {
    cwd: MOBILE_ROOT,
    env,
    stdio: 'inherit',
  });

  const cleanupAndExit = (signal) => {
    if (!child.killed) {
      child.kill(signal);
    }
    restoreAndroidCapConfig?.();
  };

  process.on('SIGINT', () => cleanupAndExit('SIGINT'));
  process.on('SIGTERM', () => cleanupAndExit('SIGTERM'));
  process.on('exit', () => {
    restoreAndroidCapConfig?.();
  });

  child.on('exit', (code) => {
    restoreAndroidCapConfig?.();
    process.exit(code ?? 0);
  });
}

void main().catch((error) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
});
