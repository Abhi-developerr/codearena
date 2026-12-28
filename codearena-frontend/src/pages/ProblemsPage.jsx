
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Code2, ChevronLeft, ChevronRight, RefreshCw, X } from "lucide-react";
import { problemService } from "../services/problemService";

export default function ProblemsPage() {
  const navigate = useNavigate();

  const [problems, setProblems] = useState([]);
  const [query, setQuery] = useState("");
  const [search, setSearch] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => setSearch(query.trim()), 250);
    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    let cancelled = false;

    async function loadProblems() {
      setLoading(true);
      setError("");

      try {
        const data = await problemService.getProblems({
          page,
          size: 10,
          search,
          difficulty: difficulty || undefined,
        });

        if (cancelled) return;

        setProblems(data.content ?? []);
        setTotalPages(data.totalPages ?? 0);
        setTotalElements(data.totalElements ?? data.content?.length ?? 0);
      } catch (err) {
        if (cancelled) return;

        setError(
          err.response?.data?.message ||
            "Problems load nahi ho paaye. Backend aur login status check karo."
        );
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadProblems();

    return () => {
      cancelled = true;
    };
  }, [page, search, difficulty, reloadKey]);

  function getDifficultyClass(value) {
    switch (String(value ?? "").toUpperCase()) {
      case "EASY":
        return "border-green-400/20 bg-green-400/10 text-green-300";
      case "MEDIUM":
        return "border-amber-400/20 bg-amber-400/10 text-amber-300";
      case "HARD":
        return "border-red-400/20 bg-red-400/10 text-red-300";
      default:
        return "border-slate-400/20 bg-slate-400/10 text-slate-300";
    }
  }

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:py-12">
      <section className="relative mb-8 overflow-hidden rounded-2xl border border-arena-border bg-gradient-to-br from-green-500/[0.09] via-arena-panel to-cyan-500/[0.04] p-6 sm:p-9">
        <div className="pointer-events-none absolute -right-8 -top-20 size-64 rounded-full border border-white/[0.04]" />
        <div className="pointer-events-none absolute -right-1 -top-12 size-48 rounded-full border border-white/[0.04]" />
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-green-300">Practice. Submit. Improve.</p>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Problem set</h1>
        <p className="mt-3 max-w-xl text-sm leading-6 text-arena-muted sm:text-base">
          Find your next challenge, write a solution, and get feedback from the judge.
        </p>
        <div className="mt-6 inline-flex items-center gap-2 rounded-lg border border-arena-border bg-arena-bg/70 px-3 py-2 text-sm text-slate-300">
          <Code2 size={16} className="text-green-300" />
          {loading ? "Loading problems..." : `${totalElements} problems available`}
        </div>
      </section>

      <section className="rounded-2xl border border-arena-border bg-arena-panel">
        <div className="flex flex-col gap-4 border-b border-arena-border p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div>
            <h2 className="font-semibold">All problems</h2>
            <p className="mt-1 text-xs text-arena-muted">Search by title or filter by difficulty.</p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <label className="flex min-w-0 items-center gap-2 rounded-lg border border-arena-border bg-arena-bg px-3 sm:w-72">
              <Search size={17} className="shrink-0 text-arena-muted" />
              <input
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value.slice(0, 100));
                  setPage(0);
                }}
                placeholder="Search problems..."
                maxLength={100}
                aria-label="Search problems"
                className="w-full bg-transparent py-2.5 text-sm outline-none placeholder:text-slate-600"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear search"
                  className="text-arena-muted hover:text-white"
                >
                  <X size={15} />
                </button>
              )}
            </label>
            <select
              value={difficulty}
              onChange={(event) => {
                setDifficulty(event.target.value);
                setPage(0);
              }}
              aria-label="Filter by difficulty"
              className="rounded-lg border border-arena-border bg-arena-bg px-3 py-2.5 text-sm text-slate-200 outline-none focus:border-green-400/60"
            >
              <option value="">All difficulties</option>
              <option value="EASY">Easy</option>
              <option value="MEDIUM">Medium</option>
              <option value="HARD">Hard</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="divide-y divide-arena-border">
            {Array.from({ length: 5 }, (_, index) => (
              <div key={index} className="flex animate-pulse items-center justify-between gap-4 px-5 py-5">
                <div className="flex flex-1 items-center gap-3">
                  <span className="size-9 rounded-lg bg-white/[0.06]" />
                  <div className="space-y-2">
                    <span className="block h-3 w-44 rounded bg-white/[0.07]" />
                    <span className="block h-2.5 w-72 max-w-[60vw] rounded bg-white/[0.04]" />
                  </div>
                </div>
                <span className="h-6 w-16 rounded-full bg-white/[0.06]" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="p-8 text-center">
            <p className="font-medium text-red-300">{error}</p>
            <button
              onClick={() => setReloadKey((key) => key + 1)}
              className="mt-4 inline-flex items-center gap-2 rounded-lg border border-arena-border px-4 py-2 text-sm text-slate-200 hover:bg-white/5"
            >
              <RefreshCw size={15} />
              Try again
            </button>
          </div>
        ) : problems.length === 0 ? (
          <div className="p-12 text-center">
            <div className="mx-auto grid size-12 place-items-center rounded-xl bg-white/[0.04] text-arena-muted">
              <Search size={20} />
            </div>
            <h3 className="mt-4 font-semibold">No problems found</h3>
            <p className="mt-2 text-sm text-arena-muted">Try another search or clear the difficulty filter.</p>
            {(query || difficulty) && (
              <button
                onClick={() => {
                  setQuery("");
                  setSearch("");
                  setDifficulty("");
                  setPage(0);
                }}
                className="mt-4 text-sm font-medium text-green-300 hover:text-green-200"
              >
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <div className="divide-y divide-arena-border">
            {problems.map((problem, index) => (
              <button
                key={problem.id}
                onClick={() => navigate(`/problems/${problem.id}`)}
                className="group flex w-full items-center justify-between gap-4 px-4 py-4 text-left transition hover:bg-white/[0.025] sm:px-5"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-lg border border-arena-border bg-arena-bg text-xs font-semibold text-slate-400">
                    {page * 10 + index + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-medium text-slate-100 group-hover:text-green-200">
                      {problem.title ?? `Problem #${problem.id}`}
                    </p>
                    <p className="mt-1 line-clamp-2 text-xs leading-5 text-arena-muted">
                      {problem.description || `Problem ID: ${problem.id}`}
                    </p>
                  </div>
                </div>
                <span className={`shrink-0 rounded-full border px-2.5 py-1 text-xs font-medium ${getDifficultyClass(problem.difficulty)}`}>
                  {problem.difficulty ?? "Unknown"}
                </span>
              </button>
            ))}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-arena-border px-4 py-4 sm:px-5">
          <span className="text-xs text-arena-muted">
            Page {Math.min(page + 1, Math.max(totalPages, 1))} of {Math.max(totalPages, 1)}
          </span>
          <div className="flex gap-2">
            <button
              disabled={page === 0 || loading}
              onClick={() => setPage((current) => current - 1)}
              className="inline-flex items-center gap-1 rounded-lg border border-arena-border px-3 py-2 text-xs text-slate-300 transition hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={15} />
              Previous
            </button>
            <button
              disabled={loading || totalPages === 0 || page >= totalPages - 1}
              onClick={() => setPage((current) => current + 1)}
              className="inline-flex items-center gap-1 rounded-lg border border-arena-border px-3 py-2 text-xs text-slate-300 transition hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
              <ChevronRight size={15} />
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
