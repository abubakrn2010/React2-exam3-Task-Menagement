'use client'

import { useState } from 'react'
import axios from 'axios'
import Link from 'next/link'
import { saveToken } from '@/lib/token'

const api = 'http://127.0.0.1:3000/api/v1'

const Login = () => {
    const [showPassword, setShowPassword] = useState(false)

    async function LoginFn(obj: any) {
        try {
            const { data } = await axios.post(api + '/auth/login', obj)

            saveToken(data.access_token, data.refresh_token)

            if (data.access_token) {
                window.location.href = '/dashboard'
            }

        } catch (error: any) {
            alert(error.response?.data?.error?.message || error.response?.data?.message || 'Login failed')
        }
    }

    const handleSubmit = (e: any) => {
        e.preventDefault()

        let obj = {
            email: e.target.email.value,
            password: e.target.password.value
        }

        LoginFn(obj)
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
            <div className="w-full max-w-md bg-white p-8 rounded-xl shadow-sm border">

                <h1 className="text-3xl font-bold text-gray-900 text-center">
                    Welcome back
                </h1>

                <p className="text-gray-500 text-center mt-2">
                    Login to your account
                </p>

                <form onSubmit={handleSubmit} className="mt-8 space-y-5">

                    <div>
                        <label className="block text-sm font-medium mb-2">Email</label>
                        <input type="email" name="email" placeholder="Enter your email" required className="w-full border rounded-lg px-4 py-3 outline-none focus:border-blue-500" />
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-2">Password</label>

                        <div className="relative">
                            <input type={showPassword ? 'text' : 'password'} name="password" placeholder="Enter your password" required className="w-full border rounded-lg px-4 py-3 outline-none focus:border-blue-500" />

                            <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-3 text-sm text-gray-500">
                                {showPassword ? 'Hide' : 'Show'}
                            </button>
                        </div>
                    </div>

                    <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-medium">
                        Login
                    </button>

                </form>

                <p className="text-center text-sm text-gray-500 mt-6">
                    Don't have an account?{' '}
                    <Link href="/register" className="text-blue-600 font-medium">Register</Link>
                </p>

            </div>
        </div>
    )
}

export default Login