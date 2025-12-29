import { ReactNode } from 'react'
import TopNavbar from './TopNavbar'

interface LayoutProps {
  children: ReactNode
}

const Layout = ({ children }: LayoutProps) => {
  return (
    <div className="min-h-screen bg-[#0a1628]">
      <TopNavbar />
      <main className="w-full">
        {children}
      </main>
    </div>
  )
}

export default Layout
