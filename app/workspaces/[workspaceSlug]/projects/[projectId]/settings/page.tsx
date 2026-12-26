'use client'

import { useEffect, useState } from 'react'
import axios from 'axios'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { getToken } from '@/lib/token'

const api = 'http://127.0.0.1:3000/api/v1'

type StateItem = {
  id: string
  project_id: string
  name: string
  color: string
  group: string
  order: number
  is_default: boolean
}

type LabelItem = {
  id: string
  project_id: string
  name: string
  color: string
}

export default function ProjectSettingsPage() {
  const params = useParams()
  const workspaceSlug = params.workspaceSlug as string
  const projectId = params.projectId as string

  const base = `${api}/workspaces/${workspaceSlug}/projects/${projectId}`
  const headers = { Authorization: `Bearer ${getToken()}` }

  const [tab, setTab] = useState('states')
  const [states, setStates] = useState<StateItem[]>([])
  const [labels, setLabels] = useState<LabelItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [stateId, setStateId] = useState('')
  const [stateName, setStateName] = useState('')
  const [stateColor, setStateColor] = useState('#64748b')
  const [stateGroup, setStateGroup] = useState('unstarted')
  const [stateOrder, setStateOrder] = useState('0')
  const [isDefault, setIsDefault] = useState(false)
  const [transferId, setTransferId] = useState('')

  const [labelId, setLabelId] = useState('')
  const [labelName, setLabelName] = useState('')
  const [labelColor, setLabelColor] = useState('#6366f1')

  async function getData() {
    try {
      const [stateResponse, labelResponse] = await Promise.all([
        axios.get(`${base}/states/`, { headers }),
        axios.get(`${base}/labels/`, { headers })
      ])

      setStates(stateResponse.data)
      setLabels(labelResponse.data)
    } catch (error) {
      console.error(error)
      setError('Could not load states and labels.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    getData()
  }, [workspaceSlug, projectId])

  function clearStateForm() {
    setStateId('')
    setStateName('')
    setStateColor('#64748b')
    setStateGroup('unstarted')
    setStateOrder('0')
    setIsDefault(false)
  }

  function editState(item: StateItem) {
    setStateId(item.id)
    setStateName(item.name)
    setStateColor(item.color)
    setStateGroup(item.group)
    setStateOrder(String(item.order))
    setIsDefault(item.is_default)
    setTab('states')
  }

  async function saveState(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')

    const body = {
      name: stateName,
      color: stateColor,
      group: stateGroup,
      order: Number(stateOrder),
      is_default: isDefault
    }

    try {
      if (stateId) {
        await axios.patch(`${base}/states/${stateId}`, body, { headers })
      } else {
        await axios.post(`${base}/states/`, body, { headers })
      }

      clearStateForm()
      getData()
    } catch (error) {
      console.error(error)
      setError('Could not save state. Check your permissions.')
    }
  }

  async function deleteState(id: string) {
    const transfer = transferId
      ? { transfer_to_state_id: transferId }
      : undefined

    if (!window.confirm('Delete this state? Issues will be transferred to the selected state or the default state.')) {
      return
    }

    try {
      await axios.delete(`${base}/states/${id}`, {
        headers,
        data: transfer
      })
      setTransferId('')
      getData()
    } catch (error) {
      console.error(error)
      setError('Could not delete state.')
    }
  }

  function clearLabelForm() {
    setLabelId('')
    setLabelName('')
    setLabelColor('#6366f1')
  }

  function editLabel(item: LabelItem) {
    setLabelId(item.id)
    setLabelName(item.name)
    setLabelColor(item.color)
    setTab('labels')
  }

  async function saveLabel(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')

    const body = { name: labelName, color: labelColor }

    try {
      if (labelId) {
        await axios.patch(`${base}/labels/${labelId}`, body, { headers })
      } else {
        await axios.post(`${base}/labels/`, body, { headers })
      }

      clearLabelForm()
      getData()
    } catch (error) {
      console.error(error)
      setError('Could not save label. Check your permissions.')
    }
  }

  async function deleteLabel(id: string) {
    if (!window.confirm('Delete this label?')) return

    try {
      await axios.delete(`${base}/labels/${id}`, { headers })
      setLabels(labels.filter(label => label.id !== id))
    } catch (error) {
      console.error(error)
      setError('Could not delete label.')
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-[#09090b] p-8 text-zinc-400">
        Loading settings...
      </main>
    )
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

        <h1 className="mt-8 text-3xl font-semibold">Project settings</h1>
        <p className="mt-2 text-sm text-zinc-400">
          Manage the workflow states and labels for this project.
        </p>

        {error && (
          <p className="mt-5 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
            {error}
          </p>
        )}

        <div className="mt-7 flex gap-2 border-b border-zinc-800">
          <button
            onClick={() => setTab('states')}
            className={`px-5 py-3 text-sm ${tab === 'states' ? 'border-b-2 border-indigo-400 text-white' : 'text-zinc-500'}`}
          >
            States ({states.length})
          </button>
          <button
            onClick={() => setTab('labels')}
            className={`px-5 py-3 text-sm ${tab === 'labels' ? 'border-b-2 border-indigo-400 text-white' : 'text-zinc-500'}`}
          >
            Labels ({labels.length})
          </button>
        </div>

        {tab === 'states' && (
          <section className="mt-7 grid gap-6 lg:grid-cols-[360px_1fr]">
            <form
              onSubmit={saveState}
              className="h-fit rounded-xl border border-zinc-800 bg-[#111113] p-5"
            >
              <h2 className="mb-5 font-semibold">
                {stateId ? 'Edit state' : 'Create state'}
              </h2>

              <label className="mb-2 block text-sm text-zinc-300">Name</label>
              <input
                required
                value={stateName}
                onChange={e => setStateName(e.target.value)}
                className="mb-4 w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-3 text-sm outline-none focus:border-indigo-500"
                placeholder="In Progress"
              />

              <label className="mb-2 block text-sm text-zinc-300">Color</label>
              <input
                type="color"
                value={stateColor}
                onChange={e => setStateColor(e.target.value)}
                className="mb-4 h-11 w-full rounded-lg border border-zinc-700 bg-zinc-900 p-1"
              />

              <label className="mb-2 block text-sm text-zinc-300">Group</label>
              <select
                value={stateGroup}
                onChange={e => setStateGroup(e.target.value)}
                className="mb-4 w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-3 text-sm"
              >
                <option value="backlog">Backlog</option>
                <option value="unstarted">Unstarted</option>
                <option value="started">Started</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>

              <label className="mb-2 block text-sm text-zinc-300">Order</label>
              <input
                type="number"
                value={stateOrder}
                onChange={e => setStateOrder(e.target.value)}
                className="mb-4 w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-3 text-sm"
              />

              <label className="mb-5 flex items-center gap-2 text-sm text-zinc-300">
                <input
                  type="checkbox"
                  checked={isDefault}
                  onChange={e => setIsDefault(e.target.checked)}
                />
                Default state
              </label>

              <div className="flex gap-2">
                <button className="rounded-lg bg-indigo-500 px-4 py-2.5 text-sm font-medium hover:bg-indigo-400">
                  {stateId ? 'Save changes' : 'Create state'}
                </button>
                {stateId && (
                  <button
                    type="button"
                    onClick={clearStateForm}
                    className="rounded-lg border border-zinc-700 px-4 py-2.5 text-sm"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>

            <div className="space-y-3">
              {states.map(item => (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-zinc-800 bg-[#111113] p-4"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className="h-3 w-3 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <div>
                      <p className="font-medium">{item.name}</p>
                      <p className="mt-1 text-xs text-zinc-500">
                        {item.group} · Order {item.order}
                        {item.is_default ? ' · Default' : ''}
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <button
                      onClick={() => editState(item)}
                      className="text-sm text-zinc-400 hover:text-white"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => deleteState(item.id)}
                      className="text-sm text-red-400 hover:text-red-300"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}

              {states.length === 0 && (
                <p className="rounded-xl border border-zinc-800 p-6 text-sm text-zinc-500">
                  No states found.
                </p>
              )}

              {states.length > 1 && (
                <div className="rounded-xl border border-zinc-800 bg-[#111113] p-4">
                  <label className="mb-2 block text-sm text-zinc-300">
                    Transfer issues to this state when deleting another state
                  </label>
                  <select
                    value={transferId}
                    onChange={e => setTransferId(e.target.value)}
                    className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-3 text-sm"
                  >
                    <option value="">Use the default state</option>
                    {states.map(item => (
                      <option key={item.id} value={item.id}>
                        {item.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          </section>
        )}

        {tab === 'labels' && (
          <section className="mt-7 grid gap-6 lg:grid-cols-[360px_1fr]">
            <form
              onSubmit={saveLabel}
              className="h-fit rounded-xl border border-zinc-800 bg-[#111113] p-5"
            >
              <h2 className="mb-5 font-semibold">
                {labelId ? 'Edit label' : 'Create label'}
              </h2>

              <label className="mb-2 block text-sm text-zinc-300">Name</label>
              <input
                required
                value={labelName}
                onChange={e => setLabelName(e.target.value)}
                className="mb-4 w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-3 text-sm outline-none focus:border-indigo-500"
                placeholder="Bug"
              />

              <label className="mb-2 block text-sm text-zinc-300">Color</label>
              <input
                type="color"
                value={labelColor}
                onChange={e => setLabelColor(e.target.value)}
                className="mb-5 h-11 w-full rounded-lg border border-zinc-700 bg-zinc-900 p-1"
              />

              <div className="flex gap-2">
                <button className="rounded-lg bg-indigo-500 px-4 py-2.5 text-sm font-medium hover:bg-indigo-400">
                  {labelId ? 'Save changes' : 'Create label'}
                </button>
                {labelId && (
                  <button
                    type="button"
                    onClick={clearLabelForm}
                    className="rounded-lg border border-zinc-700 px-4 py-2.5 text-sm"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>

            <div className="space-y-3">
              {labels.map(item => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-4 rounded-xl border border-zinc-800 bg-[#111113] p-4"
                >
                  <span
                    className="rounded-full px-3 py-1 text-sm"
                    style={{
                      color: item.color,
                      backgroundColor: `${item.color}20`
                    }}
                  >
                    {item.name}
                  </span>

                  <div className="flex gap-3">
                    <button
                      onClick={() => editLabel(item)}
                      className="text-sm text-zinc-400 hover:text-white"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => deleteLabel(item.id)}
                      className="text-sm text-red-400 hover:text-red-300"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}

              {labels.length === 0 && (
                <p className="rounded-xl border border-zinc-800 p-6 text-sm text-zinc-500">
                  No labels found.
                </p>
              )}
            </div>
          </section>
        )}
      </div>
    </main>
  )
}