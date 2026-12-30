'use client'

import { useState, useTransition } from 'react'
import { DocumentRecord, LocationOption } from './page'
import { uploadDocument } from './actions'
import { translateCategory } from '@/lib/i18n'
import { ConfirmDeleteButton } from '@/components/ConfirmDeleteButton'
import { createClient } from '@/lib/supabase/client'

type DocumentsClientProps = {
  initialDocuments: DocumentRecord[]
  initialLocations: LocationOption[]
  isFromDatabase: boolean
  showAdd: boolean
  saveMaintenanceRecordAction: (formData: FormData) => Promise<void>
  lang?: 'en' | 'pl'
}

const translations = {
  en: {
    close: 'Close',
    successSaved: 'Record successfully verified and saved to maintenance records!',
    errorAnalysis: 'Could not analyze the PDF file. Please ensure the document is a valid PDF.',
    errorGeneric: 'An error occurred during analysis',
    errorSaving: 'Error saving to database',
    title: 'Documents',
    subtitle: 'Uploaded protocols, certificates, and documentation. PDF preview, AI analysis, and location mappings.',
    sourceSupabase: 'Source: Supabase Database',
    sourceDemo: 'Source: Demo data',
    closeForm: 'Close form',
    addDocument: '+ Add Document',
    uploadNewDoc: 'Upload New Document',
    docTitle: 'Document Title *',
    docTitlePlaceholder: 'e.g. Sanitary Inspection Protocol',
    category: 'Category',
    categoryPlaceholder: 'e.g. SANEPID, HACCP',
    location: 'Location',
    selectLocation: 'Select location...',
    pdfFile: 'PDF File *',
    cancel: 'Cancel',
    uploadDocBtn: 'Upload Document',
    aiVerification: 'AI Data Verification',
    aiVerificationSubtitle: 'Review extracted data before saving to maintenance records.',
    inspectionTitle: 'Inspection Title *',
    serviceCompany: 'Service Company',
    serviceCompanyPlaceholder: 'e.g. Air Conditioning Service Ltd.',
    serviceDate: 'Service Date',
    expiryDate: 'Expiry / Next Service Date',
    saving: 'Saving...',
    verifyAndSave: 'Verify and Save Maintenance Record',
    documentsList: 'Documents List',
    total: 'Total:',
    noDocuments: 'No documents uploaded. Click "+ Add Document" to upload the first file.',
    thTitle: 'Title',
    thCategory: 'Category',
    thLocation: 'Location',
    thFile: 'File',
    thDateAdded: 'Date Added',
    thActions: 'Actions',
    noLocationMapping: 'No location mapping',
    generalCategory: 'General',
    analyzing: 'Analyzing...',
    analyzeWithAi: 'Analyze with AI',
    pdfPreview: 'PDF Preview',
    noFile: 'No file',
    edit: 'Edit',
    editDocument: 'Edit Document',
    update: 'Update',
  },
  pl: {
    close: 'Zamknij',
    successSaved: 'Rekord został pomyślnie zweryfikowany i zapisany w rejestrze przeglądów!',
    errorAnalysis: 'Nie udało się przeanalizować pliku PDF. Upewnij się, że dokument jest poprawnym plikiem PDF.',
    errorGeneric: 'Wystąpił błąd podczas analizy',
    errorSaving: 'Błąd podczas zapisywania do bazy danych',
    title: 'Dokumenty',
    subtitle: 'Wgrane protokoły, certyfikaty i dokumentacja. Podgląd PDF, analiza AI oraz mapowanie lokalizacji.',
    sourceSupabase: 'Źródło: Baza danych Supabase',
    sourceDemo: 'Źródło: Dane demo',
    closeForm: 'Zamknij formularz',
    addDocument: '+ Dodaj dokument',
    uploadNewDoc: 'Wgraj nowy dokument',
    docTitle: 'Tytuł dokumentu *',
    docTitlePlaceholder: 'np. Protokół kontroli sanitarnej',
    category: 'Kategoria',
    categoryPlaceholder: 'np. SANEPID, HACCP',
    location: 'Lokalizacja',
    selectLocation: 'Wybierz lokalizację...',
    pdfFile: 'Plik PDF *',
    cancel: 'Anuluj',
    uploadDocBtn: 'Wgraj dokument',
    aiVerification: 'Weryfikacja danych przez AI',
    aiVerificationSubtitle: 'Sprawdź wyekstrahowane dane przed zapisaniem do rejestru przeglądów.',
    inspectionTitle: 'Tytuł przeglądu *',
    serviceCompany: 'Firma serwisowa',
    serviceCompanyPlaceholder: 'np. Serwis Klimatyzacji Sp. z o.o.',
    serviceDate: 'Data przeglądu',
    expiryDate: 'Data ważności / następnego przeglądu',
    saving: 'Zapisywanie...',
    verifyAndSave: 'Zweryfikuj i zapisz rekord przeglądu',
    documentsList: 'Lista dokumentów',
    total: 'Łącznie:',
    noDocuments: 'Brak wgranych dokumentów. Kliknij „+ Dodaj dokument”, aby wgrać pierwszy plik.',
    thTitle: 'Tytuł',
    thCategory: 'Kategoria',
    thLocation: 'Lokalizacja',
    thFile: 'Plik',
    thDateAdded: 'Data dodania',
    thActions: 'Akcje',
    noLocationMapping: 'Brak przypisania lokalizacji',
    generalCategory: 'Ogólna',
    analyzing: 'Analizowanie...',
    analyzeWithAi: 'Analizuj z AI',
    pdfPreview: 'Podgląd PDF',
    noFile: 'Brak pliku',
    edit: 'Edytuj',
    editDocument: 'Edytuj dokument',
    update: 'Zaktualizuj',
  },
} as const

