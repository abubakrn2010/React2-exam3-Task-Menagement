'use client'

import { useEffect, useState } from 'react'
import axios from 'axios'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { getToken } from '@/lib/token'

const api = 'http://127.0.0.1:3000/api/v1'

type Project = {
  id: string
  name: string
  identifier: string
  description: string | null
  lead_id: string | null
  is_archived: boolean
}

type ProjectMember = {
  project_id: string
  user_id: string
  role: string
  created_at: string
  user: {
    id: string
    email: string
    display_name: string
    avatar_url: string | null
  }
}

export default function ProjectDetailsPage() {
  const params = useParams()
  const workspaceSlug = params.workspaceSlug as string
  const projectId = params.projectId as string

  const [project, setProject] = useState<Project | null>(null)
  const [members, setMembers] = useState<ProjectMember[]>([])
  const [userId, setUserId] = useState('')
  const [role, setRole] = useState('member')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const projectUrl = `${api}/workspaces/${workspaceSlug}/projects/${projectId}`

  async function getData() {
    const headers = { Authorization: `Bearer ${getToken()}` }

    try {
      const [projectResponse, membersResponse] = await Promise.all([
        axios.get(projectUrl, { headers }),
        axios.get(`${projectUrl}/members`, { headers })
      ])

      setProject(projectResponse.data)
      setMembers(membersResponse.data)
    } catch (error) {
      console.error(error)
      setError('Could not load project information.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    getData()
  }, [workspaceSlug, projectId])

  async function addMember(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')

    try {
      await axios.post(
        `${projectUrl}/members`,
        { user_id: userId, role },
        { headers: { Authorization: `Bearer ${getToken()}` } }
      )

      setUserId('')
      getData()
    } catch (error) {
      console.error(error)
      setError('Could not add member. The user must belong to this workspace.')
    }
  }

  async function removeMember(memberId: string) {
    if (!window.confirm('Remove this member from the project?')) return

    try {
      await axios.delete(`${projectUrl}/members/${memberId}`, {
        headers: { Authorization: `Bearer ${getToken()}` }
      })

      setMembers(members.filter(member => member.user_id !== memberId))
    } catch (error) {
      console.error(error)
      setError('Could not remove project member.')
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-[#09090b] p-8 text-zinc-400">
        Loading project...
      </main>
    )
  }

  if (!project) {
    return (
      <main className="min-h-screen bg-[#09090b] p-8 text-white">
        {error || 'Project not found.'}
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-[#09090b] p-6 text-white md:p-10">
      <div className="mx-auto max-w-6xl">
        <Link
          href={`/workspaces/${workspaceSlug}/projects`}
          className="text-sm text-zinc-400 hover:text-white"
        >
          ← Projects
        </Link>

        <div className="mt-8 rounded-xl border border-zinc-800 bg-[#111113] p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <span className="rounded-md bg-indigo-500/10 px-2 py-1 text-xs font-semibold text-indigo-300">
                {project.identifier}
              </span>
              <h1 className="mt-4 text-3xl font-semibold">{project.name}</h1>
              <p className="mt-2 text-sm text-zinc-400">
                {project.description || 'No description'}
              </p>
            </div>

            <span className={`rounded-lg px-3 py-2 text-sm ${
              project.is_archived
                ? 'bg-zinc-800 text-zinc-400'
                : 'bg-emerald-500/10 text-emerald-300'
            }`}>
              {project.is_archived ? 'Archived' : 'Active'}
            </span>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href={`/workspaces/${workspaceSlug}/projects/${projectId}/issues`}
              className="rounded-lg bg-indigo-500 px-4 py-2.5 text-sm font-medium hover:bg-indigo-400"
            >
              View issues
            </Link>
            <Link
              href={`/workspaces/${workspaceSlug}/projects/${projectId}/settings`}
              className="rounded-lg border border-zinc-700 px-4 py-2.5 text-sm hover:bg-zinc-800"
            >
              States & Labels
            </Link>
          </div>
        </div>

        {error && (
          <p className="mt-5 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
            {error}
          </p>
        )}

        <section className="mt-8">
          <h2 className="text-xl font-semibold">Project members</h2>
          <p className="mt-1 text-sm text-zinc-500">
            Members must already belong to this workspace.
          </p>

          <form
            onSubmit={addMember}
            className="mt-5 flex flex-wrap gap-3 rounded-xl border border-zinc-800 bg-[#111113] p-5"
          >
            <input
              required
              value={userId}
              onChange={e => setUserId(e.target.value)}
              placeholder="User UUID"
              className="min-w-60 flex-1 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-3 text-sm outline-none focus:border-indigo-500"
            />

            <select
              value={role}
              onChange={e => setRole(e.target.value)}
              className="rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-3 text-sm outline-none"
            >
              <option value="member">Member</option>
              <option value="admin">Admin</option>
            </select>

            <button
              type="submit"
              className="rounded-lg bg-indigo-500 px-5 py-3 text-sm font-medium hover:bg-indigo-400"
            >
              Add member
            </button>
          </form>

          <div className="mt-4 overflow-hidden rounded-xl border border-zinc-800">
            {members.length === 0 ? (
              <p className="p-6 text-sm text-zinc-500">No project members.</p>
            ) : (
              members.map(member => (
                <div
                  key={member.user_id}
                  className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800 bg-[#111113] p-4 last:border-0"
                >
                  <div>
                    <p className="font-medium">
                      {member.user?.display_name || 'Unknown user'}
                    </p>
                    <p className="mt-1 text-sm text-zinc-500">
                      {member.user?.email}
                    </p>
                  </div>

                  <div className="flex items-center gap-4">
                    <span className="rounded-md bg-zinc-800 px-2 py-1 text-xs text-zinc-300">
                      {member.role}
                    </span>
                    <button
                      onClick={() => removeMember(member.user_id)}
                      className="text-sm text-red-400 hover:text-red-300"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </main>
  )
}