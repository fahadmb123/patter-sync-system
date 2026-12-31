package com.pattersync.mobile;

import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import androidx.core.content.FileProvider;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.BufferedInputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.atomic.AtomicBoolean;

@CapacitorPlugin(name = "AppUpdater")
public class AppUpdaterPlugin extends Plugin {

    private static final int MAX_REDIRECTS = 6;
    private static final int CONNECT_TIMEOUT_MS = 15_000;
    private static final int READ_TIMEOUT_MS = 30_000;
    private static final long PROGRESS_THROTTLE_MS = 120L;
    private static final String UPDATES_SUBDIR = "updates";
    private static final String APK_FILENAME = "pattersync-update.apk";
    private static final String TEMP_APK_FILENAME = "pattersync-update.apk.part";

    private final ExecutorService executor = Executors.newSingleThreadExecutor();
    private final AtomicBoolean downloadInProgress = new AtomicBoolean(false);
    private volatile File pendingInstallApk = null;

    @PluginMethod
    public void downloadAndInstall(PluginCall call) {
        String rawUrl = call.getString("url");
        if (rawUrl == null || !rawUrl.trim().startsWith("https://")) {
            call.reject("Invalid HTTPS APK URL");
            return;
        }

        if (!downloadInProgress.compareAndSet(false, true)) {
            call.reject("An update download is already in progress");
            return;
        }

        final String apkUrl = rawUrl.trim();
        executor.execute(() -> {
            try {
                File apkFile = downloadApkFile(apkUrl);
                installOrRequestPermission(apkFile, call);
            } catch (Exception ex) {
                call.reject("Failed to download update: " + ex.getMessage(), ex);
            } finally {
                downloadInProgress.set(false);
            }
        });
    }

    @PluginMethod
    public void installDownloadedApk(PluginCall call) {
        File target = pendingInstallApk != null ? pendingInstallApk : resolveApkFile();
        if (!target.exists() || target.length() <= 0) {
            call.reject("No downloaded update APK found");
            return;
        }

        try {
            installOrRequestPermission(target, call);
        } catch (Exception ex) {
            call.reject("Failed to launch installer: " + ex.getMessage(), ex);
        }
    }

    @Override
    protected void handleOnResume() {
        super.handleOnResume();
        File apkFile = pendingInstallApk;
        if (apkFile != null && apkFile.exists() && apkFile.length() > 0 && canInstallPackages()) {
            pendingInstallApk = null;
            try {
                launchApkInstaller(apkFile);
                notifyListeners("installStarted", new JSObject());
            } catch (Exception ignored) {
                pendingInstallApk = apkFile;
            }
        }
    }

    @Override
    protected void handleOnDestroy() {
        executor.shutdownNow();
        super.handleOnDestroy();
    }

    private File resolveUpdatesDir() throws IOException {
        File dir = new File(getContext().getCacheDir(), UPDATES_SUBDIR);
        if (!dir.exists() && !dir.mkdirs()) {
            throw new IOException("Unable to create updates cache directory");
        }
        return dir;
    }

    private File resolveApkFile() {
        return new File(new File(getContext().getCacheDir(), UPDATES_SUBDIR), APK_FILENAME);
    }

    private File downloadApkFile(String initialUrl) throws IOException {
        File updatesDir = resolveUpdatesDir();
        File partFile = new File(updatesDir, TEMP_APK_FILENAME);
        File finalFile = new File(updatesDir, APK_FILENAME);

        if (partFile.exists()) {
            //noinspection ResultOfMethodCallIgnored
            partFile.delete();
        }

        HttpURLConnection connection = null;
        try {
            connection = openConnectionWithRedirects(initialUrl);
            long totalBytes = connection.getContentLengthLong();
            emitDownloadProgress(0, 0L, Math.max(0L, totalBytes));

            long bytesDownloaded = 0L;
            int lastPercent = 0;
            long lastEmitTime = System.currentTimeMillis();

            try (InputStream input = new BufferedInputStream(connection.getInputStream());
                 FileOutputStream output = new FileOutputStream(partFile)) {
                byte[] buffer = new byte[16 * 1024];
                int read;
                while ((read = input.read(buffer)) != -1) {
                    output.write(buffer, 0, read);
                    bytesDownloaded += read;

                    int percent = totalBytes > 0
                        ? (int) Math.min(99L, (bytesDownloaded * 100L) / totalBytes)
                        : 0;
                    long now = System.currentTimeMillis();
                    if (percent > lastPercent || (now - lastEmitTime) >= PROGRESS_THROTTLE_MS) {
                        lastPercent = percent;
                        lastEmitTime = now;
                        emitDownloadProgress(percent, bytesDownloaded, Math.max(0L, totalBytes));
                    }
                }
                output.flush();
            }

            if (partFile.length() <= 0L) {
                throw new IOException("Downloaded APK file is empty");
            }

            if (finalFile.exists()) {
                //noinspection ResultOfMethodCallIgnored
                finalFile.delete();
            }
            if (!partFile.renameTo(finalFile)) {
                throw new IOException("Unable to finalize downloaded APK file");
            }

            long finalSize = finalFile.length();
            emitDownloadProgress(100, finalSize, totalBytes > 0 ? totalBytes : finalSize);
            return finalFile;
        } finally {
            if (connection != null) {
                connection.disconnect();
            }
        }
    }

