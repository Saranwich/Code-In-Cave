import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, Circle, Search } from "lucide-react";
import { api } from "../api";
import { Navbar } from "../components/Navbar";
import type { LessonSummary } from "../types";

function difficultyBadgeClass(diff: string): string {
  switch (diff.toLowerCase()) {
    case "beginner":
      return "text-[#81c8be] bg-[#81c8be]/12 border-[#81c8be]/25";
    case "easy":
      return "text-[#a6d189] bg-[#a6d189]/12 border-[#a6d189]/25";
    case "medium":
      return "text-[#e5c890] bg-[#e5c890]/12 border-[#e5c890]/25";
    case "hard":
      return "text-[#e78284] bg-[#e78284]/12 border-[#e78284]/25";
    default:
      return "text-[#b8becf] bg-[#2e3038] border-[#434754]";
  }
}

export function PracticePage() {
  const [problems, setProblems] = useState<LessonSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [mode, setMode] = useState("");
  const [status, setStatus] = useState("");
  const [tag, setTag] = useState("");

  useEffect(() => {
    let active = true;
    api
      .getProblems()
      .then((list) => active && setProblems(list))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  const allTags = useMemo(() => {
    const s = new Set<string>();
    for (const p of problems) {
      for (const t of p.tags) s.add(t);
    }
    return Array.from(s).sort();
  }, [problems]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return problems.filter((p) => {
      if (difficulty && p.difficulty !== difficulty) return false;
      if (mode && p.mode !== mode) return false;
      if (status === "solved" && !p.solved) return false;
      if (status === "unsolved" && p.solved) return false;
      if (tag && !p.tags.includes(tag)) return false;
      if (q) {
        const hay = `${p.title} ${p.chapter_title} ${p.track_title} ${p.tags.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [problems, query, difficulty, mode, status, tag]);

  const solvedCount = problems.filter((p) => p.solved).length;

  return (
    <div className="min-h-screen flex flex-col bg-[#232428]">
      <Navbar />

      <main className="flex-1 max-w-5xl w-full mx-auto px-6 py-9 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h1 className="text-[28px] font-extrabold tracking-tight text-[#e4e7f0]">Practice</h1>
            <p className="text-[15px] text-[#9ca2b3] mt-1.5">
              Filter every lesson and problem across all installed tracks.
            </p>
          </div>
          <div className="px-3 py-1.5 rounded-lg bg-[#26282e] border border-[#3a3e4c] text-[13.5px] font-mono text-[#9ca2b3]">
            <span className="text-[#8caaee] font-semibold">{solvedCount}</span> / {problems.length}{" "}
            solved
          </div>
        </div>

        {/* Filter Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
          <div className="relative lg:col-span-2">
            <Search className="w-4 h-4 text-[#808699] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search title, chapter, or tag..."
              className={`w-full pl-9 pr-3 py-2 rounded-lg border text-[13.5px] text-[#e4e7f0] placeholder:text-[#6c7182] focus:outline-none focus:border-[#8caaee] transition-colors ${
                query ? "bg-[#8caaee]/10 border-[#8caaee]/50" : "bg-[#26282e] border-[#3a3e4c]"
              }`}
            />
          </div>

          <select
            value={tag}
            onChange={(e) => setTag(e.target.value)}
            className={`px-3 py-2 rounded-lg border text-[13.5px] text-[#d2d6e0] focus:outline-none focus:border-[#8caaee] transition-colors ${
              tag ? "bg-[#8caaee]/10 border-[#8caaee]/50" : "bg-[#26282e] border-[#3a3e4c]"
            }`}
          >
            <option value="">All tags</option>
            {allTags.map((t) => (
              <option key={t} value={t}>
                #{t}
              </option>
            ))}
          </select>

          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
            className={`px-3 py-2 rounded-lg border text-[13.5px] text-[#d2d6e0] focus:outline-none focus:border-[#8caaee] transition-colors ${
              difficulty ? "bg-[#8caaee]/10 border-[#8caaee]/50" : "bg-[#26282e] border-[#3a3e4c]"
            }`}
          >
            <option value="">All difficulties</option>
            <option value="beginner">Beginner</option>
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>

          <div className="flex gap-2">
            <select
              value={mode}
              onChange={(e) => setMode(e.target.value)}
              className={`flex-1 px-2.5 py-2 rounded-lg border text-[13.5px] text-[#d2d6e0] focus:outline-none focus:border-[#8caaee] transition-colors ${
                mode ? "bg-[#8caaee]/10 border-[#8caaee]/50" : "bg-[#26282e] border-[#3a3e4c]"
              }`}
            >
              <option value="">Mode</option>
              <option value="test">test</option>
              <option value="io">io</option>
              <option value="custom">custom</option>
            </select>

            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className={`flex-1 px-2.5 py-2 rounded-lg border text-[13.5px] text-[#d2d6e0] focus:outline-none focus:border-[#8caaee] transition-colors ${
                status ? "bg-[#8caaee]/10 border-[#8caaee]/50" : "bg-[#26282e] border-[#3a3e4c]"
              }`}
            >
              <option value="">Status</option>
              <option value="unsolved">Unsolved</option>
              <option value="solved">Solved</option>
            </select>
          </div>
        </div>

        {/* Problems Table */}
        <div className="rounded-xl border border-[#3a3e4c] bg-[#26282e] shadow-md shadow-black/20 overflow-hidden">
          {loading ? (
            <div className="p-6 text-[13.5px] text-[#808699]">Loading problems...</div>
          ) : filtered.length === 0 ? (
            <div className="p-8 text-center text-[15px] text-[#808699]">
              No problems match your filters.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#343742] text-[13px] uppercase tracking-wider text-[#808699] bg-[#1e1f24]">
                    <th className="py-3 pl-4 pr-2 w-10"></th>
                    <th className="py-3 px-3">Problem</th>
                    <th className="py-3 px-3 hidden md:table-cell">Chapter</th>
                    <th className="py-3 px-3 hidden sm:table-cell">Tags</th>
                    <th className="py-3 px-3">Mode</th>
                    <th className="py-3 pl-3 pr-4 text-right">Difficulty</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#343742]/60 text-[13.5px]">
                  {filtered.map((p) => (
                    <tr
                      key={`${p.track_id}:${p.id}`}
                      className="hover:bg-[#2e3038]/60 transition-colors"
                    >
                      <td className="py-3.5 pl-4 pr-2">
                        {p.solved ? (
                          <CheckCircle2 className="w-4 h-4 text-[#a6d189]" />
                        ) : (
                          <Circle className="w-4 h-4 text-[#555a6a]" />
                        )}
                      </td>
                      <td className="py-3.5 px-3">
                        <Link
                          to={`/tracks/${p.track_id}/lessons/${p.id}`}
                          className="font-medium text-[#e4e7f0] hover:text-[#8caaee] transition-colors"
                        >
                          {p.title}
                        </Link>
                      </td>
                      <td className="py-3.5 px-3 text-[#9ca2b3] hidden md:table-cell">
                        <span className="font-mono text-[#8caaee]/85 mr-1.5">
                          CH{p.chapter_order}
                        </span>
                        {p.chapter_title}
                      </td>
                      <td className="py-3.5 px-3 hidden sm:table-cell">
                        <div className="flex flex-wrap gap-1.5">
                          {p.tags.slice(0, 3).map((t) => (
                            <span
                              key={t}
                              className="px-2 py-0.5 rounded-md bg-[#2e3038] text-[#b8becf] text-[11.5px]"
                            >
                              {t}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="py-3.5 px-3 font-mono text-[#9ca2b3]">{p.mode}</td>
                      <td className="py-3.5 pl-3 pr-4 text-right">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-md border text-[12px] font-medium capitalize ${difficultyBadgeClass(
                            p.difficulty
                          )}`}
                        >
                          {p.difficulty}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
