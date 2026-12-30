'use client'

import { useState } from 'react'

export function CopyButton({ url, lang = 'en' }: { url: string; lang?: string }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = () => {
    navigator.clipboard.writeText(url)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const isPl = lang === 'pl'

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="rounded bg-canvas border border-line px-3 py-1 text-xs font-medium text-ink hover:bg-line/50 transition-colors"
    >
      {copied ? (isPl ? 'Skopiowano!' : 'Copied!') : (isPl ? 'Kopiuj link' : 'Copy Link')}
    </button>
  )
}
