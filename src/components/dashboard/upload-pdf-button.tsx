"use client";

import { useRef, useState } from "react";

type UploadPdfButtonProps = {
  actionId: string;
  requirement: string;
  lang?: 'en' | 'pl';
};

export function UploadPdfButton({ actionId, requirement, lang = "en" }: UploadPdfButtonProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState<string | null>(null);

  return (
    <div className="flex flex-col items-start gap-1">
      <input
        ref={inputRef}
        id={`upload-${actionId}`}
        type="file"
        accept="application/pdf,.pdf"
        className="sr-only"
        aria-label={lang === 'pl' ? `Wgraj plik PDF dla ${requirement}` : `Upload a PDF for ${requirement}`}
        onChange={(event) => {
          const file = event.target.files?.[0];
          setFileName(file ? file.name : null);
        }}
      />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-card px-3 py-1.5 text-sm font-medium text-ink shadow-sm transition-colors hover:bg-canvas"
      >
        <svg
          viewBox="0 0 24 24"
          className="h-4 w-4 text-muted"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          aria-hidden
        >
          <path d="M12 16V5" />
          <path d="m8 8 4-4 4 4" />
          <path d="M5 19h14" />
        </svg>
        {lang === 'pl' ? 'Wgraj PDF' : 'Upload PDF'}
      </button>
      {fileName ? (
        <p className="max-w-40 truncate text-xs text-accent" title={fileName}>
          {fileName}
        </p>
      ) : null}
    </div>
  );
}
