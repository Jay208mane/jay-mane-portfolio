const GITHUB_API_BASE = 'https://api.github.com';
const CACHE_KEY_PREFIX = 'jm_github_repos_v1';

export const DEFAULT_GITHUB_USERNAME = 'Jay208mane';
export const REFRESH_INTERVAL_MS = 5 * 60 * 1000; // 5 minutes

const memoryCache = new Map();
const inFlightRequests = new Map();

function readCache(key, maxAgeMs = REFRESH_INTERVAL_MS) {
  const memEntry = memoryCache.get(key);
  if (memEntry && Date.now() - memEntry.timestamp < maxAgeMs) {
    return memEntry.data;
  }

  try {
    if (typeof window !== 'undefined' && window.sessionStorage) {
      const raw = window.sessionStorage.getItem(`${CACHE_KEY_PREFIX}:${key}`);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed && Date.now() - parsed.timestamp < maxAgeMs) {
        memoryCache.set(key, parsed);
        return parsed.data;
      }
    }
  } catch {
    // Ignore storage access errors in restricted environments
  }
  return null;
}

function writeCache(key, data) {
  const entry = { timestamp: Date.now(), data };
  memoryCache.set(key, entry);
  try {
    if (typeof window !== 'undefined' && window.sessionStorage) {
      window.sessionStorage.setItem(
        `${CACHE_KEY_PREFIX}:${key}`,
        JSON.stringify(entry)
      );
    }
  } catch {
    // Ignore quota or storage restriction errors
  }
}

function parseRateLimit(headers) {
  const remaining = headers.get('x-ratelimit-remaining');
  const limit = headers.get('x-ratelimit-limit');
  const reset = headers.get('x-ratelimit-reset');

  return {
    remaining: remaining !== null ? Number.parseInt(remaining, 10) : null,
    limit: limit !== null ? Number.parseInt(limit, 10) : null,
    resetAt: reset !== null ? new Date(Number.parseInt(reset, 10) * 1000) : null,
  };
}

export class GitHubApiError extends Error {
  constructor(message, { status = 500, isRateLimit = false, resetAt = null } = {}) {
    super(message);
    this.name = 'GitHubApiError';
    this.status = status;
    this.isRateLimit = isRateLimit;
    this.resetAt = resetAt;
  }
}

function deduplicateRequest(key, factory) {
  if (inFlightRequests.has(key)) {
    return inFlightRequests.get(key);
  }
  const promise = factory().finally(() => {
    inFlightRequests.delete(key);
  });
  inFlightRequests.set(key, promise);
  return promise;
}

function normalizeCachedResult(cached) {
  if (!cached || !Array.isArray(cached.repositories)) return null;

  return {
    ...cached,
    repositories: cached.repositories
      .filter((repo) => repo && typeof repo === 'object')
      .map((repo) => ({
        ...repo,
        topics: Array.isArray(repo.topics)
          ? repo.topics.filter((topic) => typeof topic === 'string')
          : [],
      })),
  };
}

export async function fetchUserRepositories(
  username = DEFAULT_GITHUB_USERNAME,
  { signal, forceRefresh = false } = {}
) {
  const safeUser = encodeURIComponent(username);
  const cacheKey = `repos:${safeUser}`;

  if (!forceRefresh) {
    const cached = readCache(cacheKey);
    const normalizedCache = normalizeCachedResult(cached);
    if (normalizedCache) return normalizedCache;
  }

  return deduplicateRequest(cacheKey, async () => {
    const url = `${GITHUB_API_BASE}/users/${safeUser}/repos?sort=updated&per_page=100`;
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        Accept: 'application/vnd.github+json',
      },
      signal,
    });

    const rateLimit = parseRateLimit(response.headers);

    if (response.status === 403 || response.status === 429) {
      const isRateLimit = rateLimit.remaining === 0 || response.status === 429;
      const resetLabel = rateLimit.resetAt
        ? rateLimit.resetAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        : 'shortly';
      throw new GitHubApiError(
        isRateLimit
          ? `GitHub public API rate limit reached. Rate limit resets around ${resetLabel}.`
          : 'GitHub API access was temporarily restricted.',
        { status: response.status, isRateLimit, resetAt: rateLimit.resetAt }
      );
    }

    if (!response.ok) {
      throw new GitHubApiError(
        `GitHub API request failed (HTTP ${response.status}).`,
        { status: response.status }
      );
    }

    const data = await response.json();

    const repositories = (Array.isArray(data) ? data : []).map((repo) => ({
      id: repo.id,
      name: repo.name,
      fullName: repo.full_name,
      description: repo.description || '',
      htmlUrl: repo.html_url,
      homepage: repo.homepage || '',
      language: repo.language || null,
      topics: Array.isArray(repo.topics) ? repo.topics : [],
      stargazersCount: repo.stargazers_count || 0,
      forksCount: repo.forks_count || 0,
      updatedAt: repo.updated_at,
      pushedAt: repo.pushed_at,
      size: repo.size || 0,
      fork: Boolean(repo.fork),
    }));

    const result = {
      repositories,
      rateLimit,
      fetchedAt: new Date().toISOString(),
    };
    writeCache(cacheKey, result);
    return result;
  });
}

export function formatRelativeTime(dateInput) {
  if (!dateInput) return 'Unknown';
  const target = new Date(dateInput).getTime();
  if (Number.isNaN(target)) return 'Unknown';

  const diffSeconds = Math.floor((Date.now() - target) / 1000);
  if (diffSeconds < 60) return 'just now';

  const units = [
    { label: 'year', seconds: 31536000 },
    { label: 'month', seconds: 2592000 },
    { label: 'week', seconds: 604800 },
    { label: 'day', seconds: 86400 },
    { label: 'hour', seconds: 3600 },
    { label: 'minute', seconds: 60 },
  ];

  for (const unit of units) {
    const count = Math.floor(diffSeconds / unit.seconds);
    if (count >= 1) {
      return `${count} ${unit.label}${count === 1 ? '' : 's'} ago`;
    }
  }
  return 'just now';
}
