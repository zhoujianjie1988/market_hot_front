import Link from "next/link";
import { getInfoSources, getOverviewStats } from "@/lib/api";
import { getSourceName } from "@/lib/source-meta";

function formatCompact(value: number) {
  return new Intl.NumberFormat("zh-CN", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
}

export const dynamic = "force-dynamic";

export default async function Home() {
  const [overview, infoSources] = await Promise.all([
    getOverviewStats(),
    getInfoSources(),
  ]);
  const overviewMap = new Map(overview.sources.map((source) => [source.source, source]));
  const maxCount = Math.max(...overview.sources.map((source) => source.item_count), 1);
  const searchRules = infoSources.search_rules.map((rule) => ({
    ...rule,
    terms: rule.include
      .split("|")
      .map((term) => term.trim())
      .filter(Boolean)
      .slice(0, 5),
  }));

  return (
    <main className="page-shell">
      <section className="hero-panel">
        <div className="hero-copy">
          <h1>信息聚合及热点趋势分析</h1>
          <p className="hero-subtitle">持续新增信息源</p>
        </div>
        <div className="hero-meta">
          <div>
            <span className="meta-label">最新分析时间</span>
            <strong>{overview.db_date}</strong>
          </div>
          <div>
            <span className="meta-label">最新获取时间</span>
            <strong>{overview.latest_item_time?.replace("T", " ").slice(0, 16) ?? "未知"}</strong>
          </div>
        </div>
      </section>

      <section className="stats-grid">
        <article className="stat-card">
          <span className="meta-label">当日资讯总量</span>
          <strong>{formatCompact(overview.total_items)}</strong>
        </article>
        <article className="stat-card">
          <span className="meta-label">活跃信息源数</span>
          <strong>{infoSources.rss_sources.length}</strong>
        </article>
        <article className="stat-card">
          <span className="meta-label">已分析信息源</span>
          <strong>{overview.analyzed_sources}</strong>
        </article>
        <article className="stat-card trend-card">
          <span className="meta-label">近 7 天咨询量</span>
          <strong>{overview.weekly_totals.at(-1)}</strong>
        </article>
      </section>

      <section className="section-head">
        <div>
          <h2>检索内容</h2>
        </div>
      </section>

      <section className="search-term-panel">
        <div className="search-rule-list">
          {searchRules.map((rule) => (
            <article key={rule.name} className="search-rule-item">
              <p className="search-rule-line">
                <span className="search-rule-name">{rule.name}</span>
                <span className="search-rule-note">（检索方向）</span>
                <span className="search-rule-sep">：</span>
                <span className="search-rule-terms">
                  {rule.terms.join("、")}
                  {rule.terms.length > 0 ? "......" : ""}
                </span>
                <span className="search-rule-note">（检索词）</span>
              </p>
            </article>
          ))}
        </div>
      </section>

      <section className="section-head">
        <div>
          <h2>信息源</h2>
        </div>
      </section>

      <section className="source-grid">
        {infoSources.rss_sources.map((source) => {
          const sourceStats = overviewMap.get(source.id);
          return (
          <Link key={source.id} className="source-card" href={`/source/${source.id}`}>
            <div className="source-card-top">
              <div>
                <p className="source-name">{source.name || getSourceName(source.id)}</p>
              </div>
              <span className={sourceStats?.has_analysis ? "badge badge-live" : "badge"}>
                {sourceStats?.has_analysis ? "已分析" : "未分析"}
              </span>
            </div>
            <div className="source-metrics">
              <div>
                <span className="meta-label">当日条数</span>
                <strong>{sourceStats?.item_count ?? 0}</strong>
              </div>
              <div>
                <span className="meta-label">最近更新</span>
                <strong>{sourceStats?.latest_time?.slice(11, 16) ?? "--:--"}</strong>
              </div>
            </div>
            <div className="source-share-track">
              <span
                className="source-share-fill"
                style={{ width: `${Math.max(((sourceStats?.item_count ?? 0) / maxCount) * 100, 6)}%` }}
              />
            </div>
            <p className="headline-preview">{sourceStats?.latest_title ?? ""}</p>
          </Link>
        )})}
      </section>
    </main>
  );
}
