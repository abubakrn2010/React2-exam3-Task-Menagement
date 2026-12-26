'use client'

import { useEffect, useState } from 'react'
import axios from 'axios'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { getToken } from '@/lib/token'

const api = 'http://127.0.0.1:3000/api/v1'

type Project = {
  id: string
  workspace_id: string
  name: string
  identifier: string
  description: string | null
  lead_id: string | null
  is_archived: boolean
  created_at: string
  updated_at: string
}

export default function ProjectsPage() {
  const params = useParams()
  const workspaceSlug = params.workspaceSlug as string

  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState('')
  const [name, setName] = useState('')
  const [identifier, setIdentifier] = useState('')
  const [description, setDescription] = useState('')
  const [leadId, setLeadId] = useState('')
  const [error, setError] = useState('')

  async function getProjects() {
    try {
      const token = getToken()
      const { data } = await axios.get(
        `${api}/workspaces/${workspaceSlug}/projects/`,
        { headers: { Authorization: `Bearer ${token}` } }
      )
      setProjects(data)
    } catch (error) {
      console.error(error)
      setError('Could not load projects.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    getProjects()
  }, [workspaceSlug])

  function clearForm() {
    setName('')
    setIdentifier('')
    setDescription('')
    setLeadId('')
    setEditingId('')
    setError('')
    setShowForm(false)
  }

  function openEdit(project: Project) {
    setEditingId(project.id)
    setName(project.name)
    setIdentifier(project.identifier)
    setDescription(project.description || '')
    setLeadId(project.lead_id || '')
    setShowForm(true)
  }

  async function saveProject(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')

    const token = getToken()
    const headers = { Authorization: `Bearer ${token}` }

    const body = {
      name,
      identifier,
      description,
      lead_id: leadId || null
    }

    try {
      if (editingId) {
        await axios.patch(
          `${api}/workspaces/${workspaceSlug}/projects/${editingId}`,
          {
            name,
            description,
            lead_id: leadId || null
          },
          { headers }
        )
      } else {
        await axios.post(
          `${api}/workspaces/${workspaceSlug}/projects/`,
          body,
          { headers }
        )
      }

      clearForm()
      getProjects()
    } catch (error) {
      console.error(error)
      setError('Could not save project. Check the information and your permissions.')
    }
  }

  async function deleteProject(projectId: string) {
    if (!window.confirm('Are you sure you want to delete this project?')) return

    try {
      await axios.delete(
        `${api}/workspaces/${workspaceSlug}/projects/${projectId}`,
        { headers: { Authorization: `Bearer ${getToken()}` } }
      )
      setProjects(projects.filter(project => project.id !== projectId))
    } catch (error) {
      console.error(error)
      setError('Could not delete project.')
    }
  }

  return (
    <main className="min-h-screen bg-[#09090b] p-6 text-white md:p-10">
      <div className="mx-auto max-w-6xl">
        <Link
          href="/dashboard"
          className="text-sm text-zinc-400 hover:text-white"
        >
          ← Back to dashboard
        </Link>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm text-zinc-500">Workspace / {workspaceSlug}</p>
            <h1 className="mt-2 text-3xl font-semibold">Projects</h1>
            <p className="mt-2 text-sm text-zinc-400">
              Manage the projects in this workspace.
            </p>
          </div>

          <button
            onClick={() => {
              clearForm()
              setShowForm(true)
            }}
            className="rounded-lg bg-indigo-500 px-5 py-3 text-sm font-medium hover:bg-indigo-400"
          >
            + New project
          </button>
        </div>

        {error && (
          <p className="mt-5 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
            {error}
          </p>
        )}

        {showForm && (
          <form
            onSubmit={saveProject}
            className="mt-8 max-w-xl rounded-xl border border-zinc-800 bg-[#111113] p-6"
          >
            <h2 className="mb-5 text-lg font-semibold">
              {editingId ? 'Edit project' : 'Create project'}
            </h2>

            <label className="mb-2 block text-sm text-zinc-300">Name</label>
            <input
              required
              value={name}
              onChange={e => setName(e.target.value)}
              className="mb-4 w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-3 outline-none focus:border-indigo-500"
              placeholder="Website redesign"
            />

            {!editingId && (
              <>
                <label className="mb-2 block text-sm text-zinc-300">
                  Identifier
                </label>
                <input
                  required
                  value={identifier}
                  onChange={e => setIdentifier(e.target.value.toUpperCase())}
                  className="mb-4 w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-3 outline-none focus:border-indigo-500"
                  placeholder="WEB"
                />
              </>
            )}

            <label className="mb-2 block text-sm text-zinc-300">
              Description
            </label>
            <textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              className="mb-4 min-h-24 w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-3 outline-none focus:border-indigo-500"
              placeholder="What is this project about?"
            />

            <label className="mb-2 block text-sm text-zinc-300">
              Lead ID
            </label>
            <input
              value={leadId}
              onChange={e => setLeadId(e.target.value)}
              className="mb-5 w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-3 outline-none focus:border-indigo-500"
              placeholder="User UUID (optional)"
            />

            <div className="flex gap-3">
              <button
                type="submit"
                className="rounded-lg bg-indigo-500 px-5 py-2.5 text-sm font-medium hover:bg-indigo-400"
              >
                {editingId ? 'Save changes' : 'Create project'}
              </button>
              <button
                type="button"
                onClick={clearForm}
                className="rounded-lg border border-zinc-700 px-5 py-2.5 text-sm text-zinc-300 hover:bg-zinc-800"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {loading ? (
          <p className="mt-10 text-zinc-400">Loading projects...</p>
        ) : projects.length === 0 ? (
          <div className="mt-8 rounded-xl border border-dashed border-zinc-700 p-12 text-center">
            <h2 className="font-medium">No projects yet</h2>
            <p className="mt-2 text-sm text-zinc-500">
              Create your first project in this workspace.
            </p>
          </div>
        ) : (
          <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {projects.map(project => (
              <div
                key={project.id}
                className="rounded-xl border border-zinc-800 bg-[#111113] p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="rounded-md bg-indigo-500/10 px-2 py-1 text-xs font-semibold text-indigo-300">
                      {project.identifier}
                    </span>
                    <h2 className="mt-4 text-lg font-semibold">
                      {project.name}
                    </h2>
                  </div>
                  <span className="text-xs text-zinc-500">
                    {project.is_archived ? 'Archived' : 'Active'}
                  </span>
                </div>

                <p className="mt-3 min-h-10 text-sm text-zinc-400">
                  {project.description || 'No description'}
                </p>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-zinc-800 pt-4">
                  <Link
                    href={`/workspaces/${workspaceSlug}/projects/${project.id}`}
                    className="text-sm font-medium text-indigo-300 hover:text-indigo-200"
                  >
                    Open project →
                  </Link>

                  <div className="flex gap-3">
                    <button
                      onClick={() => openEdit(project)}
                      className="text-sm text-zinc-400 hover:text-white"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => deleteProject(project.id)}
                      className="text-sm text-red-400 hover:text-red-300"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  )
}