'use client'

import { useState, useEffect } from 'react'
import { useUser, SignInButton, SignUpButton, UserButton } from '@clerk/nextjs'
import { LogIn, UserPlus } from 'lucide-react'

// Rendered only when Clerk is configured (publishable key present).
export default function AuthControls() {
  const { isSignedIn, user } = useUser()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return <div className="w-8 h-8 rounded-full border pm-line flex items-center justify-center bg-[#F7FBF1]" />
  }

  return (
    <div className="flex items-center gap-3">
      {!isSignedIn ? (
        <>
          <SignInButton mode="modal">
            <button className="font-mono-c text-[10px] tracking-wider font-bold px-4 py-2 rounded-lg border pm-line hover:bg-[#F1E84A] transition-all flex items-center gap-1.5 hover:-translate-y-0.5 shadow-sm active:translate-y-0" style={{ background: '#F7FBF1' }}>
              <LogIn size={12} />
              SIGN IN
            </button>
          </SignInButton>
          <SignUpButton mode="modal">
            <button className="font-mono-c text-[10px] tracking-wider font-bold px-4 py-2 rounded-lg border pm-line hover:bg-[#F1E84A] transition-all flex items-center gap-1.5 hover:-translate-y-0.5 shadow-sm active:translate-y-0" style={{ background: '#CBA9F0' }}>
              <UserPlus size={12} />
              CREATE ACCOUNT
            </button>
          </SignUpButton>
        </>
      ) : (
        <div className="flex items-center gap-3">
          <span className="font-mono-c text-[10px] uppercase tracking-wider opacity-70 hidden sm:inline-block">
            operator: <span className="font-bold text-[#2B3A2A]">{user?.firstName || user?.username || 'AGENT'}</span>
          </span>
          <div className="w-8 h-8 rounded-full border pm-line flex items-center justify-center overflow-hidden shadow-inner bg-[#F7FBF1] hover:scale-105 transition-transform">
            <UserButton afterSignOutUrl="/" appearance={{ elements: { avatarBox: 'w-7 h-7' } }} />
          </div>
        </div>
      )}
    </div>
  )
}
