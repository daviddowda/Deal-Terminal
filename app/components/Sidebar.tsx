'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutDashboard, Briefcase, FolderKanban, TrendingUp, FileText, Bot, Settings } from 'lucide-react'

const navItems = [
  { icon: LayoutDashboard, label: 'Pipeline', href: '/' },
  { icon: FolderKanban, label: 'Portfolio', href: '/portfolio' },
  { icon: Briefcase, label: 'Deal Library', href: '/library' },
  { icon: TrendingUp, label: 'Analytics', href: '/analytics' },
  { icon: FileText, label: 'Documents', href: '/documents' },
]

export function Sidebar() {
  const pathname = usePathname()

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 bg-[#003049] text-white flex flex-col border-r-2 border-[#C8AA6E]">
      <div className="p-6 border-b border-[#C8AA6E]/30">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-[#C8AA6E] rounded-lg flex items-center justify-center">
            <span className="text-[#003049] font-bold text-xl">A</span>
          </div>
          <div>
            <h1 className="text-xl font-serif font-bold text-white">Anchor Street</h1>
            <p className="text-xs text-[#C8AA6E]">Deal Terminal</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 py-6 px-3 space-y-1">
        {navItems.map((item) => {
          const isActive = pathname === item.href
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-all ${
                isActive
                  ? 'bg-[#C8AA6E] text-[#003049] font-semibold'
                  : 'text-gray-200 hover:bg-[#004665] hover:text-white'
              }`}
            >
              <item.icon className="h-5 w-5" />
              <span>{item.label}</span>
            </Link>
          )
        })}
      </nav>

      <div className="p-4 border-t border-[#C8AA6E]/30">
        <Link
          href="/settings"
          className="flex items-center space-x-3 px-4 py-3 rounded-lg text-gray-200 hover:bg-[#004665] hover:text-white transition-all"
        >
          <Settings className="h-5 w-5" />
          <span>Settings</span>
        </Link>
      </div>
    </aside>
  )
}
