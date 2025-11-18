import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { apiUrl, mediaUrl } from '../config'
import { useAuth } from '../contexts/AuthContext'

interface HappyClient {
  id: number
  name: string
  designation: string
  description: string
  image?: string
  created_at: string
  updated_at: string
}

type FormState = {
  name: string
  designation: string
  description: string
  imageFile: File | null
}

const createDefaultFormState = (): FormState => ({
  name: '',
  designation: '',
  description: '',
  imageFile: null,
})

function AdminClients() {
  const [clients, setClients] = useState<HappyClient[]>([])
  const [formState, setFormState] = useState<FormState>(() => createDefaultFormState())
  const [editingClient, setEditingClient] = useState<HappyClient | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  const loadClients = async () => {
    try {
      setLoading(true)
      const response = await fetch(apiUrl('/clients/'), {
        credentials: 'include',
      })
      if (!response.ok) {
        throw new Error('Unable to fetch clients')
      }
      const data = await response.json()
      setClients(data)
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadClients()
  }, [])

  const handleChange = (field: keyof FormState, value: string | File | null) => {
    setFormState((prev) => ({
      ...prev,
      [field]: value,
    }))
  }

  const resetFormFields = () => {
    setFormState(createDefaultFormState())
    setEditingClient(null)
  }

  const handleEdit = (client: HappyClient) => {
    setEditingClient(client)
    setFormState({
      name: client.name,
      designation: client.designation,
      description: client.description,
      imageFile: null,
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSubmitting(true)
    setSuccessMessage(null)

    try {
      // Get CSRF token from cookie
      const getCsrfToken = () => {
        const name = 'csrftoken'
        const cookies = document.cookie.split(';')
        for (let cookie of cookies) {
          const [key, value] = cookie.trim().split('=')
          if (key === name) return value
        }
        return null
      }

      // Fetch CSRF token if not present
      let csrfToken = getCsrfToken()
      if (!csrfToken) {
        await fetch(apiUrl('/auth/csrf/'), {
          credentials: 'include',
        })
        csrfToken = getCsrfToken()
      }

      const formData = new FormData()
      formData.append('name', formState.name)
      formData.append('designation', formState.designation)
      formData.append('description', formState.description)

      if (formState.imageFile) {
        formData.append('image', formState.imageFile)
      }

      const url = editingClient ? apiUrl(`/clients/${editingClient.id}/`) : apiUrl('/clients/')
      const method = editingClient ? 'PATCH' : 'POST'

      const headers: HeadersInit = {}
      if (csrfToken) {
        headers['X-CSRFToken'] = csrfToken
      }

      const response = await fetch(url, {
        method,
        headers,
        body: formData,
        credentials: 'include',
      })

      if (!response.ok) {
        const body = await response.json().catch(() => null)
        const detail = body?.detail || 'Failed to save client'
        throw new Error(detail)
      }

      setSuccessMessage(editingClient ? 'Client updated successfully.' : 'Client added successfully.')
      setError(null)
      resetFormFields()
      await loadClients()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save client')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (clientId: number) => {
    const confirmDelete = window.confirm('Are you sure you want to delete this client testimonial?')
    if (!confirmDelete) return

    try {
      // Get CSRF token from cookie
      const getCsrfToken = () => {
        const name = 'csrftoken'
        const cookies = document.cookie.split(';')
        for (let cookie of cookies) {
          const [key, value] = cookie.trim().split('=')
          if (key === name) return value
        }
        return null
      }

      const csrfToken = getCsrfToken()
      const headers: HeadersInit = {}
      if (csrfToken) {
        headers['X-CSRFToken'] = csrfToken
      }

      const response = await fetch(apiUrl(`/clients/${clientId}/`), {
        method: 'DELETE',
        headers,
        credentials: 'include',
      })

      if (!response.ok) {
        throw new Error('Failed to delete client')
      }

      await loadClients()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete client')
    }
  }

  const { user, logout } = useAuth()

  return (
    <main className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200">
        <div className="mx-auto max-w-6xl px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Clients Management</h1>
              {user && (
                <p className="text-sm text-slate-500">Welcome, {user.username}</p>
              )}
            </div>
            <div className="flex items-center gap-4">
              <Link
                to="/admin/dashboard"
                className="text-sm font-medium text-slate-600 hover:text-slate-900"
              >
                ← Back to Dashboard
              </Link>
              <Link
                to="/home"
                className="text-sm font-medium text-slate-600 hover:text-slate-900"
              >
                View Site
              </Link>
              <button
                onClick={logout}
                className="rounded-lg bg-slate-100 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-200 transition-colors"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-4 py-10">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-semibold uppercase tracking-wide text-indigo-600">
            {editingClient ? 'Edit Client' : 'Add Client'}
          </p>
          <h1 className="text-3xl font-bold text-slate-900">
            {editingClient ? `Updating ${editingClient.name}` : 'Add a new testimonial'}
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Add client testimonials with their name, designation, and feedback.
          </p>

          {error && (
            <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
              {error}
            </div>
          )}

          {successMessage && (
            <div className="mt-4 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">
              {successMessage}
            </div>
          )}

          <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
            <label className="block text-sm font-medium text-slate-700">
              Client Name
              <input
                type="text"
                value={formState.name}
                onChange={(event) => handleChange('name', event.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-4 py-3"
                placeholder="John Doe"
                required
              />
            </label>
            <label className="block text-sm font-medium text-slate-700">
              Designation
              <input
                type="text"
                value={formState.designation}
                onChange={(event) => handleChange('designation', event.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-4 py-3"
                placeholder="CEO, Company Name"
                required
              />
            </label>
            <label className="block text-sm font-medium text-slate-700">
              Testimonial
              <textarea
                value={formState.description}
                onChange={(event) => handleChange('description', event.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-4 py-3"
                rows={4}
                placeholder="What the client said about working with you..."
                required
              />
            </label>
            <label className="block text-sm font-medium text-slate-700">
              Client Photo (optional)
              <input
                type="file"
                accept="image/*"
                onChange={(event) => handleChange('imageFile', event.target.files?.[0] ?? null)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-4 py-3"
              />
            </label>
            <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                className="rounded-lg bg-indigo-600 px-4 py-3 font-semibold text-white disabled:opacity-60"
                disabled={submitting}
              >
                {submitting ? 'Saving...' : editingClient ? 'Update Client' : 'Add Client'}
              </button>
              {editingClient && (
                <button
                  type="button"
                  onClick={() => {
                    resetFormFields()
                    setSuccessMessage(null)
                    setError(null)
                  }}
                  className="rounded-lg border border-slate-300 px-4 py-3 font-semibold text-slate-700"
                >
                  Cancel edit
                </button>
              )}
            </div>
          </form>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wide text-indigo-600">Client Testimonials</p>
              <h2 className="text-2xl font-bold text-slate-900">Manage testimonials</h2>
            </div>
            <button
              onClick={loadClients}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700"
            >
              Refresh list
            </button>
          </div>

          {loading ? (
            <p className="mt-6 rounded-lg border border-dashed border-slate-300 bg-slate-50 p-4 text-sm text-slate-500">
              Loading clients...
            </p>
          ) : clients.length === 0 ? (
            <p className="mt-6 rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm text-slate-500">
              No client testimonials have been added yet.
            </p>
          ) : (
            <div className="mt-6 space-y-4">
              {clients.map((client) => (
                <article
                  key={client.id}
                  className="flex flex-col gap-4 rounded-xl border border-slate-200 p-4 md:flex-row md:items-center"
                >
                  <div className="h-20 w-20 overflow-hidden rounded-full bg-slate-100 flex-shrink-0">
                    {client.image ? (
                      <img src={mediaUrl(client.image)} alt={client.name} className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full items-center justify-center text-2xl font-semibold text-indigo-600">
                        {client.name.charAt(0)}
                      </div>
                    )}
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-slate-900">{client.name}</h3>
                    <p className="text-sm text-slate-500">{client.designation}</p>
                    <p className="mt-2 text-sm text-slate-600">{client.description}</p>
                    <p className="mt-2 text-xs text-slate-400">
                      Added {new Date(client.created_at).toLocaleString()}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEdit(client)}
                      className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(client.id)}
                      className="rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-red-700"
                    >
                      Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  )
}

export default AdminClients
