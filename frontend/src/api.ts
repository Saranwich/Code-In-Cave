import type {
  FileInput,
  GradeResponse,
  LanguageInfo,
  LessonDetail,
  LessonSummary,
  SolutionResponse,
  TrackDetail,
  TrackSummary,
} from "./types";

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
    ...init,
  });
  if (!res.ok) {
    let detail = `Request failed (${res.status})`;
    try {
      const data = await res.json();
      if (data?.detail) detail = String(data.detail);
    } catch {
      // ignore non-JSON error body
    }
    throw new Error(detail);
  }
  return (await res.json()) as T;
}

export const api = {
  getLanguages: () => request<LanguageInfo[]>("/api/languages"),
  getTracks: () => request<TrackSummary[]>("/api/tracks"),
  getTrack: (trackId: string) => request<TrackDetail>(`/api/tracks/${encodeURIComponent(trackId)}`),
  getProblems: (params?: {
    q?: string;
    track?: string;
    tag?: string;
    difficulty?: string;
    mode?: string;
    status?: string;
  }) => {
    const sp = new URLSearchParams();
    if (params) {
      for (const [k, v] of Object.entries(params)) {
        if (v) sp.set(k, v);
      }
    }
    const qs = sp.toString();
    return request<LessonSummary[]>(`/api/problems${qs ? `?${qs}` : ""}`);
  },
  getLesson: (trackId: string, lessonId: string) =>
    request<LessonDetail>(
      `/api/lessons/${encodeURIComponent(trackId)}/${encodeURIComponent(lessonId)}`
    ),
  getSolution: (trackId: string, lessonId: string, language?: string) => {
    const qs = language ? `?language=${encodeURIComponent(language)}` : "";
    return request<SolutionResponse>(
      `/api/lessons/${encodeURIComponent(trackId)}/${encodeURIComponent(lessonId)}/solution${qs}`
    );
  },
  saveDrafts: (trackId: string, lessonId: string, language: string, files: FileInput[]) =>
    request<{ status: string }>(
      `/api/lessons/${encodeURIComponent(trackId)}/${encodeURIComponent(lessonId)}/drafts`,
      {
        method: "PUT",
        body: JSON.stringify({ language, files }),
      }
    ),
  resetDrafts: (trackId: string, lessonId: string, language?: string) => {
    const qs = language ? `?language=${encodeURIComponent(language)}` : "";
    return request<{ status: string }>(
      `/api/lessons/${encodeURIComponent(trackId)}/${encodeURIComponent(lessonId)}/drafts${qs}`,
      { method: "DELETE" }
    );
  },
  runLesson: (
    trackId: string,
    lessonId: string,
    payload: { language: string; files: FileInput[]; custom_stdin?: string | null }
  ) =>
    request<GradeResponse>(
      `/api/lessons/${encodeURIComponent(trackId)}/${encodeURIComponent(lessonId)}/run`,
      {
        method: "POST",
        body: JSON.stringify(payload),
      }
    ),
  submitLesson: (
    trackId: string,
    lessonId: string,
    payload: { language: string; files: FileInput[] }
  ) =>
    request<GradeResponse>(
      `/api/lessons/${encodeURIComponent(trackId)}/${encodeURIComponent(lessonId)}/submit`,
      {
        method: "POST",
        body: JSON.stringify(payload),
      }
    ),
};
