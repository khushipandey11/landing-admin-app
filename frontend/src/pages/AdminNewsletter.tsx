import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { apiUrl } from '../config'
import { useAuth } from '../contexts/AuthContext'

interface Subscriber {
  id: number
  email: string
  subscribed_at: string
  is_active: boolean
}

function AdminNewsletter() {
  const [subscribers, setSubscribers] = useState<Subscriber[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [filter, setFilter] = useState<'all' | 'active' | 'inactive'>('all')

  const loadSubscribers = async () => {
    try {
      setLoading(true)
      const response = await fetch(apiUrl('/newsletter/'), {
        credentials: 'include',
      })
      if (!response.ok) {
        throw new Error('Unable to fetch subscribers')
      }
      const data = await response.json()
      setSubscribers(data)
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadSubscribers()
  }, [])

  const toggleActiveStatus = async (subscriberId: number, currentStatus: boolean) => {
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

      const response = await fetch(apiUrl(`/newsletter/${subscriberId}/`), {
        method: 'PATCH',
        headers,
        credentials: 'include',
        body: JSON.stringify({ is_active: !currentStatus }),
      })

      if (!response.ok) {
        throw new Error('Failed to update status')
      }

      await loadSubscribers()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update status')
    }
  }

  const handleDelete = async (subscriberId: number) => {
    const confirmDelete = window.confirm('Are you sure you want to delete this subscriber?')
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

      const response = await fetch(apiUrl(`/newsletter/${subscriberId}/`), {
        method: 'DELETE',
        headers,
        credentials: 'include',
      })

      if (!response.ok) {
        throw new Error('Failed to delete subscriber')
      }

      await loadSubscribers()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete subscriber')
    }
  }

  const exportToCSV = () => {
    const csvContent = [
      ['Email', 'Subscribed At', 'Status'],
      ...filteredSubscribers.map((sub) => [
        sub.email,
        new Date(sub.subscribed_at).toLocaleString(),
        sub.is_active ? 'Active' : 'Inactive',
      ]),
    ]
      .map((row) => row.join(','))
      .join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `newsletter-subscribers-${new Date().toISOString().split('T')[0]}.csv`
    a.click()
    window.URL.revokeObjectURL(url)
  }

  const filteredSubscribers = subscribers.filter((sub) => {
    if (filter === 'active') return sub.is_active
    if (filter === 'inactive') return !sub.is_active
    return true
  })

  const activeCount = subscribers.filter((s) => s.is_active).length

  const { user, logout } = useAuth()

  return (
    <main className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200">
        <div className="mx-auto max-w-6xl px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Newsletter Subscribers</h1>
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
              <p className="text-sm font-semibold uppercase tracking-wide text-indigo-600">Newsletter Management</p>
              <h2 className="text-2xl font-bold text-slate-900">
                Subscriber list
                <span className="ml-3 inline-flex items-center rounded-full bg-indigo-100 px-3 py-1 text-sm font-medium text-indigo-700">
                  {activeCount} active
                </span>
              </h2>
            </div>
            <div className="flex gap-2">
              <button
                onClick={exportToCSV}
                disabled={filteredSubscribers.length === 0}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Export CSV
              </button>
              <button
                onClick={loadSubscribers}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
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
              All ({subscribers.length})
            </button>
            <button
              onClick={() => setFilter('active')}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                filter === 'active'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Active ({activeCount})
            </button>
            <button
              onClick={() => setFilter('inactive')}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                filter === 'inactive'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Inactive ({subscribers.length - activeCount})
            </button>
          </div>

          {loading ? (
            <p className="mt-6 rounded-lg border border-dashed border-slate-300 bg-slate-50 p-4 text-sm text-slate-500">
              Loading subscribers...
            </p>
          ) : filteredSubscribers.length === 0 ? (
            <p className="mt-6 rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm text-slate-500">
              {filter === 'all' ? 'No subscribers yet.' : `No ${filter} subscribers.`}
            </p>
          ) : (
            <div className="mt-6 overflow-hidden rounded-lg border border-slate-200">
              <table className="w-full">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-slate-700">Email</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-slate-700">Subscribed</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-slate-700">Status</th>
                    <th className="px-4 py-3 text-right text-sm font-semibold text-slate-700">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {filteredSubscribers.map((subscriber) => (
                    <tr key={subscriber.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 text-sm text-slate-900">{subscriber.email}</td>
                      <td className="px-4 py-3 text-sm text-slate-600">
                        {new Date(subscriber.subscribed_at).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ${
                            subscriber.is_active
                              ? 'bg-green-100 text-green-700'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {subscriber.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => toggleActiveStatus(subscriber.id, subscriber.is_active)}
                            className="rounded-lg border border-slate-300 px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                          >
                            {subscriber.is_active ? 'Deactivate' : 'Activate'}
                          </button>
                          <button
                            onClick={() => handleDelete(subscriber.id)}
                            className="rounded-lg bg-red-50 px-3 py-1 text-xs font-semibold text-red-700 hover:bg-red-100"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  )
}

export default AdminNewsletter
