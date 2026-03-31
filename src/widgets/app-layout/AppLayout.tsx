'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Shield, Workflow } from 'lucide-react'
import { cn } from '@/shared/lib/utils'

const navigation = [
  { name: '工作流', href: '/', icon: Workflow },
]

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()

  return (
    <div className="flex min-h-screen">
      <aside className="w-64 border-r bg-card">
        <div className="flex h-16 items-center gap-2 border-b px-6">
          <Shield className="h-6 w-6 text-primary" />
          <span className="text-xl font-bold">PRD-AI</span>
        </div>
        <nav className="space-y-1 p-4">
          {navigation.map((item) => {
            const isActive = pathname === item.href
            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                )}
              >
                <item.icon className="h-5 w-5" />
                {item.name}
              </Link>
            )
          })}
        </nav>
      </aside>

      <div className="flex-1">
        <header className="flex h-16 items-center justify-between border-b px-8">
          <div className="flex items-center gap-4">
            <h2 className="text-lg font-semibold">PRD-AI 全流程协作平台</h2>
          </div>
        </header>
        <main className="p-8">{children}</main>
      </div>
    </div>
  )
}
