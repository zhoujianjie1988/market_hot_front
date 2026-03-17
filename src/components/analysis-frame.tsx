"use client";

import { useEffect, useRef, useState } from "react";

type AnalysisFrameProps = {
  src: string;
  title: string;
  viewportHeight: number;
  intrinsicWidth: number;
  intrinsicHeight: number;
  scaleMultiplier?: number;
};

export function AnalysisFrame({
  src,
  title,
  viewportHeight,
  intrinsicWidth,
  intrinsicHeight,
  scaleMultiplier = 1,
}: AnalysisFrameProps) {
  const shellRef = useRef<HTMLDivElement | null>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const shell = shellRef.current;
    if (!shell) {
      return;
    }

    const updateScale = () => {
      const shellWidth = shell.clientWidth;
      if (!shellWidth) {
        return;
      }

      const widthScale = shellWidth / intrinsicWidth;
      const heightScale = viewportHeight / intrinsicHeight;
      const nextScale = Math.min(widthScale, heightScale, 1) * scaleMultiplier;
      setScale(nextScale);
    };

    updateScale();

    const observer = new ResizeObserver(() => updateScale());
    observer.observe(shell);

    return () => observer.disconnect();
  }, [intrinsicHeight, intrinsicWidth, scaleMultiplier, viewportHeight]);

  return (
    <div
      ref={shellRef}
      className="analysis-iframe-shell"
      style={{ height: `${viewportHeight}px` }}
    >
      <iframe
        key={src}
        className="analysis-iframe"
        src={src}
        title={title}
        style={{
          width: `${intrinsicWidth}px`,
          height: `${intrinsicHeight}px`,
          transform: `scale(${scale})`,
          transformOrigin: "top center",
        }}
      />
    </div>
  );
}
