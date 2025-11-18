import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { apiUrl, mediaUrl } from '../config'
import type { Project } from '../types/project'

interface HappyClient {
  id: number
  name: string
  designation: string
  description: string
  image?: string
}

function LandingPage() {
  const navigate = useNavigate()
  const [projects, setProjects] = useState<Project[]>([])
  const [clients, setClients] = useState<HappyClient[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  
  // Contact form state
  const [contactForm, setContactForm] = useState({
    full_name: '',
    email: '',
    mobile: '',
    city: '',
    message: ''
  })
  const [contactSubmitting, setContactSubmitting] = useState(false)
  const [contactSuccess, setContactSuccess] = useState(false)
  const [contactError, setContactError] = useState<string | null>(null)
  
  // Newsletter state
  const [newsletterEmail, setNewsletterEmail] = useState('')
  const [newsletterSubmitting, setNewsletterSubmitting] = useState(false)
  const [newsletterSuccess, setNewsletterSuccess] = useState(false)
  const [newsletterError, setNewsletterError] = useState<string | null>(null)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [projectsRes, clientsRes] = await Promise.all([
          fetch(apiUrl('/projects/')),
          fetch(apiUrl('/clients/'))
        ])
        
        if (!projectsRes.ok) throw new Error('Failed to fetch projects')
        if (!clientsRes.ok) throw new Error('Failed to fetch clients')
        
        const projectsData = await projectsRes.json()
        const clientsData = await clientsRes.json()
        
        setProjects(projectsData)
        setClients(clientsData)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to load data')
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])
  
  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setContactSubmitting(true)
    setContactError(null)
    setContactSuccess(false)
    
    try {
      const response = await fetch(apiUrl('/contact/'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(contactForm)
      })
      
      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to submit contact form')
      }
      
      setContactSuccess(true)
      setContactForm({ full_name: '', email: '', mobile: '', city: '', message: '' })
    } catch (err) {
      setContactError(err instanceof Error ? err.message : 'Failed to submit form')
    } finally {
      setContactSubmitting(false)
    }
  }
  
  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setNewsletterSubmitting(true)
    setNewsletterError(null)
    setNewsletterSuccess(false)
    
    try {
      const response = await fetch(apiUrl('/newsletter/'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: newsletterEmail })
      })
      
      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to subscribe')
      }
      
      setNewsletterSuccess(true)
      setNewsletterEmail('')
    } catch (err) {
      setNewsletterError(err instanceof Error ? err.message : 'Failed to subscribe')
    } finally {
      setNewsletterSubmitting(false)
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <header className="bg-white shadow">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
          <div>
            <p className="text-sm uppercase tracking-widest text-indigo-500">Flipr Studio</p>
            <h1 className="text-2xl font-semibold">Digital experiences crafted with care</h1>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/admin')}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 transition-colors"
            >
              Admin Panel
            </button>
            <span className="rounded-full bg-indigo-100 px-4 py-2 text-sm font-medium text-indigo-600">
              Build Version 0.1.0
            </span>
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-6 py-16" id="projects">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-indigo-600">01 — Our Projects</p>
            <h2 className="text-3xl font-bold">Showcase recent work</h2>
            <p className="text-slate-500">Explore our portfolio of digital experiences.</p>
          </div>
        </div>
        {loading && (
          <p className="rounded-lg border border-dashed border-slate-300 bg-white p-6 text-slate-500">Loading projects...</p>
        )}
        {error && (
          <p className="rounded-lg border border-red-200 bg-red-50 p-6 text-red-600">{error}</p>
        )}
        {!loading && !error && (
          <div className="grid gap-6 md:grid-cols-3">
            {projects.length === 0 && (
              <p className="rounded-xl border border-slate-200 bg-white p-6 text-slate-500">
                No projects have been published yet. Add one from the admin panel to populate this section.
              </p>
            )}
            {projects.map((project) => (
              <article key={project.id} className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="mb-4 h-40 overflow-hidden rounded-lg bg-slate-100">
                  {project.image ? (
                    <img
                      src={mediaUrl(project.image)}
                      alt={project.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-sm text-slate-400">
                      Image coming soon
                    </div>
                  )}
                </div>
                <h3 className="text-xl font-semibold text-slate-900">{project.name}</h3>
                <p className="mt-2 text-sm text-slate-500">{project.description}</p>
                <button className="mt-4 inline-flex items-center gap-2 text-indigo-600">
                  Read More
                  <span aria-hidden="true">→</span>
                </button>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="bg-indigo-600/5 py-16" id="clients">
        <div className="mx-auto max-w-6xl px-6">
          <p className="text-sm font-semibold uppercase tracking-wide text-indigo-600">02 — Happy Clients</p>
          <h2 className="text-3xl font-bold text-slate-900">Testimonials built from trust</h2>
          <p className="mt-2 max-w-2xl text-slate-600">
            Hear what our clients have to say about working with us.
          </p>
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {clients.length === 0 && !loading && (
              <p className="rounded-xl border border-slate-200 bg-white p-6 text-slate-500">
                No client testimonials yet. Add them from the admin panel.
              </p>
            )}
            {clients.map((client) => (
              <article key={client.id} className="rounded-2xl border border-indigo-100 bg-white/80 p-6 shadow-sm">
                <div className="mb-4 flex items-center gap-4">
                  {client.image ? (
                    <img
                      src={mediaUrl(client.image)}
                      alt={client.name}
                      className="h-16 w-16 rounded-full object-cover"
                    />
                  ) : (
                    <div className="h-16 w-16 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-semibold text-xl">
                      {client.name.charAt(0)}
                    </div>
                  )}
                  <div>
                    <h3 className="text-lg font-semibold text-slate-900">{client.name}</h3>
                    <p className="text-sm text-slate-500">{client.designation}</p>
                  </div>
                </div>
                <p className="text-slate-600">{client.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl grid gap-10 px-6 py-16 md:grid-cols-2" id="contact">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <p className="text-sm font-semibold uppercase tracking-wide text-indigo-600">03 — Contact Form</p>
          <h2 className="text-3xl font-bold text-slate-900">Let's start a conversation</h2>
          <p className="mt-2 text-slate-500">Get in touch with us and we'll respond as soon as possible.</p>
          
          {contactSuccess && (
            <div className="mt-4 rounded-lg bg-green-50 border border-green-200 p-3 text-sm text-green-600">
              Thank you! We'll get back to you soon.
            </div>
          )}
          {contactError && (
            <div className="mt-4 rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-600">
              {contactError}
            </div>
          )}
          
          <form onSubmit={handleContactSubmit} className="mt-8 space-y-4">
            <input
              className="w-full rounded-lg border border-slate-300 px-4 py-3"
              placeholder="Full Name"
              value={contactForm.full_name}
              onChange={(e) => setContactForm({ ...contactForm, full_name: e.target.value })}
              required
            />
            <input
              className="w-full rounded-lg border border-slate-300 px-4 py-3"
              type="email"
              placeholder="Email Address"
              value={contactForm.email}
              onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
              required
            />
            <input
              className="w-full rounded-lg border border-slate-300 px-4 py-3"
              type="tel"
              placeholder="Mobile Number"
              value={contactForm.mobile}
              onChange={(e) => setContactForm({ ...contactForm, mobile: e.target.value })}
              required
            />
            <input
              className="w-full rounded-lg border border-slate-300 px-4 py-3"
              placeholder="City"
              value={contactForm.city}
              onChange={(e) => setContactForm({ ...contactForm, city: e.target.value })}
              required
            />
            <textarea
              className="w-full rounded-lg border border-slate-300 px-4 py-3"
              placeholder="Message (optional)"
              rows={3}
              value={contactForm.message}
              onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
            />
            <button
              type="submit"
              disabled={contactSubmitting}
              className="w-full rounded-lg bg-indigo-600 px-4 py-3 font-semibold text-white hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {contactSubmitting ? 'Submitting...' : 'Submit'}
            </button>
          </form>
        </div>

        <div className="rounded-2xl border border-indigo-100 bg-indigo-50/60 p-8 shadow-sm" id="newsletter">
          <p className="text-sm font-semibold uppercase tracking-wide text-indigo-600">04 — Newsletter</p>
          <h2 className="text-3xl font-bold text-slate-900">Stay in the loop</h2>
          <p className="mt-2 text-slate-600">Subscribe to our newsletter for updates and insights.</p>
          
          {newsletterSuccess && (
            <div className="mt-4 rounded-lg bg-green-50 border border-green-200 p-3 text-sm text-green-600">
              Successfully subscribed! Check your inbox.
            </div>
          )}
          {newsletterError && (
            <div className="mt-4 rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-600">
              {newsletterError}
            </div>
          )}
          
          <form onSubmit={handleNewsletterSubmit} className="mt-8 space-y-4">
            <input
              className="w-full rounded-lg border border-white/40 bg-white/70 px-4 py-3"
              type="email"
              placeholder="Email Address"
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              required
            />
            <button
              type="submit"
              disabled={newsletterSubmitting}
              className="w-full rounded-lg bg-slate-900 px-4 py-3 font-semibold text-white hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {newsletterSubmitting ? 'Subscribing...' : 'Subscribe'}
            </button>
          </form>
        </div>
      </section>
    </main>
  )
}

export default LandingPage