export default function DocumentsClient({
  initialDocuments,
  initialLocations,
  isFromDatabase,
  showAdd,
  saveMaintenanceRecordAction,
  lang = 'en',
}: DocumentsClientProps) {
  const t = translations[lang] || translations.en
  const localeString = lang === 'pl' ? 'pl-PL' : 'en-US'

  const [analyzingId, setAnalyzingId] = useState<string | null>(null)
  const [editingDoc, setEditingDoc] = useState<DocumentRecord | null>(null)
  const [verificationData, setVerificationData] = useState<{
    title: string
    service_company: string
    inspection_date: string
    expiry_date: string
    location_id: string
  } | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  async function handleAnalyzeDocument(doc: DocumentRecord) {
    setAnalyzingId(doc.id)
    setErrorMessage(null)
    setSuccessMessage(null)
    try {
      const res = await fetch('/api/analyze-document', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fileUrl: doc.file_url }),
      })
      
      let json: any
      try {
        json = await res.json()
      } catch {
        throw new Error(t.errorAnalysis)
      }

      if (!res.ok || json.error) {
        throw new Error(t.errorAnalysis)
      }

      const aiData = json.data || {}
      setVerificationData({
        title: aiData.tytulPrzegladu || doc.title || '',
        service_company: aiData.nazwaFirmySerwisowej || '',
        inspection_date: aiData.dataPrzegladu || '',
        expiry_date: aiData.dataNastepnegoPrzegladu || '',
        location_id: doc.location_id || initialLocations[0]?.id || '',
      })
    } catch (err: any) {
      let msg = err.message || t.errorGeneric
      if (typeof msg === 'string' && (msg.trim().startsWith('{') || msg.includes('"error":') || msg.includes('"message":'))) {
        msg = t.errorAnalysis
      }
      setErrorMessage(msg)
    } finally {
      setAnalyzingId(null)
    }
  }

  async function handleDeleteDocument(id: string) {
    setErrorMessage(null)
    try {
      const supabase = createClient()
      const { error } = await supabase.from('documents').delete().eq('id', id)
      if (error) throw error
      window.location.reload()
    } catch (err: any) {
      setErrorMessage(err.message || t.errorSaving)
    }
  }

  async function handleUpdateDocument(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!editingDoc) return
    const form = e.currentTarget
    const formData = new FormData(form)
    const title = formData.get('title') as string
    const category = formData.get('category') as string
    const location_id = formData.get('location_id') as string

    setErrorMessage(null)
    try {
      const supabase = createClient()
      const { error } = await supabase
        .from('documents')
        .update({ title, category, location_id: location_id || null })
        .eq('id', editingDoc.id)

      if (error) throw error
      setEditingDoc(null)
      window.location.reload()
    } catch (err: any) {
      setErrorMessage(err.message || t.errorSaving)
    }
  }

  async function handleSaveRecord(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const formData = new FormData(form)

    setErrorMessage(null)
    startTransition(async () => {
      try {
        await saveMaintenanceRecordAction(formData)
        setVerificationData(null)
        setSuccessMessage(t.successSaved)
        setTimeout(() => setSuccessMessage(null), 6000)
      } catch (err: any) {
        setErrorMessage(err.message || t.errorSaving)
      }
    })
  }

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      {successMessage && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-700 dark:text-emerald-300 flex items-center justify-between shadow-sm">
          <span>{successMessage}</span>
          <button onClick={() => setSuccessMessage(null)} className="text-xs font-semibold underline hover:opacity-80">
            {t.close}
          </button>
        </div>
      )}

      {errorMessage && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-700 dark:text-rose-300 flex items-center justify-between shadow-sm">
          <span>{errorMessage}</span>
          <button onClick={() => setErrorMessage(null)} className="text-xs font-semibold underline hover:opacity-80">
            {t.close}
          </button>
        </div>
      )}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">{t.title}</h1>
          <p className="mt-1 text-sm text-muted">
            {t.subtitle}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center rounded-md bg-card px-3 py-1.5 text-xs font-medium text-muted border border-line shadow-sm">
            {isFromDatabase ? t.sourceSupabase : t.sourceDemo}
          </span>
          <a
            href={showAdd ? '/documents' : '/documents?add=true'}
            className="inline-flex items-center justify-center rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-accent/90 transition-colors"
          >
            {showAdd ? t.closeForm : t.addDocument}
          </a>
        </div>
      </div>

      {showAdd && (
        <section className="rounded-xl border border-line bg-card p-6 shadow-sm">
          <h2 className="text-lg font-medium text-ink mb-4">{t.uploadNewDoc}</h2>
          <form action={uploadDocument} className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="block text-xs font-medium text-muted mb-1">{t.docTitle}</label>
              <input
                type="text"
                name="title"
                required
                placeholder={t.docTitlePlaceholder}
                className="w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-muted mb-1">{t.category}</label>
              <input
                type="text"
                name="category"
                defaultValue="SANEPID"
                placeholder={t.categoryPlaceholder}
                className="w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-muted mb-1">{t.location}</label>
              <select
                name="location_id"
                className="w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
              >
                <option value="">{t.selectLocation}</option>
                {initialLocations.map((loc) => (
                  <option key={loc.id} value={loc.id}>
                    {loc.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-muted mb-1">{t.pdfFile}</label>
              <input
                type="file"
                name="file"
                accept=".pdf,application/pdf"
                required
                className="w-full text-xs text-muted file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-accent/10 file:text-accent hover:file:bg-accent/20 cursor-pointer"
              />
            </div>
            <div className="sm:col-span-2 lg:col-span-4 flex justify-end gap-3 pt-2">
              <a
                href="/documents"
                className="rounded-lg border border-line px-4 py-2 text-sm font-medium text-ink hover:bg-canvas transition-colors"
              >
                {t.cancel}
              </a>
              <button
                type="submit"
                className="rounded-lg bg-accent px-5 py-2 text-sm font-medium text-white shadow-sm hover:bg-accent/90 transition-colors"
              >
                {t.uploadDocBtn}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Edit Document Modal */}
      {editingDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl border border-line bg-card p-6 shadow-2xl space-y-6">
            <div className="flex items-center justify-between border-b border-line pb-4">
              <h2 className="text-lg font-semibold text-ink">{t.editDocument}</h2>
              <button
                onClick={() => setEditingDoc(null)}
                className="text-muted hover:text-ink text-sm font-semibold p-1"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleUpdateDocument} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-muted mb-1">{t.docTitle}</label>
                <input
                  type="text"
                  name="title"
                  defaultValue={editingDoc.title}
                  required
                  className="w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-muted mb-1">{t.category}</label>
                <input
                  type="text"
                  name="category"
                  defaultValue={editingDoc.category || ''}
                  placeholder={t.categoryPlaceholder}
                  className="w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-muted mb-1">{t.location}</label>
                <select
                  name="location_id"
                  defaultValue={editingDoc.location_id || ''}
                  className="w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
                >
                  <option value="">{t.selectLocation}</option>
                  {initialLocations.map((loc) => (
                    <option key={loc.id} value={loc.id}>
                      {loc.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-line">
                <button
                  type="button"
                  onClick={() => setEditingDoc(null)}
                  className="rounded-lg border border-line px-4 py-2 text-sm font-medium text-ink hover:bg-canvas transition-colors"
                >
                  {t.cancel}
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-accent px-5 py-2 text-sm font-medium text-white shadow-sm hover:bg-accent/90 transition-colors"
                >
                  {t.update}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* AI Verification Modal / Form Overlay */}
      {verificationData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg rounded-2xl border border-line bg-card p-6 shadow-2xl space-y-6">
            <div className="flex items-center justify-between border-b border-line pb-4">
              <div>
                <h2 className="text-lg font-semibold text-ink">{t.aiVerification}</h2>
                <p className="text-xs text-muted">{t.aiVerificationSubtitle}</p>
              </div>
              <button
                onClick={() => setVerificationData(null)}
                className="text-muted hover:text-ink text-sm font-semibold p-1"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveRecord} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-muted mb-1">{t.inspectionTitle}</label>
                <input
                  type="text"
                  name="title"
                  defaultValue={verificationData.title}
                  required
                  className="w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-muted mb-1">{t.serviceCompany}</label>
                <input
                  type="text"
                  name="service_company"
                  defaultValue={verificationData.service_company}
                  placeholder={t.serviceCompanyPlaceholder}
                  className="w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-muted mb-1">{t.serviceDate}</label>
                  <input
                    type="text"
                    name="inspection_date"
                    defaultValue={verificationData.inspection_date}
                    placeholder="YYYY-MM-DD"
                    className="w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-muted mb-1">{t.expiryDate}</label>
                  <input
                    type="text"
                    name="expiry_date"
                    defaultValue={verificationData.expiry_date}
                    placeholder="YYYY-MM-DD"
                    className="w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-muted mb-1">{t.location}</label>
                <select
                  name="location_id"
                  defaultValue={verificationData.location_id}
                  className="w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
                >
                  <option value="">{t.selectLocation}</option>
                  {initialLocations.map((loc) => (
                    <option key={loc.id} value={loc.id}>
                      {loc.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-line">
                <button
                  type="button"
                  onClick={() => setVerificationData(null)}
                  className="rounded-lg border border-line px-4 py-2 text-sm font-medium text-ink hover:bg-canvas transition-colors"
                >
                  {t.cancel}
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="rounded-lg bg-accent px-5 py-2 text-sm font-medium text-white shadow-sm hover:bg-accent/90 transition-colors disabled:opacity-50"
                >
                  {isPending ? t.saving : t.verifyAndSave}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="rounded-xl border border-line bg-card shadow-sm overflow-hidden">
        <div className="p-6 border-b border-line flex items-center justify-between">
          <h2 className="text-lg font-medium text-ink">{t.documentsList}</h2>
          <span className="text-xs text-muted">{t.total} {initialDocuments.length}</span>
        </div>
        {initialDocuments.length === 0 ? (
          <div className="p-12 text-center text-sm text-muted">
            {t.noDocuments}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-line bg-canvas/50 text-xs font-medium text-muted">
                  <th className="py-3 px-6">{t.thTitle}</th>
                  <th className="py-3 px-6">{t.thCategory}</th>
                  <th className="py-3 px-6">{t.thLocation}</th>
                  <th className="py-3 px-6">{t.thFile}</th>
                  <th className="py-3 px-6">{t.thDateAdded}</th>
                  <th className="py-3 px-6 text-right">{t.thActions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {initialDocuments.map((doc) => {
                  const locationName = doc.locations?.name || t.noLocationMapping
                  const formattedDate = doc.created_at
                    ? new Date(doc.created_at).toLocaleDateString(localeString, {
                        year: 'numeric',
                        month: '2-digit',
                        day: '2-digit',
                        hour: '2-digit',
                        minute: '2-digit',
                      })
                    : '-'

                  const isAnalyzing = analyzingId === doc.id

                  return (
                    <tr key={doc.id} className="hover:bg-canvas/35 transition-colors">
                      <td className="py-4 px-6 font-medium text-ink">{doc.title}</td>
                      <td className="py-4 px-6">
                        <span className="inline-flex items-center rounded-md bg-accent/10 px-2.5 py-1 text-xs font-medium text-accent">
                          {doc.category ? translateCategory(doc.category, lang) : t.generalCategory}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-muted">{locationName}</td>
                      <td className="py-4 px-6 text-xs text-muted font-mono">{doc.file_name}</td>
                      <td className="py-4 px-6 text-xs text-muted">{formattedDate}</td>
                      <td className="py-4 px-6 text-right">
                        <div className="inline-flex flex-wrap items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => handleAnalyzeDocument(doc)}
                            disabled={isAnalyzing || !doc.file_url}
                            className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white shadow-sm hover:bg-indigo-700 transition-colors disabled:opacity-50"
                          >
                            {isAnalyzing ? (
                              <span>{t.analyzing}</span>
                            ) : (
                              <>
                                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                                </svg>
                                <span>{t.analyzeWithAi}</span>
                              </>
                            )}
                          </button>

                          {doc.file_url && (
                            <a
                              href={doc.file_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-3 py-1.5 text-xs font-medium text-white shadow-sm hover:bg-accent/90 transition-colors"
                            >
                              <span>{t.pdfPreview}</span>
                              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                              </svg>
                            </a>
                          )}

                          <button
                            type="button"
                            onClick={() => setEditingDoc(doc)}
                            className="text-xs font-medium text-ink hover:underline px-1 py-1.5"
                          >
                            {t.edit}
                          </button>

                          <ConfirmDeleteButton
                            lang={lang}
                            onConfirm={() => handleDeleteDocument(doc.id)}
                          />
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
