import { Link } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

const sections = [
  { title: 'Projects', description: 'Add / edit / delete showcased work.', link: '/admin/dashboard/projects', ready: true },
  { title: 'Clients', description: 'Manage happy client testimonials.', link: '/admin/dashboard/clients', ready: true },
  { title: 'Contact Messages', description: 'Review submissions from the landing page form.', link: '/admin/dashboard/contacts', ready: true },
  { title: 'Newsletter', description: 'Track and export subscriber emails.', link: '/admin/dashboard/newsletter', ready: true },
]

function AdminDashboard() {
  const { user, logout } = useAuth()

  return (
    <main className="min-h-screen bg-slate-50">
      {/* Header with navigation */}
      <header className="bg-white border-b border-slate-200">
        <div className="mx-auto max-w-6xl px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Admin Dashboard</h1>
              {user && (
                <p className="text-sm text-slate-500">Welcome, {user.username}</p>
              )}
            </div>
            <div className="flex items-center gap-4">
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

      <div className="mx-auto max-w-6xl px-4 py-10">
        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-wide text-indigo-600">Control Center</p>
          <h2 className="mt-2 text-2xl font-bold text-slate-900">Manage Your Content</h2>
          <p className="mt-2 text-slate-500">
            Select a section below to manage different aspects of your site.
          </p>
        </div>

        <section className="grid gap-6 md:grid-cols-2">
          {sections.map((section) => (
            <article key={section.title} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm hover:shadow-md transition-shadow">
              <h2 className="text-xl font-semibold text-slate-900">{section.title}</h2>
              <p className="mt-2 text-sm text-slate-600">{section.description}</p>
              {section.ready ? (
                <Link
                  to={section.link}
                  className="mt-4 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 transition-colors"
                >
                  Manage {section.title}
                  <span aria-hidden="true">→</span>
                </Link>
              ) : (
                <span className="mt-4 inline-flex items-center gap-2 rounded-lg bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-400">
                  Coming soon
                </span>
              )}
            </article>
          ))}
        </section>
      </div>
    </main>
  )
}

export default AdminDashboard

