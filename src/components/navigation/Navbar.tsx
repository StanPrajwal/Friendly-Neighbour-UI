"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Image from "next/image";
import {
  Trophy,
  Medal,
  Compass,
  MapPin,
  User as UserIcon,
  LogIn,
  LogOut,
  Flame,
  PlusCircle,
  Shield,
  Users,
  Activity,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { Badge } from "@/components/ui/Badge";
import { NotificationBell } from "@/components/notifications/NotificationBell";
import { BetaFeedbackModal } from "@/components/feedback/BetaFeedbackModal";

export const Navbar: React.FC = () => {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  const navItems = [
    { label: "Home", href: "/", icon: Flame },
    { label: "Teams", href: "/teams", icon: Users },
    { label: "Matches", href: "/matches", icon: Trophy },
    { label: "Tournaments", href: "/tournaments", icon: Medal },
    { label: "Venues", href: "/venues", icon: MapPin },
    { label: "Profile", href: "/profile", icon: UserIcon },
    ...(user?.role === "ADMIN" ? [{ label: "Monitor", href: "/admin/monitoring", icon: Activity }] : []),
  ];

  const isAuthPage = pathname.startsWith("/login") || pathname.startsWith("/register");

  return (
    <>
      {/* Top Header for Desktop & Mobile */}
      <header className="sticky top-0 z-40 w-full border-b border-zinc-800 bg-zinc-950/80 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="relative w-9 h-9 rounded-xl overflow-hidden shadow-md group-hover:scale-105 transition-transform">
              <Image
                src="/icon-192.png"
                alt="Friendly Neighbour Logo"
                fill
                sizes="36px"
                className="object-cover"
                priority
              />
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-base tracking-tight text-zinc-100 flex items-center gap-1.5 whitespace-nowrap">
                Friendly Neighbour
              </span>
              <span className="text-[10px] text-emerald-400 font-semibold tracking-wider uppercase -mt-0.5 whitespace-nowrap">
                Sports Community
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  title={item.label}
                  aria-label={item.label}
                  className={`flex items-center gap-2 px-2.5 xl:px-3.5 py-2 rounded-xl text-sm font-medium transition-colors ${
                    isActive
                      ? "text-emerald-400 bg-emerald-950/40 border border-emerald-800/40"
                      : "text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {/* Icons only below 1280px, where five labels don't fit beside the account controls */}
                  <span className="hidden xl:inline">{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Auth Actions (Desktop) */}
          <div className="flex items-center gap-2 sm:gap-3">
            <BetaFeedbackModal />
            {user ? (
              <div className="flex items-center gap-2 sm:gap-3">
                <NotificationBell />
                <Link
                  href="/profile"
                  className="hidden md:flex items-center gap-2.5 p-1.5 pr-3 rounded-full bg-zinc-900 border border-zinc-800 hover:border-zinc-700 transition-colors"
                >
                  <div className="w-7 h-7 rounded-full bg-emerald-600/30 text-emerald-400 font-bold text-xs flex items-center justify-center">
                    {user.full_name.charAt(0)}
                  </div>
                  <span className="hidden 2xl:inline text-xs font-medium text-zinc-200 whitespace-nowrap">{user.full_name}</span>
                  <span className="hidden 2xl:inline-flex">
                    <Badge variant={user.role === "CAPTAIN" ? "captain" : "player"}>
                      {user.role}
                    </Badge>
                  </span>
                </Link>
                <button
                  onClick={logout}
                  title="Logout"
                  className="hidden md:block p-2 text-zinc-400 hover:text-red-400 hover:bg-zinc-900 rounded-xl transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : !isAuthPage ? (
              <div className="hidden md:flex items-center gap-2">
                <Link
                  href="/login"
                  className="px-3.5 py-2 rounded-xl text-sm font-medium text-zinc-300 hover:text-white hover:bg-zinc-900 transition-colors"
                >
                  Log In
                </Link>
                <Link
                  href="/register"
                  className="px-4 py-2 rounded-xl text-sm font-semibold bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm transition-all"
                >
                  Join Community
                </Link>
              </div>
            ) : null}
          </div>
        </div>
      </header>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-zinc-800 bg-zinc-950/95 backdrop-blur-lg px-2 py-2 safe-area-bottom">
        <div className="flex items-center justify-around">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center justify-center py-1 px-3 rounded-xl transition-all ${
                  isActive
                    ? "text-emerald-400 font-semibold"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? "scale-110" : ""}`} />
                <span className="text-[10px] mt-1">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
};
