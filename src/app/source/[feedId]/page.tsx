import Link from "next/link";
import { notFound } from "next/navigation";
import { AnalysisViewer } from "@/components/analysis-viewer";
import { CompanyQueryPanel } from "@/components/company-query-panel";
import { getAnalysisDates, getAnalysisFiles, getInfoSources, getLatestNews } from "@/lib/api";
import { getAnalysisLabel, getSourceName } from "@/lib/source-meta";

type PageProps = {
  params: Promise<{
    feedId: string;
  }>;
};

export const dynamic = "force-dynamic";

export default async function SourcePage({ params }: PageProps) {
  const { feedId } = await params;
  const [infoSources, datesResponse, latestNews] = await Promise.all([
    getInfoSources(),
    getAnalysisDates(),
    getLatestNews({ src: feedId, limit: 30 }),
  ]);

  const sourceInfo = infoSources.rss_sources.find((item) => item.id === feedId);
  const sourceExists = Boolean(sourceInfo);

  if (!sourceExists) {
    notFound();
  }

  const latestDate = datesResponse.dates[0];
  const analysisResponse = latestDate
    ? await getAnalysisFiles({ date: latestDate, source: feedId })
    : { files: [] };

  const htmlViews = analysisResponse.files.length
    ? analysisResponse.files.map((file) => ({
        id: file.name,
        label: getAnalysisLabel(file.name),
        file: file.name,
        url: `/api/analysis/html?date=${encodeURIComponent(latestDate ?? "")}&file=${encodeURIComponent(file.name)}`,
        sizeBytes: file.size_bytes,
      }))
    : [
        {
          id: "fallback",
          label: "待补充分析",
          file: "当前信息源暂未生成 BERTopic HTML",
          url: "",
        sizeBytes: 0,
        },
      ];
  const companyInfoLabel = infoSources.company_info.join("、") || "企业信息";

  return (
    <main className="page-shell detail-shell">
      <section className="detail-header">
        <div>
          <Link className="back-link" href="/">
            返回总览页
          </Link>
          <h1>{sourceInfo?.name ?? getSourceName(feedId)}</h1>
        </div>
      </section>

      <section className="detail-stats-row">
        <div className="detail-header-meta detail-header-meta-row">
          <div>
            <span className="meta-label">今日新闻数量</span>
            <strong>{latestNews.items.length}</strong>
          </div>
          <div>
            <span className="meta-label">最新新闻时间</span>
            <strong>{latestNews.items[0]?.date?.slice(11, 16) ?? "--:--"}</strong>
          </div>
          <div>
            <span className="meta-label">热点分析（近 7 天）</span>
            <strong>{analysisResponse.files.length > 0 ? "已分析" : "未分析"}</strong>
          </div>
        </div>
      </section>

      <section className="detail-grid">
        <section className="panel news-panel">
          <h2 className="section-title">最新讯息（前30）</h2>
          <div className="news-list">
            {latestNews.items.map((news, index) => (
              <a
                key={news.news_id}
                className="news-item"
                href={news.url}
                target="_blank"
                rel="noreferrer"
              >
                <span className="news-rank">{String(index + 1).padStart(2, "0")}</span>
                <span className="news-title">{news.title}</span>
                <span className="news-time">{news.date?.slice(11, 16) ?? "--:--"}</span>
              </a>
            ))}
          </div>
          <div className="query-section">
            <h2 className="section-title">相关企业</h2>
            <p className="section-subtitle">{companyInfoLabel} -- 向量相似+BM25混合检索</p>
            <CompanyQueryPanel defaultQuery="人工智能" />
          </div>
        </section>

        <section className="panel analysis-panel">
          <AnalysisViewer views={htmlViews} />
        </section>
      </section>
    </main>
  );
}
