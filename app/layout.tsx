import type { Metadata } from 'next'
import { Suspense } from 'react'
import './globals.css'
import AuthGuard from '@/components/layout/AuthGuard'

export const metadata: Metadata = {
    title: 'Task Management',
    description: 'Task Management Application',
}

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode
}>) {
    return (
        <html lang="en">
            <body>
                <Suspense fallback={
                    <div className="flex min-h-screen items-center justify-center bg-[#09090b] text-zinc-400">
                        Loading...
                    </div>
                }>
                    <AuthGuard>
                        {children}
                    </AuthGuard>
                </Suspense>
            </body>
        </html>
    )
}