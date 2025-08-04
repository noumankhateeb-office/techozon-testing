"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { cn } from "@/lib/utils"
import {
  HomeIcon,
  BriefcaseIcon,
  UserGroupIcon,
  UsersIcon,
  Cog6ToothIcon,
  BuildingOfficeIcon,
  ArrowLeftIcon,
  Bars3Icon,
  XMarkIcon,
  UserIcon,
} from "@heroicons/react/24/outline"
import { useState, useEffect } from "react"
import { useAuth } from "@/lib/auth"

const navigation = [
  { name: "Dashboard", href: "/shared", icon: HomeIcon },
  { name: "Jobs", href: "/staff/jobs", icon: BriefcaseIcon },
  { name: "Employees", href: "/staff/employee", icon: UsersIcon },
  { name: "Departments", href: "/staff/departments", icon: BuildingOfficeIcon },
  { name: "Applicants", href: "/staff/applicants", icon: UserGroupIcon },
]

export function Sidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const { logout, user } = useAuth()

  // Close mobile menu on route change
  useEffect(() => {
    setIsMobileMenuOpen(false)
  }, [pathname])

  const handleLogout = async () => {
    await logout()
  }

  return (
    <>
      {/* Mobile menu button */}
      <button
        type="button"
        className="fixed top-4 left-4 z-50 rounded-md p-2 text-gray-700 lg:hidden hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-primary"
        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
      >
        <span className="sr-only">Open sidebar</span>
        {!isMobileMenuOpen && (
          <Bars3Icon className="h-6 w-6" aria-hidden="true" />
        )}
      </button>

      {/* Backdrop */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 z-30 bg-gray-600 bg-opacity-75 transition-opacity lg:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={cn(
        "fixed inset-y-0 z-40 flex w-72 flex-col transform transition-transform duration-300 ease-in-out lg:translate-x-0",
        isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="flex grow flex-col gap-y-5 overflow-y-auto border-r border-border bg-background px-6 pb-4">
          <div className="flex h-16 shrink-0 items-center justify-between">
            <Link href="/shared">
              <h1 className="text-2xl font-bold text-primary">JobPortal</h1>
            </Link>
            {/* Close button moved to right side */}
            {isMobileMenuOpen && (
              <button
                type="button"
                className="rounded-md p-2 text-gray-700 lg:hidden hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-primary"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <XMarkIcon className="h-6 w-6" aria-hidden="true" />
              </button>
            )}
          </div>
          <nav className="flex flex-1 flex-col">
            <ul role="list" className="flex flex-1 flex-col">
              <li>
                <ul role="list" className="-mx-2 space-y-1">
                  {navigation.map((item) => {
                    const isActive = pathname.startsWith(item.href)
                    return (
                      <li key={item.name}>
                        <Link
                          href={item.href}
                          className={cn(
                            isActive
                              ? "bg-primary text-primary-foreground"
                              : "text-foreground hover:bg-muted",
                            "group flex gap-x-3 rounded-md p-2 text-sm font-semibold leading-6"
                          )}
                        >
                          <item.icon
                            className={cn(
                              "h-6 w-6 shrink-0",
                              isActive
                                ? "text-primary-foreground"
                                : "text-muted-foreground group-hover:text-foreground"
                            )}
                            aria-hidden="true"
                          />
                          {item.name}
                        </Link>
                      </li>
                    )
                  })}
                </ul>
              </li>


              <li className="mt-auto border-t border-border pt-4">
                <div className="flex items-center gap-3 px-2 py-3 rounded-md">
                  <div className="h-8 w-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground">
                    <span className="text-sm font-medium">
                      {user?.email?.[0]?.toUpperCase() || "?"}
                    </span>
                  </div>
                  <div className="flex flex-col">
                    <p className="text-sm font-medium text-foreground truncate">
                      {user?.fullName?.split(" ")[0] || user?.email}
                    </p>
                    <p className="text-xs text-muted-foreground capitalize">
                      {user?.role || "User"}
                    </p>
                  </div>
                </div>

                <ul className="space-y-1">
                  <li>
                    <Link
                      href="/admin/setting"
                      className="group flex gap-x-3 rounded-md p-2 text-sm font-semibold leading-6 text-foreground hover:bg-muted"
                    >
                      <Cog6ToothIcon
                        className="h-6 w-6 shrink-0 text-muted-foreground group-hover:text-foreground"
                        aria-hidden="true"
                      />
                      Settings
                    </Link>
                  </li>
                  <li>
                    <button
                      onClick={handleLogout}
                      className="group flex w-full gap-x-3 rounded-md p-2 text-sm font-semibold leading-6 text-foreground hover:bg-muted"
                    >
                      <ArrowLeftIcon
                        className="h-6 w-6 shrink-0 text-muted-foreground group-hover:text-foreground"
                        aria-hidden="true"
                      />
                      Logout
                    </button>
                  </li>
                </ul>
              </li>





            </ul>
          </nav>
        </div>
      </div>
    </>
  )
}