import { cache } from "react";

export type NewsItem = {
  id: number;
  src: string;
  title: string;
  content: string | null;
  url: string;
  date: string | null;
  db_date: string;
  news_id: string;
};

export type AnalysisFile = {
  name: string;
  url: string;
  size_bytes: number;
};

export type InfoSourceItem = {
  id: string;
  name: string;
  url: string;
};

export type SearchRuleItem = {
  name: string;
  include: string;
  require: string[];
  exclude: string[];
  weight: number | null;
};

export type CompanyRankingItem = {
  code: string;
  name: string;
  display: string;
  fusion_score: number;
};

type LatestNewsResponse = {
  db_date: string;
  items: NewsItem[];
};

type NewsSourcesResponse = {
  db_date: string;
  sources: string[];
};

type AnalysisDatesResponse = {
  dates: string[];
};

type AnalysisFilesResponse = {
  date: string;
  files: AnalysisFile[];
};

type InfoSourceResponse = {
  content: string;
  rss_sources: InfoSourceItem[];
  search_rules: SearchRuleItem[];
  company_info: string[];
};

export type OverviewStatSource = {
  source: string;
  item_count: number;
  latest_time: string | null;
  latest_title: string | null;
  has_analysis: boolean;
};

export type OverviewStatsResponse = {
  db_date: string;
  latest_item_time: string | null;
  total_items: number;
  active_sources: number;
  analyzed_sources: number;
  weekly_totals: number[];
  weekly_dates: string[];
  sources: OverviewStatSource[];
};

export type SourceNewsCount = {
  source: string;
  count: number;
};

export type DailyNewsCount = {
  date: string;
  count: number;
  sources: SourceNewsCount[];
};

export type NewsStatsResponse = {
  date_from: string;
  date_to: string;
  days: number;
  total_items: number;
  daily_counts: DailyNewsCount[];
};

type CompanySearchResponse = {
  ranking: CompanyRankingItem[];
  csv1_raw: Record<string, number>;
  csv2_raw: Record<string, number>;
};

const DEFAULT_API_BASE = "http://43.160.243.207";

export function getApiBaseUrl() {
  return process.env.MARKET_HOT_API_BASE_URL ?? DEFAULT_API_BASE;
}

async function fetchJson<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${getApiBaseUrl()}${path}`, {
    ...init,
    cache: "no-store",
  });

  if (!response.ok) {
    let message = `Request failed: ${path} (${response.status})`;

    try {
      const payload = (await response.json()) as {
        message?: string;
        detail?: string;
      };
      message = payload.detail || payload.message || message;
    } catch {
      // Ignore parsing failure and use the fallback message.
    }

    throw new Error(message);
  }

  return response.json() as Promise<T>;
}

export const getNewsSources = cache(async () => {
  return fetchJson<NewsSourcesResponse>("/api/news/sources");
});

export const getNewsStats = cache(async (params?: { days?: number }) => {
  const searchParams = new URLSearchParams();

  if (params?.days) {
    searchParams.set("days", String(params.days));
  }

  const query = searchParams.toString();
  const suffix = query ? `?${query}` : "";
  return fetchJson<NewsStatsResponse>(`/api/news/stats${suffix}`);
});

export const getAnalysisDates = cache(async () => {
  return fetchJson<AnalysisDatesResponse>("/api/analysis/dates");
});

export const getInfoSources = cache(async () => {
  return fetchJson<InfoSourceResponse>("/api/info-source");
});

export const getOverviewStats = cache(async () => {
  return fetchJson<OverviewStatsResponse>("/api/overview/stats");
});

export async function getLatestNews(params?: {
  src?: string;
  q?: string;
  limit?: number;
}) {
  const searchParams = new URLSearchParams();

  if (params?.src) {
    searchParams.set("src", params.src);
  }

  if (params?.q) {
    searchParams.set("q", params.q);
  }

  if (params?.limit) {
    searchParams.set("limit", String(params.limit));
  }

  const query = searchParams.toString();
  const suffix = query ? `?${query}` : "";
  return fetchJson<LatestNewsResponse>(`/api/news/latest${suffix}`);
}

export async function getAnalysisFiles(params: {
  date: string;
  source?: string;
  keyword?: string;
}) {
  const searchParams = new URLSearchParams();
  searchParams.set("date", params.date);

  if (params.source) {
    searchParams.set("source", params.source);
  }

  if (params.keyword) {
    searchParams.set("keyword", params.keyword);
  }

  return fetchJson<AnalysisFilesResponse>(`/api/analysis/files?${searchParams.toString()}`);
}

export async function searchCompanies(query: string, topK = 10) {
  const response = await fetch("/api/company/search", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      query,
      top_k: topK,
    }),
  });

  if (!response.ok) {
    let message = `Request failed: /api/company/search (${response.status})`;

    try {
      const payload = (await response.json()) as {
        message?: string;
        detail?: string;
      };
      message = payload.detail || payload.message || message;
    } catch {
      // Ignore parsing failure and use fallback.
    }

    throw new Error(message);
  }

  return response.json() as Promise<CompanySearchResponse>;
}
