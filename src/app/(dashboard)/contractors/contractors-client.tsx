'use client'

import { useState, useTransition } from 'react'
import { addContractor, deleteContractor, generateUploadToken, revokeUploadToken } from './actions'
import { translations } from '@/lib/i18n'

type ContractorsClientProps = {
  contractors: any[]
  locations: any[]
  equipment?: any[]
  tokens?: any[]
  lang?: 'en' | 'pl'
}

export default function ContractorsClient({
  contractors,
  locations,
  equipment = [],
  tokens = [],
  lang = 'en',
}: ContractorsClientProps) {
  const t = translations[lang]?.contractors || translations.en.contractors

  const [showAddForm, setShowAddForm] = useState(false)
  const [generatedLinks, setGeneratedLinks] = useState<Record<string, string>>({})
  const [generatedLink, setGeneratedLink] = useState<string | null>(null)
  const [selectedContractorForToken, setSelectedContractorForToken] = useState<string | null>(null)
  const [selectedLocation, setSelectedLocation] = useState('')
  const [selectedEquipment, setSelectedEquipment] = useState('')
  const [taskDescription, setTaskDescription] = useState('')
  const [copiedTokenId, setCopiedTokenId] = useState<string | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  async function handleAddContractor(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const formData = new FormData(form)
    setErrorMessage(null)
    startTransition(async () => {
      try {
        await addContractor(formData)
        form?.reset()
        setShowAddForm(false)
      } catch (err: any) {
        setErrorMessage(err.message || 'Error adding contractor')
      }
    })
  }

  async function handleDelete(id: string) {
    if (!confirm('Are you sure you want to delete this contractor?')) return
    startTransition(async () => {
      try {
        await deleteContractor(id)
      } catch (err: any) {
        setErrorMessage(err.message || 'Error deleting contractor')
      }
    })
  }

  async function handleGenerateToken(contractorId: string) {
    const formData = new FormData()
    formData.append('contractor_id', contractorId)
    if (selectedLocation) formData.append('location_id', selectedLocation)
    if (selectedEquipment) formData.append('equipment_id', selectedEquipment)
    if (taskDescription) formData.append('task_description', taskDescription)

    startTransition(async () => {
      try {
        const res = await generateUploadToken(formData)
        const token = typeof res === 'object' && res !== null && 'token' in res ? (res as any).token : res
        const fullLink = `${window.location.origin}/upload/${token}`
        setGeneratedLink(fullLink)
        setGeneratedLinks((prev) => ({ ...prev, [contractorId]: fullLink }))
      } catch (err: any) {
        setErrorMessage(err.message || 'Error generating token')
      }
    })
  }

  async function handleRevokeToken(tokenId: string) {
    if (!confirm(lang === 'pl' ? 'Czy na pewno chcesz unieważnić ten link?' : 'Are you sure you want to revoke this link?')) return
    startTransition(async () => {
      try {
        await revokeUploadToken(tokenId)
      } catch (err: any) {
        setErrorMessage(err.message || 'Error revoking token')
      }
    })
  }

  function handleCopy(link: string, id: string) {
    navigator.clipboard.writeText(link)
    setCopiedTokenId(id)
    setTimeout(() => setCopiedTokenId(null), 3000)
  }

  function getTokenStatus(tokenObj: any) {
    const now = new Date().toISOString()
    if (tokenObj.revoked_at || tokenObj.status === 'expired') {
      return lang === 'pl' ? 'Unieważniony' : 'Revoked'
    }
    if (tokenObj.uses_count >= tokenObj.max_uses || tokenObj.status === 'completed' || tokenObj.status === 'used') {
      return lang === 'pl' ? 'Wykorzystany' : 'Used'
    }
    if (tokenObj.expires_at && tokenObj.expires_at <= now) {
      return lang === 'pl' ? 'Wygaśnięty' : 'Expired'
    }
    return lang === 'pl' ? 'Aktywny' : 'Active'
  }

  function isTokenActive(tokenObj: any) {
    const now = new Date().toISOString()
    return !tokenObj.revoked_at && tokenObj.status === 'pending' && tokenObj.uses_count < tokenObj.max_uses && (!tokenObj.expires_at || tokenObj.expires_at > now)
  }

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      {errorMessage && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-700 dark:text-rose-300 flex items-center justify-between shadow-sm">
          <span>{errorMessage}</span>
          <button onClick={() => setErrorMessage(null)} className="text-xs font-semibold underline">
            ✕
          </button>
        </div>
      )}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">{t.title}</h1>
          <p className="mt-1 text-sm text-muted">{t.description}</p>
        </div>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="inline-flex items-center justify-center rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-accent/90 transition-colors"
        >
          {showAddForm ? (lang === 'pl' ? 'Zamknij formularz' : 'Close form') : `+ ${t.addContractor}`}
        </button>
      </div>

      {showAddForm && (
        <section className="rounded-xl border border-line bg-card p-6 shadow-sm">
          <h2 className="text-lg font-medium text-ink mb-4">{t.addContractor}</h2>
          <form onSubmit={handleAddContractor} className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="block text-xs font-medium text-muted mb-1">{t.companyName} *</label>
              <input
                type="text"
                name="company_name"
                required
                placeholder="e.g. HVAC Pro Sp. z o.o."
                className="w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-muted mb-1">{t.contactPerson}</label>
              <input
                type="text"
                name="contact_person"
                placeholder="e.g. Jan Kowalski"
                className="w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-muted mb-1">{t.email}</label>
              <input
                type="email"
                name="email"
                placeholder="service@hvacpro.com"
                className="w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-muted mb-1">{t.phone}</label>
              <input
                type="text"
                name="phone"
                placeholder="+48 500 600 700"
                className="w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-muted mb-1">{t.specialization}</label>
              <input
                type="text"
                name="specialty"
                placeholder="HVAC, Refrigeration, Gas, Fire Safety"
                className="w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </div>
            <div className="sm:col-span-2 lg:col-span-3 flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="rounded-lg border border-line px-4 py-2 text-sm font-medium text-ink hover:bg-canvas transition-colors"
              >
                {lang === 'pl' ? 'Anuluj' : 'Cancel'}
              </button>
              <button
                type="submit"
                disabled={isPending}
                className="rounded-lg bg-accent px-5 py-2 text-sm font-medium text-white shadow-sm hover:bg-accent/90 transition-colors disabled:opacity-50"
              >
                {isPending ? (lang === 'pl' ? 'Zapisywanie...' : 'Saving...') : t.addContractor}
              </button>
            </div>
          </form>
        </section>
      )}

      {selectedContractorForToken && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl border border-line bg-card p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <h3 className="text-lg font-semibold text-ink">{t.generateUploadLink}</h3>
              <button
                onClick={() => {
                  setSelectedContractorForToken(null)
                  setGeneratedLink(null)
                  setTaskDescription('')
                }}
                className="text-muted hover:text-ink text-sm font-semibold"
              >
                ✕
              </button>
            </div>
            {generatedLink ? (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-muted mb-1">
                    {lang === 'pl' ? 'Wygenerowany link:' : 'Generated link:'}
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      readOnly
                      value={generatedLink}
                      className="w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink focus:outline-none select-all"
                    />
                    <button
                      type="button"
                      onClick={() => handleCopy(generatedLink, selectedContractorForToken)}
                      className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-accent/90 transition-colors whitespace-nowrap"
                    >
                      {copiedTokenId === selectedContractorForToken ? (lang === 'pl' ? 'Skopiowano!' : 'Copied!') : (lang === 'pl' ? 'Kopiuj link' : t.copyLink)}
                    </button>
                  </div>
                </div>
                <div className="flex justify-end pt-3 border-t border-line">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedContractorForToken(null)
                      setGeneratedLink(null)
                      setTaskDescription('')
                    }}
                    className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-accent/90 transition-colors"
                  >
                    {lang === 'pl' ? 'Zamknij' : 'Close'}
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-medium text-muted mb-1">
                      {lang === 'pl' ? 'Opis zlecenia (opcjonalnie)' : 'Task description (optional)'}
                    </label>
                    <input
                      type="text"
                      name="task_description"
                      value={taskDescription}
                      onChange={(e) => setTaskDescription(e.target.value)}
                      placeholder={lang === 'pl' ? 'np. Przegląd wentylacji Q4' : 'e.g. Q4 ventilation review'}
                      className="w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-muted mb-1">
                      {lang === 'pl' ? 'Lokalizacja' : 'Location'}
                    </label>
                    <select
                      value={selectedLocation}
                      onChange={(e) => setSelectedLocation(e.target.value)}
                      className="w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
                    >
                      <option value="">{lang === 'pl' ? 'Wybierz lokalizację...' : 'Select location...'}</option>
                      {locations.map((loc) => (
                        <option key={loc.id} value={loc.id}>
                          {loc.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {equipment.length > 0 && (
                    <div>
                      <label className="block text-xs font-medium text-muted mb-1">
                        {lang === 'pl' ? 'Sprzęt (opcjonalnie)' : 'Equipment (optional)'}
                      </label>
                      <select
                        value={selectedEquipment}
                        onChange={(e) => setSelectedEquipment(e.target.value)}
                        className="w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
                      >
                        <option value="">{lang === 'pl' ? 'Wybierz sprzęt...' : 'Select equipment...'}</option>
                        {equipment.map((eq) => (
                          <option key={eq.id} value={eq.id}>
                            {eq.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>
                <div className="flex justify-end gap-3 pt-3 border-t border-line">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedContractorForToken(null)
                      setGeneratedLink(null)
                      setTaskDescription('')
                    }}
                    className="rounded-lg border border-line px-4 py-2 text-sm font-medium text-ink hover:bg-canvas transition-colors"
                  >
                    {lang === 'pl' ? 'Anuluj' : 'Cancel'}
                  </button>
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleGenerateToken(selectedContractorForToken)}
                    className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-accent/90 transition-colors disabled:opacity-50"
                  >
                    {isPending ? (lang === 'pl' ? 'Generowanie...' : 'Generating...') : t.generateUploadLink}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      <div className="rounded-xl border border-line bg-card shadow-sm overflow-hidden">
        <div className="p-6 border-b border-line flex items-center justify-between">
          <h2 className="text-lg font-medium text-ink">{t.title}</h2>
          <span className="text-xs text-muted">
            {lang === 'pl' ? 'Łącznie:' : 'Total:'} {contractors.length}
          </span>
        </div>
        {contractors.length === 0 ? (
          <div className="p-12 text-center text-sm text-muted">
            {lang === 'pl' ? 'Brak podwykonawców. Kliknij „+ Dodaj podwykonawcę”, aby dodać pierwszego.' : 'No contractors. Click "+ Add Contractor" to add one.'}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-line bg-canvas/50 text-xs font-medium text-muted">
                  <th className="py-3 px-6">{t.companyName}</th>
                  <th className="py-3 px-6">{t.contactPerson}</th>
                  <th className="py-3 px-6">{t.email} / {t.phone}</th>
                  <th className="py-3 px-6">{t.specialization}</th>
                  <th className="py-3 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {contractors.map((c) => {
                  const link = generatedLinks[c.id]
                  const isCopied = copiedTokenId === c.id

                  return (
                    <tr key={c.id} className="hover:bg-canvas/35 transition-colors">
                      <td className="py-4 px-6 font-medium text-ink">{c.company_name}</td>
                      <td className="py-4 px-6 text-muted">{c.contact_person || '-'}</td>
                      <td className="py-4 px-6 text-xs text-muted">
                        <div>{c.email || '-'}</div>
                        <div>{c.phone || '-'}</div>
                      </td>
                      <td className="py-4 px-6">
                        {c.specialty ? (
                          <span className="inline-flex items-center rounded-md bg-accent/10 px-2.5 py-1 text-xs font-medium text-accent">
                            {c.specialty}
                          </span>
                        ) : (
                          '-'
                        )}
                      </td>
                      <td className="py-4 px-6 text-right space-x-2">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedContractorForToken(c.id)
                            setGeneratedLink(null)
                            setSelectedLocation('')
                            setSelectedEquipment('')
                            setTaskDescription('')
                          }}
                          className="inline-flex items-center gap-1 rounded-lg bg-card border border-line px-3 py-1.5 text-xs font-medium text-ink hover:bg-canvas transition-colors shadow-sm"
                        >
                          {t.generateUploadLink}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(c.id)}
                          className="inline-flex items-center gap-1 rounded-lg bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-700 dark:text-rose-300 hover:bg-rose-500/20 transition-colors"
                        >
                          {lang === 'pl' ? 'Usuń' : 'Delete'}
                        </button>
                        {link && (
                          <div className="mt-2 flex items-center justify-end gap-2 text-xs">
                            <span className="font-mono text-muted truncate max-w-xs">{link}</span>
                            <button
                              type="button"
                              onClick={() => handleCopy(link, c.id)}
                              className="rounded bg-accent px-2 py-1 text-white font-medium hover:bg-accent/90"
                            >
                              {isCopied ? (lang === 'pl' ? 'Skopiowano!' : 'Copied!') : t.copyLink}
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="rounded-xl border border-line bg-card shadow-sm overflow-hidden">
        <div className="p-6 border-b border-line flex items-center justify-between">
          <h2 className="text-lg font-medium text-ink">
            {lang === 'pl' ? 'Wygenerowane linki uploadu' : 'Generated Upload Links'}
          </h2>
          <span className="text-xs text-muted">
            {lang === 'pl' ? 'Łącznie:' : 'Total:'} {tokens.length}
          </span>
        </div>
        {tokens.length === 0 ? (
          <div className="p-12 text-center text-sm text-muted">
            {lang === 'pl' ? 'Brak wygenerowanych linków.' : 'No generated upload links.'}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-line bg-canvas/50 text-xs font-medium text-muted">
                  <th className="py-3 px-6">{lang === 'pl' ? 'Nazwa firmy' : 'Company Name'}</th>
                  <th className="py-3 px-6">{lang === 'pl' ? 'Lokalizacja' : 'Location'}</th>
                  <th className="py-3 px-6">{lang === 'pl' ? 'Opis zlecenia' : 'Task Description'}</th>
                  <th className="py-3 px-6">{lang === 'pl' ? 'Status' : 'Status'}</th>
                  <th className="py-3 px-6 text-right">{lang === 'pl' ? 'Akcje' : 'Actions'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {tokens.map((tokenObj) => {
                  const contractor = contractors.find((c) => c.id === tokenObj.contractor_id)
                  const location = locations.find((l) => l.id === tokenObj.location_id)
                  const statusLabel = getTokenStatus(tokenObj)
                  const active = isTokenActive(tokenObj)

                  return (
                    <tr key={tokenObj.id} className="hover:bg-canvas/35 transition-colors">
                      <td className="py-4 px-6 font-medium text-ink">
                        {contractor?.company_name || tokenObj.contractor_id || '-'}
                      </td>
                      <td className="py-4 px-6 text-muted">
                        {location?.name || '-'}
                      </td>
                      <td className="py-4 px-6 text-muted">
                        {tokenObj.task_description || '-'}
                      </td>
                      <td className="py-4 px-6">
                        <span
                          className={`inline-flex items-center rounded-md px-2.5 py-1 text-xs font-medium ${
                            statusLabel === 'Aktywny' || statusLabel === 'Active'
                              ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                              : statusLabel === 'Wykorzystany' || statusLabel === 'Used'
                              ? 'bg-blue-500/10 text-blue-700 dark:text-blue-300'
                              : 'bg-rose-500/10 text-rose-700 dark:text-rose-300'
                          }`}
                        >
                          {statusLabel}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-right">
                        {active && (
                          <button
                            type="button"
                            onClick={() => handleRevokeToken(tokenObj.id)}
                            disabled={isPending}
                            className="inline-flex items-center gap-1 rounded-lg bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-700 dark:text-rose-300 hover:bg-rose-500/20 transition-colors disabled:opacity-50"
                          >
                            {lang === 'pl' ? 'Unieważnij' : 'Revoke'}
                          </button>
                        )}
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
