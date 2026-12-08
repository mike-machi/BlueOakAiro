import { Download, Check, Copy } from "lucide-react";
import { useState } from "react";

interface ExportButtonProps {
  data: unknown;
  filename: string;
  label?: string;
}

// Retained for compatibility; preview backups use the same iframe-safe helper.
import { downloadBlob } from '../../lib/download';

export default function ExportButton({ data, filename, label = "Export JSON" }: ExportButtonProps) {
  const [copied, setCopied] = useState(false);

  const jsonStr = JSON.stringify(data, null, 2);

  const handleDownload = () => {
    const blob = new Blob([jsonStr], { type: "application/json" });
    downloadBlob(blob, filename);
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(jsonStr);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex items-center gap-2">
      <button
        onClick={handleDownload}
        className="inline-flex items-center gap-2 px-4 py-2 bg-oak-blue text-white text-sm font-medium rounded-lg hover:bg-oak-blue-dark transition-colors shadow-sm"
      >
        <Download className="w-4 h-4" />
        {label}
      </button>
      <button
        onClick={handleCopy}
        className="inline-flex items-center gap-2 px-3 py-2 bg-white border border-gray-200 text-sm font-medium text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
      >
        {copied ? (
          <>
            <Check className="w-4 h-4 text-green-600" />
            <span className="text-green-600">Copied!</span>
          </>
        ) : (
          <>
            <Copy className="w-4 h-4" />
            Copy JSON
          </>
        )}
      </button>
    </div>
  );
}
