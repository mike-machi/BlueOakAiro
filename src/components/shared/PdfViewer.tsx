import { useEffect, useRef, useState } from "react";
import * as pdfjsLib from "pdfjs-dist";

import pdfWorkerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";

// Ship the matching worker with the app; no external CDN configuration required.
pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

interface CropInsets {
  /** Percentage of width to trim from the left (0–1) */
  left?: number;
  /** Percentage of width to trim from the right (0–1) */
  right?: number;
  /** Percentage of height to trim from the top (0–1) */
  top?: number;
  /** Percentage of height to trim from the bottom (0–1) */
  bottom?: number;
}

interface PdfViewerProps {
  url: string;
  className?: string;
  /** Render scale — higher = crisper but heavier. Default 1.5 */
  scale?: number;
  /** Percentage-based crop insets to trim whitespace margins */
  crop?: CropInsets;
}

export default function PdfViewer({ url, className = "", scale = 1.5, crop }: PdfViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pageCount, setPageCount] = useState(0);

  useEffect(() => {
    let cancelled = false;
    let pdfDoc: pdfjsLib.PDFDocumentProxy | null = null;

    /** Fetch with retries + exponential backoff to handle intermittent 502s */
    async function fetchWithRetry(pdfUrl: string, maxRetries = 3): Promise<pdfjsLib.PDFDocumentProxy> {
      let lastErr: unknown;
      for (let attempt = 0; attempt <= maxRetries; attempt++) {
        if (cancelled) throw new Error("cancelled");
        if (attempt > 0) {
          // Exponential back-off: 800ms, 1600ms, 3200ms
          await new Promise((r) => setTimeout(r, 800 * Math.pow(2, attempt - 1)));
        }
        try {
          const loadingTask = pdfjsLib.getDocument({ url: pdfUrl });
          return await loadingTask.promise;
        } catch (err) {
          lastErr = err;
          const status = (err as any)?.status;
          // Only retry on server errors (5xx) — not on 404/client errors
          if (status && status < 500) throw err;
        }
      }
      throw lastErr;
    }

    async function render() {
      try {
        setLoading(true);
        setError(null);

        pdfDoc = await fetchWithRetry(url);

        if (cancelled) { pdfDoc.cleanup(); return; }
        setPageCount(pdfDoc.numPages);

        const container = containerRef.current;
        if (!container) return;

        // Clear any previous content
        container.innerHTML = "";

        for (let i = 1; i <= pdfDoc.numPages; i++) {
          const page = await pdfDoc.getPage(i);
          if (cancelled) return;

          const viewport = page.getViewport({ scale });

          // Add a small gap between pages if multi-page
          if (i > 1) {
            const spacer = document.createElement("div");
            spacer.style.height = "8px";
            spacer.style.backgroundColor = "#f3f4f6";
            container.appendChild(spacer);
          }

          if (crop) {
            // Render to an offscreen canvas, then copy the cropped region
            const offscreen = document.createElement("canvas");
            offscreen.width = viewport.width;
            offscreen.height = viewport.height;

            await page.render({ canvas: offscreen, viewport } as any).promise;

            const cl = Math.round((crop.left ?? 0) * viewport.width);
            const ct = Math.round((crop.top ?? 0) * viewport.height);
            const cr = Math.round((crop.right ?? 0) * viewport.width);
            const cb = Math.round((crop.bottom ?? 0) * viewport.height);
            const cw = viewport.width - cl - cr;
            const ch = viewport.height - ct - cb;

            const canvas = document.createElement("canvas");
            canvas.width = cw;
            canvas.height = ch;
            canvas.style.width = "100%";
            canvas.style.height = "auto";
            canvas.style.display = "block";

            const ctx = canvas.getContext("2d");
            if (ctx) {
              ctx.drawImage(offscreen, cl, ct, cw, ch, 0, 0, cw, ch);
            }

            container.appendChild(canvas);
          } else {
            const canvas = document.createElement("canvas");
            canvas.width = viewport.width;
            canvas.height = viewport.height;
            canvas.style.width = "100%";
            canvas.style.height = "auto";
            canvas.style.display = "block";

            container.appendChild(canvas);
            await page.render({ canvas, viewport } as any).promise;
          }
        }

        if (!cancelled) setLoading(false);
      } catch (err) {
        if (!cancelled) {
          console.error("PDF render error:", err);
          setError("Unable to display this document. Please download the PDF instead.");
          setLoading(false);
        }
      }
    }

    render();

    return () => {
      cancelled = true;
      pdfDoc?.cleanup();
    };
  }, [url, scale]);

  return (
    <div className={className}>
      {loading && (
        <div className="flex items-center justify-center py-24 bg-gray-50 rounded-lg">
          <div className="text-center space-y-3">
            <div className="w-8 h-8 border-2 border-oak-blue/30 border-t-oak-blue rounded-full animate-spin mx-auto" />
            <p className="text-sm text-gray-500">Rendering document…</p>
          </div>
        </div>
      )}

      {error && (
        <div className="flex items-center justify-center py-16 bg-red-50 rounded-lg">
          <p className="text-sm text-red-600">{error}</p>
        </div>
      )}

      <div
        ref={containerRef}
        className={`bg-gray-50 rounded-lg overflow-hidden ${loading ? "hidden" : ""}`}
      />

      {!loading && !error && pageCount > 1 && (
        <p className="text-xs text-gray-400 text-center mt-2">
          {pageCount} pages
        </p>
      )}
    </div>
  );
}
