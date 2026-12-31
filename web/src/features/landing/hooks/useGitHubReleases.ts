import { useEffect, useMemo, useState } from 'react';
import {
  FALLBACK_RELEASES,
  GITHUB_RELEASES_API_URL,
  parseGitHubReleases,
  RELEASES_CACHE_KEY,
  RELEASES_CACHE_TTL_MS,
  type ParsedRelease,
} from '../../../config/releases';

interface CachedReleasesPayload {
  cachedAt: number;
  releases: ParsedRelease[];
}

function isValidReleaseEntry(entry: unknown): entry is ParsedRelease {
  if (!entry || typeof entry !== 'object') return false;
  const item = entry as Record<string, unknown>;
  return (
    typeof item.version === 'string' &&
    typeof item.name === 'string' &&
    typeof item.date === 'string' &&
    typeof item.isLatest === 'boolean' &&
    typeof item.highlights === 'string'
  );
}

function readCachedReleases(): ParsedRelease[] | null {
  try {
    const raw = window.localStorage.getItem(RELEASES_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CachedReleasesPayload>;
    if (
      typeof parsed?.cachedAt !== 'number' ||
      Date.now() - parsed.cachedAt >= RELEASES_CACHE_TTL_MS ||
      !Array.isArray(parsed.releases) ||
      parsed.releases.length === 0 ||
      !parsed.releases.every(isValidReleaseEntry)
    ) {
      return null;
    }
    return parsed.releases;
  } catch {
    return null;
  }
}

function writeCachedReleases(releases: ParsedRelease[]): void {
  try {
    const payload: CachedReleasesPayload = {
      cachedAt: Date.now(),
      releases,
    };
    window.localStorage.setItem(RELEASES_CACHE_KEY, JSON.stringify(payload));
  } catch {
    return;
  }
}

export function useGitHubReleases() {
  const initialCached = useMemo(() => readCachedReleases(), []);
  const [releases, setReleases] = useState<ParsedRelease[]>(
    () => initialCached ?? FALLBACK_RELEASES,
  );
  const [isLoading, setIsLoading] = useState<boolean>(() => initialCached === null);

  useEffect(() => {
    if (initialCached !== null) {
      return;
    }

    const controller = new AbortController();

    async function loadReleases() {
      try {
        const response = await fetch(GITHUB_RELEASES_API_URL, {
          headers: {
            Accept: 'application/vnd.github+json',
          },
          signal: controller.signal,
        });

        if (!response.ok) {
          setIsLoading(false);
          return;
        }

        const data: unknown = await response.json();
        const parsed = parseGitHubReleases(data);
        if (controller.signal.aborted) return;

        if (parsed.length > 0) {
          setReleases(parsed);
          writeCachedReleases(parsed);
        } else {
          setReleases(FALLBACK_RELEASES);
        }
      } catch {
        if (!controller.signal.aborted) {
          setReleases(FALLBACK_RELEASES);
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    void loadReleases();

    return () => {
      controller.abort();
    };
  }, [initialCached]);

  const latestRelease = releases[0] ?? FALLBACK_RELEASES[0];

  return {
    releases,
    latestRelease,
    isLoading,
  };
}
