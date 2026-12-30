'use client'

import React, { useState } from 'react'

type ConfirmDeleteButtonProps = {
  lang?: 'en' | 'pl'
  onConfirm?: () => void
  formId?: string
  className?: string
}

export function ConfirmDeleteButton({
  lang = 'en',
  onConfirm,
  formId,
  className,
}: ConfirmDeleteButtonProps) {
  const [isOpen, setIsOpen] = useState(false)

  const handleDeleteClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault()
    setIsOpen(true)
  }

  const handleConfirm = () => {
    setIsOpen(false)
    if (onConfirm) {
      onConfirm()
    } else if (formId) {
      const form = document.getElementById(formId) as HTMLFormElement
      if (form) form.requestSubmit()
    } else {
      const button = document.activeElement as HTMLElement
      const form = button?.closest('form')
      if (form) {
        form.requestSubmit()
      }
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={handleDeleteClick}
        className={
          className ||
          'text-xs font-medium text-red-600 hover:text-red-800 transition-colors'
        }
      >
        {lang === 'pl' ? 'Usuń' : 'Delete'}
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl bg-card border border-line p-6 shadow-lg space-y-4 text-left">
            <h3 className="text-lg font-medium text-ink">
              {lang === 'pl' ? 'Potwierdź usunięcie' : 'Confirm Deletion'}
            </h3>
            <p className="text-sm text-muted">
              {lang === 'pl'
                ? 'Czy na pewno chcesz usunąć ten element?'
                : 'Are you sure you want to delete this item?'}
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="rounded-lg border border-line px-4 py-2 text-xs font-medium text-muted hover:bg-canvas transition-colors"
              >
                {lang === 'pl' ? 'Anuluj' : 'Cancel'}
              </button>
              <button
                type="button"
                onClick={handleConfirm}
                className="rounded-lg bg-red-600 px-4 py-2 text-xs font-medium text-white shadow-sm hover:bg-red-700 transition-colors"
              >
                {lang === 'pl' ? 'Usuń' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
