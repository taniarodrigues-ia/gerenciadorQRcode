"use client";

import { useEffect, useRef, useState } from "react";

export const QR_SIZE_MIN = 120;
export const QR_SIZE_MAX = 288;
export const QR_SIZE_DEFAULT = 168;

function clampQrSize(width: number) {
  return Math.round(Math.min(QR_SIZE_MAX, Math.max(QR_SIZE_MIN, width)));
}

/**
 * Mede o container quadrado e devolve um `size` adequado para qrcode.react.
 */
export function useResponsiveQrSize(fallback = QR_SIZE_DEFAULT) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState(fallback);

  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;

    const update = () => {
      const width = node.getBoundingClientRect().width;
      if (width <= 0) return;
      const next = clampQrSize(width);
      setSize((prev) => (prev === next ? prev : next));
    };

    update();

    const observer = new ResizeObserver(update);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return { containerRef, size };
}
