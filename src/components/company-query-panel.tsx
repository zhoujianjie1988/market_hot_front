"use client";

import { useState, useTransition } from "react";
import { searchCompanies, type CompanyRankingItem } from "@/lib/api";

type CompanyQueryPanelProps = {
  defaultQuery: string;
};

export function CompanyQueryPanel({
  defaultQuery,
}: CompanyQueryPanelProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<CompanyRankingItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function runSearch(nextQuery: string) {
    startTransition(async () => {
      setError(null);

      try {
        const response = await searchCompanies(nextQuery, 8);
        setResults(response.ranking);
      } catch (error) {
        if (error instanceof Error) {
          setError(error.message);
          return;
        }

        setError("企业检索暂时不可用，请确认后端服务、Redis 和向量库状态。");
      }
    });
  }

  return (
    <>
      <div className="query-box">
        <textarea
          id="query"
          className="query-input"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={`输入查询内容，如：${defaultQuery}、乡村建设等`}
          rows={4}
        />
        <button
          className="query-button"
          type="button"
          onClick={() => runSearch(query)}
          disabled={isPending}
        >
          {isPending ? "查询中..." : "查询"}
        </button>
      </div>
      <div className="query-result query-input">
        <p className="query-result-label">查询结果</p>
        {error ? <strong>{error}</strong> : null}
        {!error && results.length > 0 ? (
          <div className="company-result-list">
            {results.map((item, index) => (
              <article key={`${item.code}-${index}`} className="company-result-item">
                <div>
                  <strong>{item.display}</strong>
                  <p className="company-code">{item.code}</p>
                </div>
                <span className="company-score">{item.fusion_score.toFixed(4)}</span>
              </article>
            ))}
          </div>
        ) : null}
      </div>
    </>
  );
}
