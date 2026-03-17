"use client";

import { useState } from "react";
import { AnalysisFrame } from "@/components/analysis-frame";

type AnalysisView = {
  id: string;
  label: string;
  file: string;
  url: string;
  sizeBytes: number;
};

type AnalysisViewerProps = {
  views: AnalysisView[];
};

export function AnalysisViewer({ views }: AnalysisViewerProps) {
  const primaryView =
    views.find((view) => view.file.includes("topic_sankey_7days")) ?? views[0];
  const secondaryViews = views.filter((view) => view.id !== primaryView?.id);
  const [activeViewId, setActiveViewId] = useState(secondaryViews[0]?.id ?? "");
  const activeView =
    secondaryViews.find((view) => view.id === activeViewId) ?? secondaryViews[0];

  if (!primaryView) {
    return null;
  }

  const frameScale = 1;
  const getIntrinsicSize = (view: AnalysisView) => {
    const file = view.file;

    if (file.includes("topic_sankey_7days")) {
      return { width: 920, height: 462 };
    }

    if (file.includes("visualize_barchart")) {
      return { width: 1000, height: 500 };
    }

    if (file.includes("visualize_documents")) {
      return { width: 1200, height: 750 };
    }

    if (file.includes("visualize_heatmap")) {
      return { width: 800, height: 800 };
    }

    if (file.includes("visualize_hierarchy")) {
      return { width: 1000, height: 905 };
    }

    if (file.includes("visualize_term_rank")) {
      return { width: 800, height: 500 };
    }

    if (file.includes("visualize_topics")) {
      return { width: 650, height: 650 };
    }

    if (file.includes("visualize_topics_over_time")) {
      return { width: 1250, height: 450 };
    }

    return { width: 920, height: 462 };
  };
  const getScaleMultiplier = (view: AnalysisView) => {
    const file = view.file;

    if (file.includes("topic_sankey_7days")) {
      return 1.14912;
    }

    if (file.includes("visualize_barchart")) {
      return 1.2236;
    }

    if (file.includes("visualize_documents")) {
      return 1.53451584;
    }

    if (file.includes("visualize_heatmap")) {
      return 1.7442;
    }

    if (file.includes("visualize_hierarchy")) {
      return 1.885275;
    }

    if (file.includes("visualize_term_rank")) {
      return 0.987525;
    }

    if (file.includes("visualize_topics")) {
      return 1.497159378;
    }

    if (file.includes("visualize_topics_over_time")) {
      return 1.64759166;
    }

    return 1;
  };
  const primarySize = getIntrinsicSize(primaryView);
  const activeSize = activeView ? getIntrinsicSize(activeView) : null;
  const primaryScale = getScaleMultiplier(primaryView);
  const activeScale = activeView ? getScaleMultiplier(activeView) : 1;

  return (
    <div className="analysis-viewer">
      <article className="analysis-card analysis-card-active analysis-card-primary">
        <div className="analysis-card-head">
          <strong>{primaryView.label}</strong>
        </div>
        {primaryView.url ? (
          <AnalysisFrame
            src={primaryView.url}
            title={primaryView.label}
            viewportHeight={462}
            intrinsicWidth={primarySize.width}
            intrinsicHeight={primarySize.height}
            scaleMultiplier={frameScale * primaryScale}
          />
        ) : (
          <div className="analysis-stage">
            <div className="analysis-stage-top">
              <span>HTML 容器预留</span>
              <span>Plotly / Sankey / Scatter</span>
            </div>
            <div className="analysis-stage-chart">
              <span className="stage-pill">主题</span>
              <span className="stage-pill">时间</span>
              <span className="stage-pill">迁移</span>
            </div>
          </div>
        )}
      </article>
      {activeView ? (
        <>
          <h2 className="section-title">其他分析结果</h2>
          <div className="analysis-tab-list" role="tablist" aria-label="分析视图">
            {secondaryViews.map((view) => (
              <button
                key={view.id}
                type="button"
                role="tab"
                aria-selected={activeView.id === view.id}
                className={activeView.id === view.id ? "analysis-tab analysis-tab-active" : "analysis-tab"}
                onClick={() => setActiveViewId(view.id)}
              >
                {view.label}
              </button>
            ))}
          </div>
          <article className="analysis-card analysis-card-active">
            <div className="analysis-card-head">
              <strong>{activeView.label}</strong>
            </div>
            {activeView.url ? (
              <AnalysisFrame
                src={activeView.url}
                title={activeView.label}
                viewportHeight={462}
                intrinsicWidth={activeSize?.width ?? 920}
                intrinsicHeight={activeSize?.height ?? 462}
                scaleMultiplier={frameScale * activeScale}
              />
            ) : (
              <div className="analysis-stage">
                <div className="analysis-stage-top">
                  <span>HTML 容器预留</span>
                  <span>Plotly / Sankey / Scatter</span>
                </div>
                <div className="analysis-stage-chart">
                  <span className="stage-pill">主题</span>
                  <span className="stage-pill">时间</span>
                  <span className="stage-pill">迁移</span>
                </div>
              </div>
            )}
          </article>
        </>
      ) : null}
    </div>
  );
}
