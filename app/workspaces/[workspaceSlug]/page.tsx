
'use client'

import { useEffect, useState } from 'react'
import axios from 'axios'
import { getToken, removeToken } from '@/lib/token'

const api = 'http://127.0.0.1:3000/api/v1'

type Workspace = {
    id: string
    name: string
    slug: string
    owner_id: string
}

type Member = {
    workspace_id: string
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

const WorkspaceDetails = () => {
    const [workspace, setWorkspace] = useState<Workspace | null>(null)
    const [members, setMembers] = useState<Member[]>([])
    const [currentUser, setCurrentUser] = useState<any>(null)

    const [slug, setSlug] = useState('')
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState('')
    const [message, setMessage] = useState('')

    const [userId, setUserId] = useState('')
    const [email, setEmail] = useState('')
    const [role, setRole] = useState('member')
    const [transferId, setTransferId] = useState('')

    async function getData() {
        const token = getToken()

        if (!token) {
            removeToken()
            window.location.href = '/login'
            return
        }

        const workspaceSlug = window.location.pathname.split('/').pop() || ''
        setSlug(workspaceSlug)

        try {
            const config = {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }

            const workspaceResponse = await axios.get(
                api + '/workspaces/' + workspaceSlug,
                config
            )

            const membersResponse = await axios.get(
                api + '/workspaces/' + workspaceSlug + '/members',
                config
            )

            const userResponse = await axios.get(
                api + '/auth/me',
                config
            )

            setWorkspace(workspaceResponse.data)
            setMembers(membersResponse.data)
            setCurrentUser(userResponse.data.user || userResponse.data)
        } catch (error: any) {
            console.error(error)

            if (error.response?.status === 401) {
                removeToken()
                window.location.href = '/login'
            } else {
                setError('Could not load workspace information.')
            }
        }

        setLoading(false)
    }

    useEffect(() => {
        getData()
    }, [])

    const currentMember = members.find(
        item => item.user_id === currentUser?.id
    )

    const isOwner = currentUser?.id === workspace?.owner_id

    const canManage =
        isOwner || currentMember?.role === 'admin'

    async function addMember(e: any) {
        e.preventDefault()

        const token = getToken()

        if (!token) {
            window.location.href = '/login'
            return
        }

        setSaving(true)
        setError('')
        setMessage('')

        try {
            const { data } = await axios.post(
                api + '/workspaces/' + slug + '/members',
                {
                    user_id: userId,
                    role: role
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            )

            setMembers([...members, data])
            setUserId('')
            setMessage('Member added successfully.')
        } catch (error) {
            console.error(error)
            setError('Could not add member. Check the user ID and try again.')
        }

        setSaving(false)
    }

    async function inviteMember(e: any) {
        e.preventDefault()

        const token = getToken()

        if (!token) {
            window.location.href = '/login'
            return
        }

        setSaving(true)
        setError('')
        setMessage('')

        try {
            await axios.post(
                api + '/workspaces/' + slug + '/members/invite',
                {
                    email: email,
                    role: role
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            )

            setEmail('')
            setMessage('Invitation sent successfully.')
        } catch (error) {
            console.error(error)
            setError('Could not send invitation. Please try again.')
        }

        setSaving(false)
    }

    async function changeRole(memberId: string, newRole: string) {
        const token = getToken()

        if (!token) {
            window.location.href = '/login'
            return
        }

        setError('')
        setMessage('')

        try {
            const { data } = await axios.patch(
                api + '/workspaces/' + slug + '/members/' + memberId,
                {
                    role: newRole
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            )

            setMembers(members.map(item =>
                item.user_id === memberId ? data : item
            ))

            setMessage('Member role updated.')
        } catch (error) {
            console.error(error)
            setError('Could not change member role.')
        }
    }

    async function removeMember(memberId: string) {
        const token = getToken()

        if (!token) {
            window.location.href = '/login'
            return
        }

        setError('')
        setMessage('')

        if (!window.confirm('Are you sure you want to remove this member?')) {
            return
        }

        try {
            await axios.delete(
                api + '/workspaces/' + slug + '/members/' + memberId,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            )

            setMembers(members.filter(item => item.user_id !== memberId))
            setMessage('Member removed successfully.')
        } catch (error) {
            console.error(error)
            setError('Could not remove this member.')
        }
    }

    async function leaveWorkspace() {
        const token = getToken()

        if (!token) {
            window.location.href = '/login'
            return
        }

        if (!window.confirm('Are you sure you want to leave this workspace?')) {
            return
        }

        try {
            await axios.post(
                api + '/workspaces/' + slug + '/leave',
                {},
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            )

            window.location.href = '/dashboard'
        } catch (error) {
            console.error(error)
            setError('Could not leave this workspace.')
        }
    }

    async function transferOwnership(e: any) {
        e.preventDefault()

        const token = getToken()

        if (!token) {
            window.location.href = '/login'
            return
        }

        if (!window.confirm('Are you sure you want to transfer ownership?')) {
            return
        }

        setSaving(true)
        setError('')

        try {
            await axios.post(
                api + '/workspaces/' + slug + '/transfer-ownership',
                {
                    user_id: transferId
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            )

            window.location.href = '/dashboard'
        } catch (error) {
            console.error(error)
            setError('Could not transfer workspace ownership.')
        }

        setSaving(false)
    }

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-[#09090b] text-zinc-400">
                Loading workspace...
            </div>
        )
    }

    if (!workspace) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-[#09090b] p-5 text-center text-red-400">
                {error || 'Workspace not found.'}
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-[#09090b] text-white">

            <header className="flex h-20 items-center justify-between border-b border-white/10 px-5 sm:px-8">

                <div>
                    <button
                        onClick={() => window.location.href = '/dashboard'}
                        className="mb-1 text-xs text-zinc-500 transition hover:text-violet-400"
                    >
                        ← Back to dashboard
                    </button>

                    <h1 className="text-lg font-bold">
                        {workspace.name}
                    </h1>
                </div>

                <button
                    onClick={() => window.location.href = '/dashboard'}
                    className="rounded-xl border border-white/10 px-4 py-2 text-sm text-zinc-400 transition hover:bg-white/5 hover:text-white"
                >
                    Dashboard
                </button>

            </header>

            <main className="mx-auto max-w-7xl p-5 sm:p-8">

                <div className="mb-8">
                    <p className="mb-2 text-sm font-medium text-violet-400">
                        WORKSPACE SETTINGS
                    </p>

                    <h2 className="text-3xl font-bold">
                        {workspace.name}
                    </h2>

                    <p className="mt-2 text-sm text-zinc-500">
                        Manage your workspace members and permissions.
                    </p>
                </div>

                {error && (
                    <div className="mb-5 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
                        {error}
                    </div>
                )}

                {message && (
                    <div className="mb-5 rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-400">
                        {message}
                    </div>
                )}

                <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-3">

                    <div className="rounded-2xl border border-white/10 bg-[#111113] p-5">
                        <p className="text-sm text-zinc-500">Workspace</p>
                        <p className="mt-3 truncate text-lg font-semibold">
                            {workspace.name}
                        </p>
                    </div>

                    <div className="rounded-2xl border border-white/10 bg-[#111113] p-5">
                        <p className="text-sm text-zinc-500">Members</p>
                        <p className="mt-3 text-3xl font-bold">
                            {members.length}
                        </p>
                    </div>

                    <div className="rounded-2xl border border-white/10 bg-[#111113] p-5">
                        <p className="text-sm text-zinc-500">Your role</p>
                        <p className="mt-3 text-lg font-semibold capitalize text-violet-400">
                            {isOwner ? 'Owner' : currentMember?.role || 'Member'}
                        </p>
                    </div>

                </div>

                <div className="mb-8 rounded-2xl border border-white/10 bg-[#111113] p-5 sm:p-6">

                    <div className="mb-6">
                        <h3 className="text-lg font-semibold">
                            Workspace members
                        </h3>

                        <p className="mt-1 text-sm text-zinc-500">
                            People who have access to this workspace.
                        </p>
                    </div>

                    {members.length === 0 ? (
                        <p className="py-8 text-center text-sm text-zinc-500">
                            No members found.
                        </p>
                    ) : (
                        <div className="space-y-3">

                            {members.map(member => (
                                <div
                                    key={member.user_id}
                                    className="flex flex-col gap-4 rounded-xl border border-white/10 bg-[#09090b] p-4 sm:flex-row sm:items-center sm:justify-between"
                                >

                                    <div className="flex min-w-0 items-center gap-3">

                                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-violet-500/10 font-semibold text-violet-400">
                                            {(member.user.display_name || member.user.email).charAt(0).toUpperCase()}
                                        </div>

                                        <div className="min-w-0">
                                            <p className="truncate text-sm font-semibold">
                                                {member.user.display_name || 'User'}
                                            </p>

                                            <p className="truncate text-xs text-zinc-500">
                                                {member.user.email}
                                            </p>
                                        </div>

                                    </div>

                                    <div className="flex flex-wrap items-center gap-3">

                                        <span className="rounded-lg bg-white/5 px-3 py-2 text-xs capitalize text-zinc-400">
                                            {member.role}
                                        </span>

                                        {canManage && member.role !== 'owner' && (
                                            <>
                                                <select
                                                    value={member.role}
                                                    onChange={(e) => changeRole(member.user_id, e.target.value)}
                                                    className="rounded-lg border border-white/10 bg-[#18181b] px-3 py-2 text-xs text-white outline-none focus:border-violet-500"
                                                >
                                                    <option value="member">Member</option>
                                                    <option value="admin">Admin</option>
                                                </select>

                                                <button
                                                    onClick={() => removeMember(member.user_id)}
                                                    className="rounded-lg px-3 py-2 text-xs text-red-400 transition hover:bg-red-500/10"
                                                >
                                                    Remove
                                                </button>
                                            </>
                                        )}

                                    </div>

                                </div>
                            ))}

                        </div>
                    )}

                </div>

                {canManage && (
                    <div className="mb-8 grid grid-cols-1 gap-5 lg:grid-cols-2">

                        <div className="rounded-2xl border border-white/10 bg-[#111113] p-5 sm:p-6">

                            <h3 className="text-lg font-semibold">
                                Add existing member
                            </h3>

                            <p className="mt-1 text-sm text-zinc-500">
                                Add a user using their user ID.
                            </p>

                            <form onSubmit={addMember} className="mt-6 space-y-4">

                                <div>
                                    <label className="mb-2 block text-sm text-zinc-300">
                                        User ID
                                    </label>

                                    <input
                                        value={userId}
                                        onChange={(e) => setUserId(e.target.value)}
                                        placeholder="Enter user UUID"
                                        required
                                        className="w-full rounded-xl border border-white/10 bg-[#09090b] px-4 py-3 text-sm text-white outline-none placeholder:text-zinc-600 focus:border-violet-500"
                                    />
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm text-zinc-300">
                                        Role
                                    </label>

                                    <select
                                        value={role}
                                        onChange={(e) => setRole(e.target.value)}
                                        className="w-full rounded-xl border border-white/10 bg-[#09090b] px-4 py-3 text-sm text-white outline-none focus:border-violet-500"
                                    >
                                        <option value="member">Member</option>
                                        <option value="admin">Admin</option>
                                    </select>
                                </div>

                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="w-full rounded-xl bg-violet-600 py-3 text-sm font-semibold transition hover:bg-violet-500 disabled:opacity-50"
                                >
                                    {saving ? 'Adding...' : 'Add member'}
                                </button>

                            </form>

                        </div>

                        <div className="rounded-2xl border border-white/10 bg-[#111113] p-5 sm:p-6">

                            <h3 className="text-lg font-semibold">
                                Invite member
                            </h3>

                            <p className="mt-1 text-sm text-zinc-500">
                                Invite someone using their email address.
                            </p>

                            <form onSubmit={inviteMember} className="mt-6 space-y-4">

                                <div>
                                    <label className="mb-2 block text-sm text-zinc-300">
                                        Email address
                                    </label>

                                    <input
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="example@email.com"
                                        required
                                        className="w-full rounded-xl border border-white/10 bg-[#09090b] px-4 py-3 text-sm text-white outline-none placeholder:text-zinc-600 focus:border-violet-500"
                                    />
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm text-zinc-300">
                                        Role
                                    </label>

                                    <select
                                        value={role}
                                        onChange={(e) => setRole(e.target.value)}
                                        className="w-full rounded-xl border border-white/10 bg-[#09090b] px-4 py-3 text-sm text-white outline-none focus:border-violet-500"
                                    >
                                        <option value="member">Member</option>
                                        <option value="admin">Admin</option>
                                    </select>
                                </div>

                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="w-full rounded-xl border border-violet-500/30 bg-violet-500/10 py-3 text-sm font-semibold text-violet-400 transition hover:bg-violet-500/20 disabled:opacity-50"
                                >
                                    {saving ? 'Sending...' : 'Send invitation'}
                                </button>

                            </form>

                        </div>

                    </div>
                )}

                {isOwner && (
                    <div className="rounded-2xl border border-amber-500/20 bg-[#111113] p-5 sm:p-6">

                        <h3 className="text-lg font-semibold">
                            Transfer ownership
                        </h3>

                        <p className="mt-1 text-sm text-zinc-500">
                            Give workspace ownership to another member.
                        </p>

                        <form onSubmit={transferOwnership} className="mt-5 flex flex-col gap-3 sm:flex-row">

                            <select
                                value={transferId}
                                onChange={(e) => setTransferId(e.target.value)}
                                required
                                className="min-w-0 flex-1 rounded-xl border border-white/10 bg-[#09090b] px-4 py-3 text-sm text-white outline-none focus:border-amber-500"
                            >
                                <option value="">Select a member</option>

                                {members.filter(item => item.role !== 'owner').map(member => (
                                    <option key={member.user_id} value={member.user_id}>
                                        {member.user.display_name || member.user.email}
                                    </option>
                                ))}

                            </select>

                            <button
                                type="submit"
                                disabled={saving || !transferId}
                                className="rounded-xl bg-amber-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-amber-500 disabled:opacity-50"
                            >
                                Transfer ownership
                            </button>

                        </form>

                    </div>
                )}

                {!isOwner && (
                    <div className="mt-8 rounded-2xl border border-red-500/20 bg-[#111113] p-5 sm:p-6">

                        <h3 className="text-lg font-semibold">
                            Leave workspace
                        </h3>

                        <p className="mt-1 text-sm text-zinc-500">
                            You will no longer have access to this workspace.
                        </p>

                        <button
                            onClick={leaveWorkspace}
                            className="mt-5 rounded-xl border border-red-500/30 px-5 py-3 text-sm font-semibold text-red-400 transition hover:bg-red-500/10"
                        >
                            Leave workspace
                        </button>

                    </div>
                )}

            </main>

        </div>
    )
}

export default WorkspaceDetails
