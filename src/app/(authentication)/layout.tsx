import React from 'react'

function AuthenticationLayout({ children }: { children: React.ReactNode }) {
  return <div className="grid place-items-center-safe min-h-screen">{children}</div>
}

export default AuthenticationLayout
