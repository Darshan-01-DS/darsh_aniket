"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect, useRef } from "react";
import {
  Menu,
  X,
  Sparkles,
  GraduationCap,
  Home,
  Search,
  FileText,
  FolderOpen,
  User,
  ChevronDown,
  LogOut,
  BookmarkCheck,
  Loader2,
} from "lucide-react";
import { useWatchlist } from "@/contexts/WatchlistContext";
import { createClient } from "@/lib/supabase/client";
import { signOut } from "@/app/actions/auth";
import KeepInMindPanel from "@/components/nav/KeepInMindPanel";
import type { User as SupabaseUser } from "@supabase/supabase-js";

const NAV_LINKS = [
  { href: "/home", label: "Home", icon: Home },
  { href: "/browse", label: "Browse", icon: Search },
  { href: "/ai-agents", label: "AI Agents", icon: Sparkles, highlight: true },
  { href: "/match", label: "AI Match", icon: Sparkles },
  { href: "/applications", label: "Applications", icon: FileText },
  { href: "/documents", label: "Documents", icon: FolderOpen },
];

export default function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [watchlistOpen, setWatchlistOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [user, setUser] = useState<SupabaseUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const { count: watchlistCount, watchlist, removeFromWatchlist } = useWatchlist();

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user);
      setAuthLoading(false);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_, session) => {
      setUser(session?.user ?? null);
    });
    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node))
        setDropdownOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const displayName =
    (user?.user_metadata?.full_name as string | undefined)?.split(" ")[0] ||
    user?.email?.split("@")[0] ||
    "Account";

  const initials =
    (user?.user_metadata?.full_name as string | undefined)
      ?.split(" ")
      .map((n: string) => n[0])
      .slice(0, 2)
      .join("")
      .toUpperCase() || displayName.charAt(0).toUpperCase();

  return (
    <>
      <header
        style={{
          position: "sticky",
          top: 0,
          zIndex: 50,
          background: "rgba(255,255,255,0.96)",
          borderBottom: "1px solid var(--border-light, #e2e8f0)",
          height: 64,
          display: "flex",
          alignItems: "center",
          backdropFilter: "blur(12px)",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            width: "100%",
            maxWidth: 1280,
            margin: "0 auto",
            padding: "0 24px",
          }}
        >
          {/* Logo */}
          <Link
            href="/home"
            style={{ textDecoration: "none", display: "flex", alignItems: "center", gap: 10 }}
          >
            <div
              style={{
                width: 36, height: 36,
                background: "linear-gradient(135deg, #1e40af 0%, #4f46e5 100%)",
                borderRadius: 10, display: "flex", alignItems: "center",
                justifyContent: "center", boxShadow: "0 2px 8px rgba(30,64,175,0.25)",
              }}
            >
              <GraduationCap size={20} color="#fff" />
            </div>
            <div>
              <div style={{ fontSize: 16, fontWeight: 800, color: "#1e40af", letterSpacing: "-0.3px" }}>Scholar</div>
              <div style={{ fontSize: 10, fontWeight: 700, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.5px" }}>Hunter</div>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav style={{ display: "flex", alignItems: "center", gap: 4, flex: 1, justifyContent: "center", margin: "0 24px" }}>
            {NAV_LINKS.map(({ href, label, icon: Icon, highlight }) => {
              const active = pathname.startsWith(href);
              return (
                <Link
                  key={href} href={href}
                  style={{
                    display: "flex", alignItems: "center", gap: 6,
                    padding: "6px 12px", borderRadius: 8, textDecoration: "none",
                    fontSize: 13.5, fontWeight: active ? 800 : 600,
                    color: active ? "#1e40af" : highlight ? "#4f46e5" : "#475569",
                    background: active ? "#eff6ff" : "transparent",
                  }}
                >
                  <Icon size={14} />
                  {label}
                  {highlight && !active && (
                    <span style={{ fontSize: 9, fontWeight: 800, background: "#4f46e5", color: "#fff", borderRadius: 4, padding: "1px 5px", textTransform: "uppercase" }}>
                      AI
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right Side */}
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginLeft: "auto" }}>
            {/* Watchlist Button */}
            <button
              onClick={() => setWatchlistOpen(true)}
              style={{
                position: "relative", display: "flex", alignItems: "center", gap: 6,
                padding: "6px 12px", borderRadius: 8,
                border: "1px solid #e2e8f0", background: "#f8fafc",
                color: "#475569", fontSize: 13, fontWeight: 700, cursor: "pointer",
              }}
            >
              <BookmarkCheck size={15} />
              Saved
              {watchlistCount > 0 && (
                <span style={{
                  position: "absolute", top: -6, right: -6,
                  background: "#1e40af", color: "#fff", borderRadius: "50%",
                  width: 18, height: 18, fontSize: 11, fontWeight: 800,
                  display: "flex", alignItems: "center", justifyContent: "center",
                }}>
                  {watchlistCount}
                </span>
              )}
            </button>

            {/* Auth Area */}
            {authLoading ? (
              <Loader2 size={18} color="#94a3b8" className="animate-spin" />
            ) : user ? (
              <div ref={dropdownRef} style={{ position: "relative" }}>
                <button
                  onClick={() => setDropdownOpen((p) => !p)}
                  style={{
                    display: "flex", alignItems: "center", gap: 8,
                    background: "#f8fafc", border: "1px solid #e2e8f0",
                    borderRadius: 999, padding: "5px 10px 5px 5px", cursor: "pointer",
                  }}
                >
                  <div style={{
                    width: 28, height: 28, borderRadius: "50%",
                    background: "linear-gradient(135deg,#1e40af,#4f46e5)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    color: "#fff", fontSize: 11, fontWeight: 800,
                  }}>
                    {initials}
                  </div>
                  <span style={{ fontSize: 13, fontWeight: 700, color: "#1e293b", maxWidth: 80, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {displayName}
                  </span>
                  <ChevronDown size={13} color="#94a3b8" style={{ transform: dropdownOpen ? "rotate(180deg)" : "none", transition: "transform 0.2s" }} />
                </button>

                {dropdownOpen && (
                  <div style={{
                    position: "absolute", right: 0, top: "calc(100% + 8px)",
                    background: "#fff", border: "1px solid #e2e8f0",
                    borderRadius: 12, minWidth: 200,
                    boxShadow: "0 8px 32px rgba(0,0,0,0.12)", zIndex: 200, overflow: "hidden",
                  }}>
                    <div style={{ padding: "12px 16px", borderBottom: "1px solid #f1f5f9", background: "#f8fafc" }}>
                      <div style={{ fontSize: 13, fontWeight: 800, color: "#1e293b" }}>{user.user_metadata?.full_name || displayName}</div>
                      <div style={{ fontSize: 12, color: "#94a3b8", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{user.email}</div>
                    </div>
                    <Link href="/profile" onClick={() => setDropdownOpen(false)}
                      style={{ display: "flex", alignItems: "center", gap: 10, padding: "11px 16px", color: "#1e293b", textDecoration: "none", fontSize: 14, fontWeight: 600 }}>
                      <User size={15} color="#94a3b8" /> My Profile
                    </Link>
                    <div style={{ borderTop: "1px solid #f1f5f9" }} />
                    <form action={signOut}>
                      <button type="submit" style={{
                        display: "flex", alignItems: "center", gap: 10,
                        padding: "11px 16px", color: "#ef4444", background: "none",
                        border: "none", cursor: "pointer", fontSize: 14, fontWeight: 700, width: "100%",
                      }}>
                        <LogOut size={15} /> Sign Out
                      </button>
                    </form>
                  </div>
                )}
              </div>
            ) : (
              <div style={{ display: "flex", gap: 8 }}>
                <Link href="/login" style={{ padding: "7px 14px", borderRadius: 8, border: "1px solid #e2e8f0", color: "#475569", textDecoration: "none", fontSize: 13, fontWeight: 700 }}>
                  Sign In
                </Link>
                <Link href="/signup" style={{ padding: "7px 16px", borderRadius: 8, background: "#1e40af", color: "#fff", textDecoration: "none", fontSize: 13, fontWeight: 700 }}>
                  Sign Up
                </Link>
              </div>
            )}

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileOpen((p) => !p)}
              style={{ display: "none", background: "none", border: "none", cursor: "pointer", padding: 6 }}
              className="mobile-menu-btn"
            >
              {mobileOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Menu Overlay */}
      {mobileOpen && (
        <div style={{
          position: "fixed", inset: "64px 0 0 0",
          background: "#fff", zIndex: 90,
          padding: 24, display: "flex", flexDirection: "column", gap: 8, overflowY: "auto",
        }}>
          {NAV_LINKS.map(({ href, label, icon: Icon }) => {
            const active = pathname.startsWith(href);
            return (
              <Link key={href} href={href} onClick={() => setMobileOpen(false)}
                style={{
                  display: "flex", alignItems: "center", gap: 12,
                  padding: "12px 16px", borderRadius: 10, textDecoration: "none",
                  fontSize: 16, fontWeight: active ? 800 : 600,
                  color: active ? "#1e40af" : "#1e293b",
                  background: active ? "#eff6ff" : "transparent",
                }}>
                <Icon size={18} /> {label}
              </Link>
            );
          })}
          <div style={{ borderTop: "1px solid #f1f5f9", marginTop: 8, paddingTop: 16 }}>
            {user ? (
              <form action={signOut}>
                <button type="submit" style={{
                  display: "flex", alignItems: "center", gap: 12,
                  padding: "12px 16px", borderRadius: 10,
                  width: "100%", background: "none", border: "none",
                  cursor: "pointer", fontSize: 16, fontWeight: 700, color: "#ef4444",
                }}>
                  <LogOut size={18} /> Sign Out
                </button>
              </form>
            ) : (
              <>
                <Link href="/login" onClick={() => setMobileOpen(false)} style={{ display: "flex", alignItems: "center", padding: "12px 16px", borderRadius: 10, textDecoration: "none", fontSize: 16, fontWeight: 600, color: "#1e293b" }}>
                  Sign In
                </Link>
                <Link href="/signup" onClick={() => setMobileOpen(false)} style={{ display: "flex", alignItems: "center", padding: "12px 16px", borderRadius: 10, textDecoration: "none", fontSize: 16, fontWeight: 700, color: "#1e40af", background: "#eff6ff" }}>
                  Create Free Account
                </Link>
              </>
            )}
          </div>
        </div>
      )}

      {/* Watchlist Slide-in Panel */}
      <KeepInMindPanel
        isOpen={watchlistOpen}
        onClose={() => setWatchlistOpen(false)}
        items={watchlist}
        onRemove={removeFromWatchlist}
      />
    </>
  );
}
