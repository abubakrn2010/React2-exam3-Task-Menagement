
'use client'

import { useState } from 'react'
import axios from 'axios'
import Link from 'next/link'
import { saveToken } from '@/lib/token'

const api = 'http://127.0.0.1:3000/api/v1'

const Register = () => {
    const [showPassword, setShowPassword] = useState(false)

    async function RegisterFn(obj: any) {
        try {
            const { data } = await axios.post(api + '/auth/register', obj)

            if (data.access_token && data.refresh_token) {
                saveToken(data.access_token, data.refresh_token)
                window.location.href = '/dashboard'
            } else {
                window.location.href = '/login'
            }

        } catch (error: any) {
            alert(error.response?.data?.error?.message || error.response?.data?.message || 'Registration failed')
        }
    }

    const handleSubmit = (e: any) => {
        e.preventDefault()

        let obj = {
            display_name: e.target.display_name.value,
            email: e.target.email.value,
            password: e.target.password.value
        }

        RegisterFn(obj)
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
            <div className="w-full max-w-md bg-white p-8 rounded-xl shadow-sm border">

                <h1 className="text-3xl font-bold text-gray-900 text-center">
                    Create account
                </h1>

                <p className="text-gray-500 text-center mt-2">
                    Get started with your workspace
                </p>

                <form onSubmit={handleSubmit} className="mt-8 space-y-5">

                    <div>
                        <label className="block text-sm font-medium mb-2">Full name</label>
                        <input type="text" name="display_name" placeholder="Enter your name" required className="w-full border rounded-lg px-4 py-3 outline-none focus:border-blue-500" />
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-2">Email</label>
                        <input type="email" name="email" placeholder="Enter your email" required className="w-full border rounded-lg px-4 py-3 outline-none focus:border-blue-500" />
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-2">Password</label>

                        <div className="relative">
                            <input type={showPassword ? 'text' : 'password'} name="password" placeholder="At least 8 characters" minLength={8} required className="w-full border rounded-lg px-4 py-3 outline-none focus:border-blue-500" />

                            <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-3 text-sm text-gray-500">
                                {showPassword ? 'Hide' : 'Show'}
                            </button>
                        </div>
                    </div>

                    <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-medium">
                        Create account
                    </button>

                </form>

                <p className="text-center text-sm text-gray-500 mt-6">
                    Already have an account?{' '}
                    <Link href="/login" className="text-blue-600 font-medium">Login</Link>
                </p>

            </div>
        </div>
    )
}

export default Register
