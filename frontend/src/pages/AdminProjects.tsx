import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { apiUrl, mediaUrl } from '../config'
import { useAuth } from '../contexts/AuthContext'
import type { Project } from '../types/project'

type FormState = {
  name: string
  description: string
  imageFile: File | null
}

const createDefaultFormState = (): FormState => ({
  name: '',
  description: '',
  imageFile: null,
})

function AdminProjects() {
  const [projects, setProjects] = useState<Project[]>([])
  const [formState, setFormState] = useState<FormState>(() => createDefaultFormState())
  const [editingProject, setEditingProject] = useState<Project | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  const loadProjects = async () => {
    try {
      setLoading(true)
      const response = await fetch(apiUrl('/projects/'))
      if (!response.ok) {
        throw new Error('Unable to fetch projects')
      }
      const data = await response.json()
      setProjects(data)
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadProjects()
  }, [])

  const handleChange = (field: keyof FormState, value: string | File | null) => {
    setFormState((prev) => ({
      ...prev,
      [field]: value,
    }))
  }

  const resetFormFields = () => {
    setFormState(createDefaultFormState())
    setEditingProject(null)
  }

  const handleEdit = (project: Project) => {
    setEditingProject(project)
    setFormState({
      name: project.name,
      description: project.description,
      imageFile: null,
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSubmitting(true)
    setSuccessMessage(null)

    try {
      const formData = new FormData()
      formData.append('name', formState.name)
      formData.append('description', formState.description)

      if (!editingProject && !formState.imageFile) {
        throw new Error('Please select an image for the project.')
      }

      if (formState.imageFile) {
        formData.append('image', formState.imageFile)
      }

      const url = editingProject ? apiUrl(`/projects/${editingProject.id}/`) : apiUrl('/projects/')
      const method = editingProject ? 'PATCH' : 'POST'

      const response = await fetch(url, {
        method,
        body: formData,
      })

      if (!response.ok) {
        const body = await response.json().catch(() => null)
        const detail = body?.detail || 'Failed to save project'
        throw new Error(detail)
      }

      setSuccessMessage(editingProject ? 'Project updated successfully.' : 'Project created successfully.')
      setError(null)
      resetFormFields()
      await loadProjects()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save project')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (projectId: number) => {
    const confirmDelete = window.confirm('Are you sure you want to delete this project?')
    if (!confirmDelete) return

    try {
      const response = await fetch(apiUrl(`/projects/${projectId}/`), {
        method: 'DELETE',
      })

      if (!response.ok) {
        throw new Error('Failed to delete project')
      }

      await loadProjects()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete project')
    }
  }

  const { user, logout } = useAuth()

  return (
    <main className="min-h-screen bg-slate-50">
      {/* Header with navigation */}
      <header className="bg-white border-b border-slate-200">
        <div className="mx-auto max-w-6xl px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Projects Management</h1>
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
            {editingProject ? 'Edit Project' : 'Add Project'}
          </p>
          <h1 className="text-3xl font-bold text-slate-900">
            {editingProject ? `Updating ${editingProject.name}` : 'Publish a new project'}
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Upload an image along with the project name and description. This will appear on the public landing page immediately.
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
              Project Name
              <input
                type="text"
                value={formState.name}
                onChange={(event) => handleChange('name', event.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-4 py-3"
                placeholder="Mobile Banking App"
                required
              />
            </label>
            <label className="block text-sm font-medium text-slate-700">
              Description
              <textarea
                value={formState.description}
                onChange={(event) => handleChange('description', event.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-4 py-3"
                rows={4}
                placeholder="Short summary of the project."
                required
              />
            </label>
            <label className="block text-sm font-medium text-slate-700">
              Project Image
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
                {submitting ? 'Saving...' : editingProject ? 'Update Project' : 'Create Project'}
              </button>
              {editingProject && (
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
              <p className="text-sm font-semibold uppercase tracking-wide text-indigo-600">Published Projects</p>
              <h2 className="text-2xl font-bold text-slate-900">Manage showcase</h2>
            </div>
            <button
              onClick={loadProjects}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700"
            >
              Refresh list
            </button>
          </div>

          {loading ? (
            <p className="mt-6 rounded-lg border border-dashed border-slate-300 bg-slate-50 p-4 text-sm text-slate-500">
              Loading projects...
            </p>
          ) : projects.length === 0 ? (
            <p className="mt-6 rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm text-slate-500">
              No projects have been created yet.
            </p>
          ) : (
            <div className="mt-6 space-y-4">
              {projects.map((project) => (
                <article
                  key={project.id}
                  className="flex flex-col gap-4 rounded-xl border border-slate-200 p-4 md:flex-row md:items-center"
                >
                  <div className="h-32 w-full overflow-hidden rounded-lg bg-slate-100 md:w-48">
                    {project.image ? (
                      <img src={mediaUrl(project.image)} alt={project.name} className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full items-center justify-center text-xs text-slate-400">No image</div>
                    )}
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-slate-900">{project.name}</h3>
                    <p className="mt-1 text-sm text-slate-600">{project.description}</p>
                    <p className="mt-2 text-xs text-slate-400">
                      Updated {new Date(project.updated_at).toLocaleString()}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEdit(project)}
                      className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(project.id)}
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

export default AdminProjects

