'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { 
  LayoutDashboard, 
  Calendar, 
  Users, 
  PhoneCall, 
  Phone,
  Send, 
  Target, 
  Settings, 
  LogOut,
  ShieldAlert,
  Sparkles,
  MessageSquare,
  X
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useClinicStore } from '@/lib/stores/clinicStore'

const navItems = [
  { href: '/overview', label: 'Overview', icon: LayoutDashboard },
  { href: '/calendar', label: 'Booking Calendar', icon: Calendar },
  { href: '/patients', label: 'Patients CRM', icon: Users },
  { href: '/services', label: 'Clinic Services', icon: Sparkles },
  { href: '/calls', label: 'Call Logs', icon: PhoneCall },
  { href: '/dialer', label: 'Call Dialer', icon: Phone },
  { href: '/campaigns', label: 'Outreach Campaigns', icon: Send },
  { href: '/whatsapp', label: 'WhatsApp', icon: MessageSquare },
  { href: '/sms', label: 'SMS Connectivity', icon: MessageSquare },
  { href: '/audiences', label: 'Ad Sync Audiences', icon: Target },
  { href: '/settings', label: 'System Settings', icon: Settings },
]

interface SidebarProps {
  open: boolean
  onToggle: () => void
}

export function Sidebar({ open, onToggle }: SidebarProps) {
  const pathname = usePathname()
  const { info } = useClinicStore()

  const handleSignOut = async () => {
    await fetch('/api/auth/logout', { method: 'POST' })
    window.location.href = '/login'
  }

  const handleNavClick = () => {
    if (window.innerWidth < 1024) {
      onToggle()
    }
  }

  const sidebarContent = (
    <>
      {/* Brand Logo Header */}
      <div className="h-16 flex items-center px-6 border-b border-border gap-3">
        <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center font-bold text-white text-base shadow-lg shadow-primary/25">
          G
        </div>
        <div className="flex-1">
          <span className="font-extrabold text-sm tracking-wider uppercase text-text-primary">Guileo AI</span>
          <span className="block text-[8px] font-black uppercase text-primary tracking-widest leading-none">Clinics Tier</span>
        </div>
        <button
          onClick={onToggle}
          className="lg:hidden p-1 text-text-muted hover:text-text-primary transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Nav List */}
      <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = pathname === item.href
          const Icon = item.icon
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={handleNavClick}
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-200 active:scale-95 group",
                isActive 
                  ? "bg-primary text-white shadow-lg shadow-primary/20" 
                  : "text-text-muted hover:text-text-primary hover:bg-surface2"
              )}
            >
              <Icon className={cn("w-4.5 h-4.5 transition-transform group-hover:scale-110", isActive ? "text-white" : "text-text-muted group-hover:text-primary")} />
              {item.label}
            </Link>
          )
        })}
      </nav>

      {/* Bottom Compliance Badge */}
      <div className="p-4 border-t border-border bg-surface2/30">
        <div className="p-3 bg-emerald-500/5 rounded-xl border border-emerald-500/10 flex items-center gap-2.5">
          <ShieldAlert className="w-4 h-4 text-emerald-500 shrink-0 animate-pulse" />
          <div>
            <p className="text-[9px] font-black uppercase text-emerald-500 tracking-wider leading-none">HIPAA Compliant</p>
            <p className="text-[8px] text-text-muted mt-0.5 font-medium leading-tight">AES-256 data protection active</p>
          </div>
        </div>

        <button 
          suppressHydrationWarning
          onClick={handleSignOut}
          className="w-full mt-4 flex items-center gap-3 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-danger hover:bg-danger/5 rounded-xl transition-all active:scale-95"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
      </div>
    </>
  )

  return (
    <>
      {/* Mobile overlay backdrop */}
      {open && (
        <div
          className="fixed inset-0 bg-black/60 z-40 lg:hidden"
          onClick={onToggle}
        />
      )}

      {/* Mobile sidebar (overlay) */}
      <aside
        className={cn(
          "w-64 bg-surface border-r border-border flex flex-col h-screen fixed left-0 top-0 z-50 transition-transform duration-300 ease-in-out lg:hidden",
          open ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {sidebarContent}
      </aside>

      {/* Desktop sidebar (fixed) */}
      <aside className="hidden lg:flex w-64 bg-surface border-r border-border flex-col h-screen fixed left-0 top-0 z-30">
        {sidebarContent}
      </aside>
    </>
  )
}
