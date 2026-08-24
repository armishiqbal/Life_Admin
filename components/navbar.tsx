"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  Layers, 
  UploadCloud, 
  Archive, 
  TrendingUp, 
  Calendar as CalendarIcon, 
  Users,
  User, 
  Plus, 
  ArrowRight,
  LogIn,
  LogOut
} from "lucide-react";
import { cn } from "@/lib/utils";
import Logo from "./logo";
import NotificationCenter from "./notification-center";
import SignInModal from "./sign-in-modal";
import { Obligation } from "@/lib/types";
import { StoreManager } from "@/lib/db";
import { AuthManager, UserSession } from "@/lib/auth";
import { INITIAL_OBLIGATIONS } from "@/lib/sample-data";

export default function Navbar() {
  const pathname = usePathname();
  const [obligations, setObligations] = useState<Obligation[]>(INITIAL_OBLIGATIONS);
  const [session, setSession] = useState<UserSession | null>(null);
  const [isSignInOpen, setIsSignInOpen] = useState(false);

  useEffect(() => {
    setObligations(StoreManager.getObligations());
    setSession(AuthManager.getSession());

    const handleUpdate = () => {
      setObligations(StoreManager.getObligations());
    };

    const handleAuthUpdate = () => {
      setSession(AuthManager.getSession());
    };

    window.addEventListener("life-admin-data-updated", handleUpdate);
    window.addEventListener("life-admin-auth-updated", handleAuthUpdate);
    return () => {
      window.removeEventListener("life-admin-data-updated", handleUpdate);
      window.removeEventListener("life-admin-auth-updated", handleAuthUpdate);
    };
  }, []);

  const navItems = [
    { label: "Console", href: "/", icon: Layers },
    { label: "Calendar", href: "/calendar", icon: CalendarIcon },
    { label: "Upload Documents", href: "/upload", icon: UploadCloud },
    { label: "Broadcast", href: "/broadcast", icon: Users },
    { label: "Vault", href: "/vault", icon: Archive },
    { label: "Radar", href: "/analytics", icon: TrendingUp },
  ];

  return (
    <header className="sticky top-0 z-50 bg-warm-canvas/90 backdrop-blur-md border-b border-hairline">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Left: Stable Audio Brand Logo */}
          <Link href="/" className="flex items-center">
            <Logo />
          </Link>

          {/* Center: Toggle Group (9999px Pills: Active #27262b, Inactive transparent) */}
          <nav className="hidden md:flex items-center gap-1 p-1 rounded-full bg-pure-paper border border-hairline">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all",
                    isActive
                      ? "bg-ink-stone text-white shadow-sm"
                      : "text-charcoal hover:bg-warm-canvas"
                  )}
                >
                  <Icon className={cn("w-3.5 h-3.5", isActive ? "text-lime-signal" : "text-ash")} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right: Notifications + Amber CTA + Auth / Profile */}
          <div className="flex items-center gap-2.5">
            {/* Notification Bell */}
            <NotificationCenter obligations={obligations} />

            {/* Amber CTA Button */}
            <Link
              href="/upload"
              className="btn-stable-amber text-xs py-1.5 px-4"
            >
              <Plus className="w-3.5 h-3.5 text-charcoal" />
              <span>Upload Documents</span>
            </Link>

            {/* User Authentication Pill / Profile */}
            {session ? (
              <div className="flex items-center gap-1.5">
                <Link
                  href="/profile"
                  className={cn(
                    "btn-stable-ghost text-xs py-1.5 px-3 font-mono",
                    pathname === "/profile" && "bg-ink-stone text-white border-ink-stone"
                  )}
                  title={`Logged in as ${session.email}`}
                >
                  <User className="w-3.5 h-3.5 text-lime-600" />
                  <span className="truncate max-w-[110px]">{session.name || session.email.split("@")[0]}</span>
                </Link>

                <button
                  onClick={() => AuthManager.clearSession()}
                  className="p-2 rounded-full text-ash hover:text-rose-600 hover:bg-pure-paper transition-colors"
                  title="Sign Out"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setIsSignInOpen(true)}
                  className="btn-stable-ghost text-xs py-1.5 px-3.5"
                >
                  <LogIn className="w-3.5 h-3.5 text-charcoal" />
                  <span>Sign In</span>
                </button>

                <Link
                  href="/profile"
                  className={cn(
                    "p-2 rounded-full border border-hairline bg-pure-paper text-charcoal hover:border-charcoal transition-colors",
                    pathname === "/profile" && "bg-ink-stone text-white border-ink-stone"
                  )}
                  title="Profile Settings"
                >
                  <User className="w-3.5 h-3.5" />
                </Link>
              </div>
            )}
          </div>

        </div>
      </div>

      {/* Sign In Modal */}
      <SignInModal
        isOpen={isSignInOpen}
        onClose={() => setIsSignInOpen(false)}
      />

    </header>
  );
}
