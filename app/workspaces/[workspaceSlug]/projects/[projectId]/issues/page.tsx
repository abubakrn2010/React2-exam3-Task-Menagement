'use client'

import { useEffect, useState } from 'react'
import axios from 'axios'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { getToken } from '@/lib/token'

const api = 'http://127.0.0.1:3000/api/v1'

type StateItem = {
  id: string
  name: string
  color: string
}

type LabelItem = {
  id: string
  name: string
  color: string
}

type Issue = {
  id: string
  sequence_id: number
  title: string
  description: string | null
  state_id: string
  priority: string
  parent_id: string | null
  estimate_points: number | null
  start_date: string | null
  due_date: string | null
  created_at: string
  assignees: any[]
  labels: any[]
}

export default function IssuesPage() {
  const params = useParams()
  const workspaceSlug = params.workspaceSlug as string
  const projectId = params.projectId as string

  const base = `${api}/workspaces/${workspaceSlug}/projects/${projectId}`
  const headers = { Authorization: `Bearer ${getToken()}` }

  const [issues, setIssues] = useState<Issue[]>([])
  const [states, setStates] = useState<StateItem[]>([])
  const [labels, setLabels] = useState<LabelItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [search, setSearch] = useState('')
  const [priority, setPriority] = useState('')
  const [stateId, setStateId] = useState('')
  const [labelId, setLabelId] = useState('')
  const [cursor, setCursor] = useState('')
  const [nextCursor, setNextCursor] = useState('')

  const [showForm, setShowForm] = useState(false)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [newStateId, setNewStateId] = useState('')
  const [newPriority, setNewPriority] = useState('medium')
  const [parentId, setParentId] = useState('')
  const [estimate, setEstimate] = useState('')
  const [startDate, setStartDate] = useState('')
  const [dueDate, setDueDate] = useState('')

  async function getOptions() {
    try {
      const [stateResponse, labelResponse] = await Promise.all([
        axios.get(`${base}/states/`, { headers }),
        axios.get(`${base}/labels/`, { headers })
      ])

      setStates(stateResponse.data)
      setLabels(labelResponse.data)
    } catch (error) {
      console.error(error)
    }
  }

  async function getIssues() {
    setLoading(true)
    setError('')

    try {
      const query = new URLSearchParams()

      if (search) query.set('search', search)
      if (priority) query.set('priority', priority)
      if (stateId) query.set('state', stateId)
      if (labelId) query.set('label', labelId)
      if (cursor) query.set('cursor', cursor)

      query.set('limit', '50')

      const { data } = await axios.get(
        `${base}/issues/?${query.toString()}`,
        { headers }
      )

      setIssues(data.data)
      setNextCursor(data.next_cursor || '')
    } catch (error) {
      console.error(error)
      setError('Could not load issues.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    getOptions()
  }, [workspaceSlug, projectId])

  useEffect(() => {
    getIssues()
  }, [workspaceSlug, projectId, search, priority, stateId, labelId, cursor])

  function clearForm() {
    setTitle('')
    setDescription('')
    setNewStateId(states.find(item => item.name.toLowerCase() === 'backlog')?.id || states[0]?.id || '')
    setNewPriority('medium')
    setParentId('')
    setEstimate('')
    setStartDate('')
    setDueDate('')
    setShowForm(false)
  }

  async function createIssue(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')

    const body = {
      title,
      description,
      state_id: newStateId || null,
      priority: newPriority,
      parent_id: parentId || null,
      estimate_points: estimate ? Number(estimate) : null,
      start_date: startDate || null,
      due_date: dueDate || null
    }

    try {
      await axios.post(`${base}/issues/`, body, { headers })
      clearForm()
      setCursor('')
      getIssues()
    } catch (error) {
      console.error(error)
      setError('Could not create issue. Check the required information.')
    }
  }

  async function deleteIssue(issueId: string) {
    if (!window.confirm('Delete this issue?')) return

    try {
      await axios.delete(`${base}/issues/${issueId}`, { headers })
      setIssues(issues.filter(issue => issue.id !== issueId))
    } catch (error) {
      console.error(error)
      setError('Could not delete issue.')
    }
  }

  function getStateName(id: string) {
    return states.find(item => item.id === id)?.name || 'Unknown state'
  }

  function getStateColor(id: string) {
    return states.find(item => item.id === id)?.color || '#71717a'
  }

  return (
    <main className="min-h-screen bg-[#09090b] p-6 text-white md:p-10">
      <div className="mx-auto max-w-6xl">
        <Link
          href={`/workspaces/${workspaceSlug}/projects/${projectId}`}
          className="text-sm text-zinc-400 hover:text-white"
        >
          ← Back to project
        </Link>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-semibold">Issues</h1>
            <p className="mt-2 text-sm text-zinc-400">
              Create, filter and manage project issues.
            </p>
          </div>

          <button
            onClick={() => {
              clearForm()
              setShowForm(true)
            }}
            className="rounded-lg bg-indigo-500 px-5 py-3 text-sm font-medium hover:bg-indigo-400"
          >
            + New issue
          </button>
        </div>

        {error && (
          <p className="mt-5 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
            {error}
          </p>
        )}

        {showForm && (
          <form
            onSubmit={createIssue}
            className="mt-7 rounded-xl border border-zinc-800 bg-[#111113] p-6"
          >
            <h2 className="mb-5 text-lg font-semibold">Create issue</h2>

            <label className="mb-2 block text-sm text-zinc-300">Title</label>
            <input
              required
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="Issue title"
              className="mb-4 w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-3 text-sm outline-none focus:border-indigo-500"
            />

            <label className="mb-2 block text-sm text-zinc-300">
              Description
            </label>
            <textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Describe the issue..."
              className="mb-4 min-h-24 w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-3 text-sm outline-none focus:border-indigo-500"
            />

            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm text-zinc-300">State</label>
                <select
                  value={newStateId}
                  onChange={e => setNewStateId(e.target.value)}
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-3 text-sm"
                >
                  <option value="">Use backend default</option>
                  {states.map(item => (
                    <option key={item.id} value={item.id}>{item.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm text-zinc-300">Priority</label>
                <select
                  value={newPriority}
                  onChange={e => setNewPriority(e.target.value)}
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-3 text-sm"
                >
                  <option value="urgent">Urgent</option>
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                  <option value="none">None</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm text-zinc-300">
                  Parent issue ID (optional)
                </label>
                <input
                  value={parentId}
                  onChange={e => setParentId(e.target.value)}
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-3 text-sm"
                  placeholder="Parent issue UUID"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-zinc-300">
                  Estimate points
                </label>
                <input
                  type="number"
                  min="0"
                  value={estimate}
                  onChange={e => setEstimate(e.target.value)}
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-3 text-sm"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-zinc-300">Start date</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={e => setStartDate(e.target.value)}
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-3 text-sm"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-zinc-300">Due date</label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={e => setDueDate(e.target.value)}
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-3 text-sm"
                />
              </div>
            </div>

            <div className="mt-5 flex gap-3">
              <button className="rounded-lg bg-indigo-500 px-5 py-2.5 text-sm font-medium hover:bg-indigo-400">
                Create issue
              </button>
              <button
                type="button"
                onClick={clearForm}
                className="rounded-lg border border-zinc-700 px-5 py-2.5 text-sm"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        <div className="mt-7 grid gap-3 md:grid-cols-4">
          <input
            value={search}
            onChange={e => {
              setSearch(e.target.value)
              setCursor('')
            }}
            placeholder="Search issues..."
            className="rounded-lg border border-zinc-800 bg-[#111113] px-3 py-3 text-sm outline-none focus:border-indigo-500 md:col-span-2"
          />

          <select
            value={priority}
            onChange={e => {
              setPriority(e.target.value)
              setCursor('')
            }}
            className="rounded-lg border border-zinc-800 bg-[#111113] px-3 py-3 text-sm"
          >
            <option value="">All priorities</option>
            <option value="urgent">Urgent</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
            <option value="none">None</option>
          </select>

          <select
            value={stateId}
            onChange={e => {
              setStateId(e.target.value)
              setCursor('')
            }}
            className="rounded-lg border border-zinc-800 bg-[#111113] px-3 py-3 text-sm"
          >
            <option value="">All states</option>
            {states.map(item => (
              <option key={item.id} value={item.id}>{item.name}</option>
            ))}
          </select>

          <select
            value={labelId}
            onChange={e => {
              setLabelId(e.target.value)
              setCursor('')
            }}
            className="rounded-lg border border-zinc-800 bg-[#111113] px-3 py-3 text-sm md:col-span-2"
          >
            <option value="">All labels</option>
            {labels.map(item => (
              <option key={item.id} value={item.id}>{item.name}</option>
            ))}
          </select>

          <button
            onClick={() => {
              setSearch('')
              setPriority('')
              setStateId('')
              setLabelId('')
              setCursor('')
            }}
            className="rounded-lg border border-zinc-700 px-4 py-3 text-sm text-zinc-300 hover:bg-zinc-800"
          >
            Clear filters
          </button>
        </div>

        <div className="mt-6 overflow-hidden rounded-xl border border-zinc-800">
          {loading ? (
            <p className="p-8 text-sm text-zinc-400">Loading issues...</p>
          ) : issues.length === 0 ? (
            <p className="p-8 text-center text-sm text-zinc-500">
              No issues found.
            </p>
          ) : (
            issues.map(issue => (
              <div
                key={issue.id}
                className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800 bg-[#111113] p-5 last:border-0"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-zinc-500">
                    {typeof issue.sequence_id === 'number'
                      ? `#${issue.sequence_id}`
                      : issue.sequence_id}
                  </p>
                  <Link
                    href={`/workspaces/${workspaceSlug}/projects/${projectId}/issues/${issue.id}`}
                    className="mt-1 block truncate font-medium hover:text-indigo-300"
                  >
                    {issue.title}
                  </Link>
                  <p className="mt-2 line-clamp-1 text-sm text-zinc-500">
                    {issue.description || 'No description'}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <span
                    className="rounded-full px-3 py-1 text-xs"
                    style={{
                      color: getStateColor(issue.state_id),
                      backgroundColor: `${getStateColor(issue.state_id)}20`
                    }}
                  >
                    {getStateName(issue.state_id)}
                  </span>

                  <span className="rounded-md bg-zinc-800 px-2 py-1 text-xs text-zinc-300">
                    {issue.priority}
                  </span>

                  <button
                    onClick={() => deleteIssue(issue.id)}
                    className="text-sm text-red-400 hover:text-red-300"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="mt-5 flex justify-end">
          {nextCursor && (
            <button
              onClick={() => setCursor(nextCursor)}
              disabled={loading}
              className="rounded-lg border border-zinc-700 px-5 py-2.5 text-sm hover:bg-zinc-800 disabled:opacity-50"
            >
              Next page →
            </button>
          )}
        </div>
      </div>
    </main>
  )
}