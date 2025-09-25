"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Logo } from "@/components/ui/logo"
import { Button } from "@/components/ui/button"
import { LanguageSwitcher } from "@/components/ui/language-switcher"
import { useLanguage } from "@/lib/language-context"
import { cn } from "@/lib/utils"
import { Users, School, UserCheck, BarChart3, Settings, FileText, Menu, X, Building2 } from "lucide-react"

interface SidebarProps {
  userRole: string
}

export function AdminSidebar({ userRole }: SidebarProps) {
  const { t } = useLanguage()
  const [isOpen, setIsOpen] = useState(false)
  const pathname = usePathname()

  const menuItems = [
    {
      title: t("dashboard"),
      href: "/admin",
      icon: BarChart3,
      roles: ["regional_admin", "district_admin", "school_admin"],
    },
    {
      title: t("schools"),
      href: "/admin/schools",
      icon: School,
      roles: ["regional_admin", "district_admin"],
    },
    {
      title: "Районы",
      href: "/admin/districts",
      icon: Building2,
      roles: ["regional_admin"],
    },
    {
      title: "Группы",
      href: "/admin/groups",
      icon: Users,
      roles: ["school_admin"],
    },
    {
      title: "Пользователи",
      href: "/admin/users",
      icon: UserCheck,
      roles: ["regional_admin", "district_admin", "school_admin"],
    },
    {
      title: t("attendance"),
      href: "/admin/attendance",
      icon: FileText,
      roles: ["regional_admin", "district_admin", "school_admin"],
    },
    {
      title: t("reports"),
      href: "/admin/reports",
      icon: BarChart3,
      roles: ["regional_admin", "district_admin", "school_admin"],
    },
    {
      title: "Настройки",
      href: "/admin/settings",
      icon: Settings,
      roles: ["regional_admin", "district_admin", "school_admin"],
    },
  ]

  const filteredMenuItems = menuItems.filter((item) => item.roles.includes(userRole))

  return (
    <>
      {/* Mobile menu button */}
      <Button
        variant="ghost"
        size="icon"
        className="fixed top-4 left-4 z-50 md:hidden"
        onClick={() => setIsOpen(!isOpen)}
      >
        {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </Button>

      {/* Sidebar */}
      <div
        className={cn(
          "fixed inset-y-0 left-0 z-40 w-64 bg-sidebar border-r border-sidebar-border transform transition-transform duration-200 ease-in-out md:translate-x-0",
          isOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex flex-col h-full">
          {/* Logo and Language Switcher */}
          <div className="p-6 border-b border-sidebar-border">
            <div className="flex items-center justify-between">
              <Logo />
              <LanguageSwitcher />
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-2">
            {filteredMenuItems.map((item) => {
              const Icon = item.icon
              const isActive = pathname === item.href

              return (
                <Link key={item.href} href={item.href} onClick={() => setIsOpen(false)}>
                  <div
                    className={cn(
                      "flex items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                      isActive
                        ? "bg-sidebar-accent text-sidebar-accent-foreground"
                        : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                    )}
                  >
                    <Icon className="h-5 w-5" />
                    <span>{item.title}</span>
                  </div>
                </Link>
              )
            })}
          </nav>

          {/* User info */}
          <div className="p-4 border-t border-sidebar-border">
            <div className="text-sm text-sidebar-foreground">
              <div className="font-medium">Администратор</div>
              <div className="text-xs text-sidebar-foreground/70 capitalize">
                {userRole.replace("_", " ").replace("admin", "администратор")}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Overlay for mobile */}
      {isOpen && <div className="fixed inset-0 z-30 bg-black/50 md:hidden" onClick={() => setIsOpen(false)} />}
    </>
  )
}
