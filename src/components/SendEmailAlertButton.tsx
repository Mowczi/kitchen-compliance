'use client'

import { useState } from 'react'
import { translations, type Language } from '@/lib/i18n'

type SendEmailAlertButtonProps = {
  lang?: Language
}

export function SendEmailAlertButton({ lang = 'en' }: SendEmailAlertButtonProps) {
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [message, setMessage] = useState('')
  const t = translations[lang]

  const handleSendAlert = async () => {
    setStatus('loading')
    setMessage(lang === 'pl' ? 'Wysyłanie...' : 'Sending...')
    try {
      const res = await fetch('/api/notifications', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      })
      if (!res.ok) {
        throw new Error('Failed to send notification')
      }
      setStatus('success')
      setMessage(lang === 'pl' ? 'Alert e-mail wysłany!' : 'Alert sent successfully!')
      setTimeout(() => {
        setStatus('idle')
        setMessage('')
      }, 4000)
    } catch (err) {
      setStatus('error')
      setMessage(lang === 'pl' ? 'Błąd wysyłki alertu.' : 'Failed to send alert.')
      setTimeout(() => {
        setStatus('idle')
        setMessage('')
      }, 4000)
    }
  }

  return (
    <div className="flex items-center gap-3">
      <button
        onClick={handleSendAlert}
        disabled={status === 'loading'}
        className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-800 shadow-sm hover:bg-slate-50 transition-colors disabled:opacity-50"
      >
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
        </svg>
        {t.buttons.sendEmailAlert}
      </button>
      {message && (
        <span className={`text-sm font-medium ${status === 'error' ? 'text-red-600' : 'text-green-600'}`}>
          {message}
        </span>
      )}
    </div>
  )
}
