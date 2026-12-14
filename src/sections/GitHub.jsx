import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  Clock,
  Code2,
  ExternalLink,
  FolderGit2,
  GitFork,
  Github,
  MapPin,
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
import MagneticButton from '../components/MagneticButton';

function RepoSkeletonGrid() {
  return (
    <div
      className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3"
      aria-label="Loading repositories"
    >
      {[0, 1, 2, 3, 4, 5].map((item) => (
        <div
          key={item}
          className="glass-panel rounded-2xl p-6 animate-pulse flex flex-col justify-between gap-4"
        >
          <div className="space-y-3">
            <div className="h-5 w-44 rounded-lg bg-white/10" />
            <div className="h-4 w-full rounded bg-white/10" />
            <div className="h-4 w-2/3 rounded bg-white/10" />
          </div>
          <div className="flex items-center justify-between pt-4 border-t border-white/10">
            <div className="h-4 w-20 rounded-full bg-white/10" />
            <div className="h-4 w-24 rounded-full bg-white/10" />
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
  const [rateLimit, setRateLimit] = useState(null);
  const [lastSyncedAt, setLastSyncedAt] = useState(null);

  const abortControllerRef = useRef(null);

  const loadRepositories = useCallback(async ({ forceRefresh = false } = {}) => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const controller = new AbortController();
    abortControllerRef.current = controller;

    if (forceRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError(null);

    try {
      const result = await fetchUserRepositories(DEFAULT_GITHUB_USERNAME, {
        signal: controller.signal,
        forceRefresh,
      });

      setRepositories(result.repositories);
      setRateLimit(result.rateLimit);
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
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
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
        color: LANGUAGE_COLORS[name] || '#00D4FF',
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
      className="relative z-10 py-24 sm:py-32 px-4 sm:px-6 lg:px-8"
    >
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="mb-4 flex items-center gap-3">
              <span className="h-[1px] w-10 bg-gradient-to-r from-[#00D4FF] to-[#8B5CF6]" />
              <span className="font-display text-xs font-semibold uppercase tracking-[0.28em] text-[#00D4FF]">
                Open Source &amp; Code
              </span>
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#F8FAFC]">
              GitHub <span className="text-gradient-neon">Showcase</span>
            </h2>
            <p className="mt-3 max-w-2xl text-sm sm:text-base text-[#CBD5E1]">
              Explore my public repositories, primary languages, and live project
              catalog on GitHub for{' '}
              <span className="font-medium text-[#F8FAFC]">@{GITHUB_PROFILE.username}</span>.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => loadRepositories({ forceRefresh: true })}
              disabled={loading || refreshing}
              aria-label="Refresh GitHub repositories"
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#101827]/85 px-4 py-2.5 text-xs sm:text-sm font-display font-semibold text-[#F8FAFC] hover:border-[#8B5CF6] hover:shadow-glow-purple transition-all disabled:opacity-50"
            >
              <RefreshCw
                className={`h-4 w-4 text-[#8B5CF6] ${refreshing ? 'animate-spin' : ''}`}
              />
              <span>{refreshing ? 'Refreshing...' : 'Refresh'}</span>
            </button>

            <MagneticButton
              as="a"
              href={GITHUB_PROFILE.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2.5 rounded-full border border-[#00D4FF]/45 bg-[#101827]/85 px-5 py-2.5 text-xs sm:text-sm font-display font-semibold text-[#F8FAFC] hover:border-[#00D4FF] hover:shadow-glow-cyan transition-all"
            >
              <Github className="h-4 w-4 text-[#00D4FF]" />
              <span>Visit @{GITHUB_PROFILE.username}</span>
              <ExternalLink className="h-3.5 w-3.5 text-[#CBD5E1]" />
            </MagneticButton>
          </div>
        </div>

        {/* Profile & Live Stats Row */}
        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Profile Summary Card */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-5 glass-panel-strong rounded-3xl p-6 sm:p-7 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-[#00D4FF]/40 bg-gradient-to-br from-[#00D4FF]/20 to-[#8B5CF6]/20 text-[#00D4FF] shadow-glow-cyan">
                  <Github className="h-7 w-7" />
                </div>
                <div className="min-w-0">
                  <h3 className="truncate font-display text-xl font-bold text-[#F8FAFC]">
                    {GITHUB_PROFILE.displayName}
                  </h3>
                  <a
                    href={GITHUB_PROFILE.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm font-medium text-[#00D4FF] hover:underline"
                  >
                    @{GITHUB_PROFILE.username}
                  </a>
                </div>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-[#CBD5E1]">
                {GITHUB_PROFILE.bio}
              </p>

              <div className="mt-4 inline-flex items-center gap-1.5 text-xs text-[#CBD5E1]">
                <MapPin className="h-3.5 w-3.5 text-[#8B5CF6]" />
                <span>{GITHUB_PROFILE.location}</span>
              </div>
            </div>

            {/* Live Language Breakdown */}
            <div className="mt-6 border-t border-white/10 pt-5">
              <p className="font-display text-xs uppercase tracking-[0.2em] text-[#CBD5E1]">
                Repository Languages
              </p>
              {loading && !hasRepos ? (
                <div className="mt-3 grid grid-cols-2 gap-2.5 animate-pulse">
                  {[0, 1, 2, 3].map((i) => (
                    <div key={i} className="h-8 rounded-xl bg-white/10" />
                  ))}
                </div>
              ) : detectedLanguages.length > 0 ? (
                <div className="mt-3 grid grid-cols-2 gap-2.5">
                  {detectedLanguages.slice(0, 6).map((lang) => (
                    <div
                      key={lang.name}
                      className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#070B14]/65 px-3 py-2 text-xs text-[#F8FAFC]"
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <span
                          className="h-2.5 w-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: lang.color }}
                        />
                        <span className="truncate">{lang.name}</span>
                      </span>
                      <span className="text-[11px] font-mono text-[#CBD5E1]">
                        {lang.count}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-3 text-xs text-[#CBD5E1]">
                  Language breakdown loads with repositories.
                </p>
              )}
            </div>
          </motion.div>

          {/* GitHub Statistics & Language Filter Card */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5, delay: 0.08 }}
            className="lg:col-span-7 glass-panel rounded-3xl p-6 sm:p-7 flex flex-col justify-between"
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <FolderGit2 className="h-5 w-5 text-[#00D4FF]" />
                  <h3 className="font-display text-lg font-semibold text-[#F8FAFC]">
                    Repository Overview
                  </h3>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#00D4FF]/35 bg-[#00D4FF]/10 px-3 py-1 text-[11px] font-medium text-[#00D4FF]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#00D4FF] animate-pulse" />
                  Live GitHub API
                </span>
              </div>

              {/* Live Metrics */}
              <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="rounded-2xl border border-white/10 bg-[#070B14]/70 p-4">
                  <p className="text-[11px] font-display uppercase tracking-wider text-[#CBD5E1]">
                    Public Repos
                  </p>
                  <p className="mt-1.5 font-display text-2xl font-bold text-[#F8FAFC]">
                    {loading && !hasRepos ? '—' : stats.repoCount}
                  </p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-[#070B14]/70 p-4">
                  <p className="text-[11px] font-display uppercase tracking-wider text-[#CBD5E1]">
                    Languages
                  </p>
                  <p className="mt-1.5 font-display text-2xl font-bold text-[#00D4FF]">
                    {loading && !hasRepos ? '—' : stats.languageCount}
                  </p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-[#070B14]/70 p-4">
                  <p className="text-[11px] font-display uppercase tracking-wider text-[#CBD5E1]">
                    Total Stars
                  </p>
                  <p className="mt-1.5 font-display text-2xl font-bold text-[#8B5CF6]">
                    {loading && !hasRepos ? '—' : stats.totalStars}
                  </p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-[#070B14]/70 p-4">
                  <p className="text-[11px] font-display uppercase tracking-wider text-[#CBD5E1]">
                    Total Forks
                  </p>
                  <p className="mt-1.5 font-display text-2xl font-bold text-[#F8FAFC]">
                    {loading && !hasRepos ? '—' : stats.totalForks}
                  </p>
                </div>
              </div>

              {/* Filter by Language */}
              {detectedLanguages.length > 0 && (
                <div className="mt-6">
                  <p className="mb-2.5 font-display text-xs uppercase tracking-[0.2em] text-[#CBD5E1]">
                    Filter by Language
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedLanguage('All')}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-all ${
                        selectedLanguage === 'All'
                          ? 'bg-gradient-to-r from-[#00D4FF]/25 to-[#8B5CF6]/25 text-[#F8FAFC] border border-[#00D4FF]/60 shadow-glow-cyan'
                          : 'border border-white/10 bg-[#070B14]/70 text-[#CBD5E1] hover:text-[#F8FAFC] hover:border-white/25'
                      }`}
                    >
                      All ({repositories.length})
                    </button>
                    {detectedLanguages.map((lang) => (
                      <button
                        key={lang.name}
                        type="button"
                        onClick={() => setSelectedLanguage(lang.name)}
                        className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium transition-all ${
                          selectedLanguage === lang.name
                            ? 'bg-gradient-to-r from-[#00D4FF]/25 to-[#8B5CF6]/25 text-[#F8FAFC] border border-[#00D4FF]/60 shadow-glow-cyan'
                            : 'border border-white/10 bg-[#070B14]/70 text-[#CBD5E1] hover:text-[#F8FAFC] hover:border-white/25'
                        }`}
                      >
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: lang.color }}
                        />
                        <span>{lang.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4 text-xs text-[#CBD5E1]">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-[#8B5CF6]" />
                {lastSyncedAt
                  ? `Synced ${formatRelativeTime(lastSyncedAt)}`
                  : 'Syncing repositories...'}
              </span>
              {rateLimit && rateLimit.remaining !== null && rateLimit.limit !== null && (
                <span className="font-mono text-[11px] text-[#CBD5E1]">
                  API quota: {rateLimit.remaining}/{rateLimit.limit} remaining
                </span>
              )}
            </div>
          </motion.div>
        </div>

        {/* Non-blocking error banner if cached repos exist */}
        {error && hasRepos && (
          <div
            role="alert"
            className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-rose-400/40 bg-rose-500/10 px-5 py-3.5 text-xs sm:text-sm text-rose-200"
          >
            <div className="flex items-center gap-2.5">
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
              <span>{error.message} Showing cached repositories.</span>
            </div>
            <button
              type="button"
              onClick={() => loadRepositories({ forceRefresh: true })}
              className="inline-flex items-center gap-1.5 rounded-full border border-rose-400/50 bg-[#070B14]/70 px-3.5 py-1.5 text-xs font-medium text-[#F8FAFC] hover:border-rose-300 transition-colors"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Retry</span>
            </button>
          </div>
        )}

        {/* Repository Showcase Grid */}
        {loading && !hasRepos ? (
          <RepoSkeletonGrid />
        ) : error && !hasRepos ? (
          <div
            role="alert"
            className="mt-8 glass-panel-strong rounded-3xl p-8 text-center border border-rose-400/35"
          >
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-rose-400/40 bg-rose-500/10 text-rose-400">
              <AlertCircle className="h-6 w-6" />
            </div>
            <h4 className="font-display text-lg font-semibold text-[#F8FAFC]">
              {error.isRateLimit
                ? 'GitHub API Rate Limit Reached'
                : 'Unable to Load Repositories'}
            </h4>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#CBD5E1]">
              {error.message}
            </p>
            <button
              type="button"
              onClick={() => loadRepositories({ forceRefresh: true })}
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#00D4FF] to-[#8B5CF6] px-6 py-2.5 text-sm font-display font-semibold text-[#070B14] shadow-glow-cyan hover:brightness-110 transition-all"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Retry</span>
            </button>
          </div>
        ) : filteredRepositories.length === 0 ? (
          <div className="mt-8 glass-panel rounded-3xl p-8 text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#8B5CF6]/35 bg-[#8B5CF6]/10 text-[#8B5CF6]">
              <FolderGit2 className="h-6 w-6" />
            </div>
            <h4 className="font-display text-lg font-semibold text-[#F8FAFC]">
              No Repositories Found
            </h4>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#CBD5E1]">
              No public repositories match the selected filter.
            </p>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filteredRepositories.map((repo, idx) => {
              const langColor = LANGUAGE_COLORS[repo.language] || '#00D4FF';
              return (
                <motion.article
                  key={repo.id}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.4, delay: Math.min(idx * 0.05, 0.25) }}
                  className="group glass-panel rounded-2xl p-6 transition-all duration-300 hover:border-[#00D4FF]/45 hover:shadow-glow-cyan flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <a
                        href={repo.htmlUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2.5 min-w-0"
                      >
                        <FolderGit2 className="h-5 w-5 shrink-0 text-[#00D4FF]" />
                        <h4 className="truncate font-display text-base font-bold text-[#F8FAFC] group-hover:text-[#00D4FF] transition-colors">
                          {repo.name}
                        </h4>
                      </a>
                      <a
                        href={repo.htmlUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Open ${repo.name} on GitHub`}
                        className="shrink-0 rounded-full border border-white/10 bg-[#070B14]/75 p-1.5 text-[#CBD5E1] hover:border-[#00D4FF]/50 hover:text-[#00D4FF] transition-colors"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    </div>

                    <p className="mt-3 text-sm leading-relaxed text-[#CBD5E1] line-clamp-3">
                      {repo.description ||
                        'Public GitHub repository by Jay Deepak Mane.'}
                    </p>

                    {repo.topics.length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {repo.topics.slice(0, 4).map((topic) => (
                          <span
                            key={topic}
                            className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-[#0B1220] px-2.5 py-0.5 text-[11px] text-[#CBD5E1]"
                          >
                            <Code2 className="h-3 w-3 text-[#8B5CF6]" />
                            {topic}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-white/10 text-xs text-[#CBD5E1]">
                    <div className="flex items-center gap-3">
                      {repo.language && (
                        <span className="inline-flex items-center gap-1.5 font-medium text-[#F8FAFC]">
                          <span
                            className="h-2.5 w-2.5 rounded-full"
                            style={{ backgroundColor: langColor }}
                          />
                          {repo.language}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1">
                        <Star className="h-3.5 w-3.5 text-[#00D4FF]" />
                        {repo.stargazersCount}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <GitFork className="h-3.5 w-3.5 text-[#8B5CF6]" />
                        {repo.forksCount}
                      </span>
                    </div>

                    <span className="text-[11px]">
                      Updated {formatRelativeTime(repo.updatedAt)}
                    </span>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
