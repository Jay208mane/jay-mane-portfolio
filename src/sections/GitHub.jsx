import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowUpRight,
  GitFork,
  Github,
  RefreshCw,
  RotateCcw,
  Star,
} from 'lucide-react';
import { GITHUB_PROFILE, LANGUAGE_COLORS } from '../data/github';
import { useReducedMotion } from '../hooks/useReducedMotion';
import {
  DEFAULT_GITHUB_USERNAME,
  REFRESH_INTERVAL_MS,
  fetchUserRepositories,
  formatRelativeTime,
} from '../services/github';

function updateSpotlight(event) {
  const rect = event.currentTarget.getBoundingClientRect();
  event.currentTarget.style.setProperty('--mx', `${event.clientX - rect.left}px`);
  event.currentTarget.style.setProperty('--my', `${event.clientY - rect.top}px`);
}

function RepoSkeletonGrid() {
  return (
    <div
      className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3"
      aria-label="Loading repositories"
    >
      {[0, 1, 2, 3, 4, 5].map((item) => (
        <div
          key={item}
          className="obsidian-panel rounded-xl p-6 animate-pulse space-y-4"
        >
          <div className="h-5 w-40 rounded bg-white/10" />
          <div className="h-4 w-full rounded bg-white/5" />
          <div className="h-4 w-2/3 rounded bg-white/5" />
          <div className="pt-4 border-t border-white/[0.06] flex justify-between">
            <div className="h-3.5 w-20 rounded bg-white/10" />
            <div className="h-3.5 w-16 rounded bg-white/5" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function GitHubSection() {
  const prefersReducedMotion = useReducedMotion();

  const [repositories, setRepositories] = useState([]);
  const [selectedLanguage, setSelectedLanguage] = useState('All');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [lastSyncedAt, setLastSyncedAt] = useState(null);

  const abortControllerRef = useRef(null);

  const loadRepositories = useCallback(async ({ forceRefresh = false } = {}) => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const controller = new AbortController();
    abortControllerRef.current = controller;

    if (forceRefresh) setRefreshing(true);
    else setLoading(true);
    setError(null);

    try {
      const result = await fetchUserRepositories(DEFAULT_GITHUB_USERNAME, {
        signal: controller.signal,
        forceRefresh,
      });

      setRepositories(result.repositories);
      setLastSyncedAt(result.fetchedAt);
    } catch (err) {
      if (err?.name === 'AbortError') return;
      setError({
        message:
          err?.message ||
          'Unable to load GitHub repositories right now. Please try again.',
        isRateLimit: Boolean(err?.isRateLimit),
      });
    } finally {
      if (!controller.signal.aborted) {
        setLoading(false);
        setRefreshing(false);
      }
    }
  }, []);

  useEffect(() => {
    loadRepositories({ forceRefresh: false });

    const intervalId = window.setInterval(() => {
      loadRepositories({ forceRefresh: true });
    }, REFRESH_INTERVAL_MS);

    return () => {
      window.clearInterval(intervalId);
      if (abortControllerRef.current) abortControllerRef.current.abort();
    };
  }, [loadRepositories]);

  const detectedLanguages = useMemo(() => {
    const counts = new Map();
    repositories.forEach((repo) => {
      if (!repo.language) return;
      counts.set(repo.language, (counts.get(repo.language) || 0) + 1);
    });
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([name, count]) => ({
        name,
        count,
        color: LANGUAGE_COLORS[name] || '#F59E0B',
      }));
  }, [repositories]);

  const stats = useMemo(() => {
    const totalStars = repositories.reduce(
      (sum, repo) => sum + (repo.stargazersCount || 0),
      0
    );
    const totalForks = repositories.reduce(
      (sum, repo) => sum + (repo.forksCount || 0),
      0
    );
    return {
      repoCount: repositories.length,
      languageCount: detectedLanguages.length,
      totalStars,
      totalForks,
    };
  }, [repositories, detectedLanguages]);

  const filteredRepositories = useMemo(() => {
    if (selectedLanguage === 'All') return repositories;
    return repositories.filter((repo) => repo.language === selectedLanguage);
  }, [repositories, selectedLanguage]);

  const hasRepos = repositories.length > 0;

  return (
    <section
      id="github"
      className="relative z-10 py-24 sm:py-32 px-5 sm:px-8 lg:px-12"
    >
      <div className="mx-auto max-w-[1360px]">
        {/* Header */}
        <div className="flex flex-col gap-6 border-b border-white/[0.09] pb-10 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs font-medium tracking-[0.16em] text-[#F59E0B] uppercase">
              05. Open Source
            </p>
            <h2 className="mt-3 font-display text-3xl sm:text-5xl font-semibold tracking-tight text-[#F5F3EE]">
              GitHub{' '}
              <span className="font-serif italic font-normal text-gold-gradient">
                Repositories
              </span>
            </h2>
            <p className="mt-4 max-w-[56ch] text-sm sm:text-base text-[#A19E95]">
              Public repositories synced live from GitHub for{' '}
              <span className="text-[#F5F3EE]">@{GITHUB_PROFILE.username}</span>.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => loadRepositories({ forceRefresh: true })}
              disabled={loading || refreshing}
              className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-4 py-2 text-xs font-medium text-[#F5F3EE] hover:border-[#F59E0B] hover:text-[#F59E0B] transition-colors disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
              <span>{refreshing ? 'Syncing' : 'Refresh'}</span>
            </button>

            <a
              href={GITHUB_PROFILE.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg bg-[#F5F3EE] px-4 py-2 text-xs font-semibold text-[#09090B] hover:bg-[#F59E0B] transition-colors whitespace-nowrap shrink-0"
            >
              <Github className="h-3.5 w-3.5" />
              <span>Visit Profile</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>

        {/* Hairline Stats Row + Language Filter */}
        <div className="grid grid-cols-2 gap-x-6 gap-y-6 border-b border-white/[0.09] py-8 sm:grid-cols-4">
          <div>
            <p className="text-xs text-[#A19E95]">Public Repositories</p>
            <p className="mt-1 font-display text-3xl font-semibold text-[#F5F3EE] tabular-nums">
              {loading && !hasRepos ? '—' : stats.repoCount}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#A19E95]">Languages</p>
            <p className="mt-1 font-display text-3xl font-semibold text-[#F59E0B] tabular-nums">
              {loading && !hasRepos ? '—' : stats.languageCount}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#A19E95]">Total Stars</p>
            <p className="mt-1 font-display text-3xl font-semibold text-[#F5F3EE] tabular-nums">
              {loading && !hasRepos ? '—' : stats.totalStars}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#A19E95]">Total Forks</p>
            <p className="mt-1 font-display text-3xl font-semibold text-[#F5F3EE] tabular-nums">
              {loading && !hasRepos ? '—' : stats.totalForks}
            </p>
          </div>
        </div>

        {/* Filter Bar + Sync Timestamp */}
        {detectedLanguages.length > 0 && (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              <button
                type="button"
                onClick={() => setSelectedLanguage('All')}
                className={`relative pb-1.5 text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                  selectedLanguage === 'All'
                    ? 'text-[#F5F3EE]'
                    : 'text-[#A19E95] hover:text-[#F5F3EE]'
                }`}
              >
                All ({repositories.length})
                {selectedLanguage === 'All' && (
                  <motion.span
                    layoutId="githubLangUnderline"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute left-0 right-0 bottom-0 h-[1.5px] bg-[#F59E0B]"
                  />
                )}
              </button>
              {detectedLanguages.map((lang) => (
                <button
                  key={lang.name}
                  type="button"
                  onClick={() => setSelectedLanguage(lang.name)}
                  className={`relative pb-1.5 text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                    selectedLanguage === lang.name
                      ? 'text-[#F5F3EE]'
                      : 'text-[#A19E95] hover:text-[#F5F3EE]'
                  }`}
                >
                  {lang.name}
                  {selectedLanguage === lang.name && (
                    <motion.span
                      layoutId="githubLangUnderline"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute left-0 right-0 bottom-0 h-[1.5px] bg-[#F59E0B]"
                    />
                  )}
                </button>
              ))}
            </div>

            {lastSyncedAt && (
              <span className="font-mono text-xs text-[#A19E95] tabular-nums">
                Synced {formatRelativeTime(lastSyncedAt)}
              </span>
            )}
          </div>
        )}

        {/* Error Banner when cached repos exist */}
        {error && hasRepos && (
          <div
            role="alert"
            className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#F59E0B]/35 bg-[#F59E0B]/10 px-5 py-3.5 text-xs sm:text-sm text-[#F5F3EE]"
          >
            <div className="flex items-center gap-2.5">
              <AlertCircle className="h-4 w-4 shrink-0 text-[#F59E0B]" />
              <span>{error.message} Showing cached repositories.</span>
            </div>
            <button
              type="button"
              onClick={() => loadRepositories({ forceRefresh: true })}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F59E0B] hover:underline"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Retry</span>
            </button>
          </div>
        )}

        {/* Grid / Loading / Error / Empty */}
        {loading && !hasRepos ? (
          <RepoSkeletonGrid />
        ) : error && !hasRepos ? (
          <div
            role="alert"
            className="mt-10 obsidian-panel rounded-xl p-10 text-center"
          >
            <AlertCircle className="mx-auto h-6 w-6 text-[#F59E0B]" />
            <h3 className="mt-3 font-display text-lg font-semibold text-[#F5F3EE]">
              {error.isRateLimit
                ? 'GitHub API Rate Limit Reached'
                : 'Unable to Load Repositories'}
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#A19E95]">
              {error.message}
            </p>
            <button
              type="button"
              onClick={() => loadRepositories({ forceRefresh: true })}
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#F5F3EE] px-5 py-2.5 text-sm font-semibold text-[#09090B] hover:bg-[#F59E0B] transition-colors"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Retry</span>
            </button>
          </div>
        ) : filteredRepositories.length === 0 ? (
          <div className="mt-10 obsidian-panel rounded-xl p-10 text-center">
            <h3 className="font-display text-lg font-semibold text-[#F5F3EE]">
              No Repositories Found
            </h3>
            <p className="mt-2 text-sm text-[#A19E95]">
              No public repositories match the selected language filter.
            </p>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredRepositories.map((repo, idx) => (
              <motion.a
                key={repo.id}
                href={repo.htmlUrl}
                target="_blank"
                rel="noopener noreferrer"
                onMouseMove={updateSpotlight}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={{
                  duration: 0.4,
                  delay: Math.min(idx * 0.04, 0.2),
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="spotlight-card group rounded-xl p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="truncate font-display text-lg font-semibold text-[#F5F3EE] group-hover:text-[#F59E0B] transition-colors">
                      {repo.name}
                    </h3>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-[#A19E95] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#F59E0B]" />
                  </div>

                  <p className="mt-2.5 text-sm leading-relaxed text-[#A19E95] line-clamp-3">
                    {repo.description ||
                      'Public GitHub repository by Jay Deepak Mane.'}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-white/[0.07] flex flex-wrap items-center justify-between gap-3 text-xs text-[#A19E95] tabular-nums">
                  <div className="flex items-center gap-3">
                    {repo.language && (
                      <span className="text-[#F5F3EE]/85 font-medium">
                        {repo.language}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1 font-mono">
                      <Star className="h-3.5 w-3.5 text-[#F59E0B]" />
                      {repo.stargazersCount}
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono">
                      <GitFork className="h-3.5 w-3.5" />
                      {repo.forksCount}
                    </span>
                  </div>
                  <span className="font-mono text-[11px]">
                    {formatRelativeTime(repo.updatedAt)}
                  </span>
                </div>
              </motion.a>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
