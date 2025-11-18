import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { apiUrl } from '../config'
import { useAuth } from '../contexts/AuthContext'

interface ContactMessage {
  id: number
  full_name: string
  email: string
  mobile: string
  city: string
  message: string
  submitted_at: string
  is_read: boolean
}

function AdminContacts() {
  const [contacts, setContacts] = useState<ContactMessage[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [filter, setFilter] = useState<'all' | 'read' | 'unread'>('all')

  const loadContacts = async () => {
    try {
      setLoading(true)
      const response = await fetch(apiUrl('/contact/'), {
        credentials: 'include',
      })
      if (!response.ok) {
        throw new Error('Unable to fetch contact messages')
      }
      const data = await response.json()
      setContacts(data)
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadContacts()
  }, [])

  const toggleReadStatus = async (contactId: number, currentStatus: boolean) => {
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
      const headers: HeadersInit = {
        'Content-Type': 'application/json',
      }
      if (csrfToken) {
        headers['X-CSRFToken'] = csrfToken
      }

      const response = await fetch(apiUrl(`/contact/${contactId}/`), {
        method: 'PATCH',
        headers,
        credentials: 'include',
        body: JSON.stringify({ is_read: !currentStatus }),
      })

      if (!response.ok) {
        throw new Error('Failed to update status')
      }

      await loadContacts()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update status')
    }
  }

  const handleDelete = async (contactId: number) => {
    const confirmDelete = window.confirm('Are you sure you want to delete this contact message?')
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

      const response = await fetch(apiUrl(`/contact/${contactId}/`), {
        method: 'DELETE',
        headers,
        credentials: 'include',
      })

      if (!response.ok) {
        throw new Error('Failed to delete contact message')
      }

      await loadContacts()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete contact message')
    }
  }

  const filteredContacts = contacts.filter((contact) => {
    if (filter === 'read') return contact.is_read
    if (filter === 'unread') return !contact.is_read
    return true
  })

  const unreadCount = contacts.filter((c) => !c.is_read).length

  const { user, logout } = useAuth()

  return (
    <main className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200">
        <div className="mx-auto max-w-6xl px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Contact Messages</h1>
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

      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wide text-indigo-600">Contact Form Submissions</p>
              <h2 className="text-2xl font-bold text-slate-900">
                Manage inquiries
                {unreadCount > 0 && (
                  <span className="ml-3 inline-flex items-center rounded-full bg-red-100 px-3 py-1 text-sm font-medium text-red-700">
                    {unreadCount} unread
                  </span>
                )}
              </h2>
            </div>
            <div className="flex gap-2">
              <button
                onClick={loadContacts}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700"
              >
                Refresh
              </button>
            </div>
          </div>

          {error && (
            <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
              {error}
            </div>
          )}

          <div className="mt-6 flex gap-2">
            <button
              onClick={() => setFilter('all')}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                filter === 'all'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              All ({contacts.length})
            </button>
            <button
              onClick={() => setFilter('unread')}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                filter === 'unread'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Unread ({unreadCount})
            </button>
            <button
              onClick={() => setFilter('read')}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                filter === 'read'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Read ({contacts.length - unreadCount})
            </button>
          </div>

          {loading ? (
            <p className="mt-6 rounded-lg border border-dashed border-slate-300 bg-slate-50 p-4 text-sm text-slate-500">
              Loading contact messages...
            </p>
          ) : filteredContacts.length === 0 ? (
            <p className="mt-6 rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm text-slate-500">
              {filter === 'all' ? 'No contact messages yet.' : `No ${filter} messages.`}
            </p>
          ) : (
            <div className="mt-6 space-y-4">
              {filteredContacts.map((contact) => (
                <article
                  key={contact.id}
                  className={`rounded-xl border p-4 ${
                    contact.is_read
                      ? 'border-slate-200 bg-white'
                      : 'border-indigo-200 bg-indigo-50/30'
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3">
                        <h3 className="text-lg font-semibold text-slate-900">{contact.full_name}</h3>
                        {!contact.is_read && (
                          <span className="inline-flex items-center rounded-full bg-indigo-100 px-2 py-1 text-xs font-medium text-indigo-700">
                            New
                          </span>
                        )}
                      </div>
                      <div className="mt-2 grid gap-2 text-sm text-slate-600 md:grid-cols-3">
                        <div>
                          <span className="font-medium">Email:</span> {contact.email}
                        </div>
                        <div>
                          <span className="font-medium">Mobile:</span> {contact.mobile}
                        </div>
                        <div>
                          <span className="font-medium">City:</span> {contact.city}
                        </div>
                      </div>
                      {contact.message && (
                        <div className="mt-3 rounded-lg bg-slate-50 p-3">
                          <p className="text-sm font-medium text-slate-700">Message:</p>
                          <p className="mt-1 text-sm text-slate-600">{contact.message}</p>
                        </div>
                      )}
                      <p className="mt-3 text-xs text-slate-400">
                        Submitted {new Date(contact.submitted_at).toLocaleString()}
                      </p>
                    </div>
                    <div className="flex flex-col gap-2">
                      <button
                        onClick={() => toggleReadStatus(contact.id, contact.is_read)}
                        className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        {contact.is_read ? 'Mark Unread' : 'Mark Read'}
                      </button>
                      <button
                        onClick={() => handleDelete(contact.id)}
                        className="rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-100"
                      >
                        Delete
                      </button>
                    </div>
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

export default AdminContacts