    private HttpURLConnection openConnectionWithRedirects(String initialUrl) throws IOException {
        URL currentUrl = new URL(initialUrl);
        for (int redirectCount = 0; redirectCount < MAX_REDIRECTS; redirectCount++) {
            if (!"https".equalsIgnoreCase(currentUrl.getProtocol())) {
                throw new IOException("Only HTTPS update URLs are allowed");
            }

            HttpURLConnection conn = (HttpURLConnection) currentUrl.openConnection();
            conn.setInstanceFollowRedirects(false);
            conn.setConnectTimeout(CONNECT_TIMEOUT_MS);
            conn.setReadTimeout(READ_TIMEOUT_MS);
            conn.setRequestMethod("GET");
            conn.setRequestProperty(
                "Accept",
                "application/vnd.android.package-archive,application/octet-stream,*/*"
            );
            conn.setRequestProperty("User-Agent", "PatterSync-Android-Updater");
            conn.connect();

            int status = conn.getResponseCode();
            if (status == HttpURLConnection.HTTP_MOVED_PERM ||
                status == HttpURLConnection.HTTP_MOVED_TEMP ||
                status == HttpURLConnection.HTTP_SEE_OTHER ||
                status == 307 ||
                status == 308) {
                String location = conn.getHeaderField("Location");
                conn.disconnect();
                if (location == null || location.trim().isEmpty()) {
                    throw new IOException("Redirect response missing Location header");
                }
                currentUrl = new URL(currentUrl, location.trim());
                continue;
            }

            if (status < 200 || status >= 300) {
                conn.disconnect();
                throw new IOException("Server returned HTTP " + status);
            }

            return conn;
        }

        throw new IOException("Too many redirects while downloading APK");
    }

    private void emitDownloadProgress(int percent, long bytesDownloaded, long totalBytes) {
        JSObject payload = new JSObject();
        payload.put("percent", Math.max(0, Math.min(100, percent)));
        payload.put("bytesDownloaded", bytesDownloaded);
        payload.put("totalBytes", totalBytes);
        notifyListeners("downloadProgress", payload);
    }

    private boolean canInstallPackages() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) {
            return true;
        }
        return getContext().getPackageManager().canRequestPackageInstalls();
    }

    private void installOrRequestPermission(File apkFile, PluginCall call) {
        if (!canInstallPackages()) {
            pendingInstallApk = apkFile;
            Intent settingsIntent = new Intent(
                Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                Uri.parse("package:" + getContext().getPackageName())
            );
            settingsIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(settingsIntent);

            JSObject result = new JSObject();
            result.put("installed", false);
            result.put("permissionRequired", true);
            call.resolve(result);
            return;
        }

        pendingInstallApk = null;
        launchApkInstaller(apkFile);

        JSObject result = new JSObject();
        result.put("installed", true);
        result.put("permissionRequired", false);
        call.resolve(result);
    }

    private void launchApkInstaller(File apkFile) {
        String authority = getContext().getPackageName() + ".fileprovider";
        Uri apkUri = FileProvider.getUriForFile(getContext(), authority, apkFile);
        Intent installIntent = new Intent(Intent.ACTION_VIEW);
        installIntent.setDataAndType(apkUri, "application/vnd.android.package-archive");
        installIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_GRANT_READ_URI_PERMISSION);
        installIntent.putExtra(Intent.EXTRA_NOT_UNKNOWN_SOURCE, true);
        getContext().startActivity(installIntent);
    }
}
