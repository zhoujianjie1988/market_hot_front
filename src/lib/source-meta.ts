export const SOURCE_NAME_MAP: Record<string, string> = {
  "weibo-search-hot": "微博-热搜榜",
  "weibo-stock": "微博-股市",
  "weibo-policy": "微博-政策",
  "caixin-finannews": "财新网-最新文章",
  "eastmoney-hot": "东方财富-热点",
  "eastmoney-stock": "东方财富-股市",
  "eastmoney-policy": "东方财富-政策",
  "xueqiu-hots": "雪球-热贴",
  "cls-hot": "财联社-热门文章排行榜",
  "sina-finance": "新浪-财经",
  "sina-rollnews": "新浪-滚动新闻",
  "10jqka-realtimenews": "同花顺财经-7*24小时全球财经直播",
  jin10: "金十数据-市场快讯",
};

export function getSourceName(sourceId: string) {
  return SOURCE_NAME_MAP[sourceId] ?? sourceId;
}

export function getAnalysisLabel(fileName: string) {
  if (fileName.includes("topic_sankey_7days")) return "近7天热点演化（桑基图--每日 Top6 热点）";
  if (fileName.includes("visualize_barchart")) return "主题词可视化";
  if (fileName.includes("visualize_documents")) return "主题聚类分析";
  if (fileName.includes("visualize_heatmap")) return "主题相似性分析";
  if (fileName.includes("visualize_hierarchy")) return "主题层次分析";
  if (fileName.includes("visualize_term_rank")) return "关键词权重变化";
  if (fileName.includes("visualize_topics_over_time")) return "动态主题模型";
  if (fileName.includes("visualize_topics")) return "主题分布分析";
  return "分析结果";
}
