"use client";

import { useState } from "react";
import Link from "next/link";
import { X, Trash2, ExternalLink, BookmarkCheck } from "lucide-react";
import type { WatchlistItem } from "@/contexts/WatchlistContext";

interface KeepInMindPanelProps {
  isOpen: boolean;
  onClose: () => void;
  items: WatchlistItem[];
  onRemove: (id: string) => void;
}

function daysUntil(dateStr?: string): number {
  if (!dateStr) return 999;
  const now = new Date();
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return 999;
  return Math.ceil((d.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

function formatINR(amount: number): string {
  if (amount >= 100000) {
    const lakhs = amount / 100000;
    return `₹${lakhs % 1 === 0 ? lakhs.toFixed(0) : lakhs.toFixed(1)}L`;
  }
  if (amount >= 1000) {
    const thousands = amount / 1000;
    return `₹${thousands % 1 === 0 ? thousands.toFixed(0) : thousands.toFixed(1)}K`;
  }
  return `₹${amount.toLocaleString("en-IN")}`;
}

export default function KeepInMindPanel({ isOpen, onClose, items, onRemove }: KeepInMindPanelProps) {
  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          style={{
            position: "fixed", inset: 0, background: "rgba(13,27,42,0.45)",
            zIndex: 1000, backdropFilter: "blur(2px)",
          }}
        />
      )}

      {/* Drawer */}
      <div style={{
        position: "fixed", top: 0, right: 0, width: "min(440px, 95vw)",
        height: "100vh", background: "#fff",
        boxShadow: "-8px 0 32px rgba(13,27,42,0.15)",
        zIndex: 1001, display: "flex", flexDirection: "column",
        transform: isOpen ? "translateX(0)" : "translateX(100%)",
        transition: "transform .35s cubic-bezier(0.16,1,0.3,1)",
        overflow: "hidden",
      }}>
        {/* Header */}
        <div style={{ background: "linear-gradient(135deg, #1e40af 0%, #4f46e5 100%)", padding: "20px 24px", display: "flex", alignItems: "center", gap: 12, flexShrink: 0 }}>
          <div style={{ width: 40, height: 40, borderRadius: 12, background: "rgba(255,255,255,0.15)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <BookmarkCheck size={22} color="#fff" />
          </div>
          <div style={{ flex: 1, color: "#fff" }}>
            <div style={{ fontSize: 17, fontWeight: 800, letterSpacing: "-0.3px" }}>Saved Scholarships</div>
            <div style={{ fontSize: 12, opacity: 0.8, fontWeight: 600, marginTop: 2 }}>{items.length} scholarship{items.length !== 1 ? "s" : ""} saved</div>
          </div>
          <button onClick={onClose} style={{ background: "rgba(255,255,255,0.15)", border: "none", cursor: "pointer", borderRadius: "50%", width: 34, height: 34, display: "flex", alignItems: "center", justifyContent: "center", color: "#fff" }} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        {/* Content */}
        <div style={{ flex: 1, overflowY: "auto", padding: "16px" }}>
          {items.length === 0 ? (
            <div style={{ textAlign: "center", padding: "60px 24px", color: "#94a3b8" }}>
              <BookmarkCheck size={48} color="#e2e8f0" style={{ margin: "0 auto 16px" }} />
              <div style={{ fontSize: 16, fontWeight: 800, color: "#475569", marginBottom: 8 }}>No saved scholarships</div>
              <div style={{ fontSize: 14, lineHeight: 1.6 }}>Browse scholarships and click the bookmark icon to save them here for quick access.</div>
              <Link href="/browse" onClick={onClose} style={{ display: "inline-block", marginTop: 20, padding: "10px 24px", background: "#1e40af", color: "#fff", borderRadius: 8, textDecoration: "none", fontWeight: 700, fontSize: 14 }}>
                Browse Scholarships
              </Link>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {items.map((s) => {
                const days = daysUntil(s.deadline);
                const isUrgent = days > 0 && days <= 14;
                return (
                  <div key={s.id} style={{
                    border: "1px solid #e2e8f0",
                    borderRadius: 12, padding: "16px", position: "relative",
                    background: isUrgent ? "#fffbeb" : "#fff",
                    borderColor: isUrgent ? "#fcd34d" : "#e2e8f0",
                  }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
                      <div style={{ flex: 1, paddingRight: 16 }}>
                        <div style={{ fontSize: 20, marginBottom: 4 }}>{s.emoji || "🎓"}</div>
                        <h4 style={{ fontSize: 14, fontWeight: 700, color: "#1e293b", marginBottom: 4, lineHeight: 1.4 }}>{s.name}</h4>
                        <div style={{ fontSize: 12, color: "#64748b", fontWeight: 600 }}>{s.provider}</div>
                      </div>
                      {s.amount && s.amount > 0 && (
                        <div style={{ fontSize: 14, fontWeight: 800, color: "#1e40af", whiteSpace: "nowrap" }}>
                          {formatINR(s.amount)}
                        </div>
                      )}
                    </div>

                    <div style={{ fontSize: 12, color: isUrgent ? "#d97706" : "#64748b", fontWeight: 700, marginBottom: 12 }}>
                      {days > 0 ? `Closes in ${days} days` : days === 0 ? "Closes today!" : "Deadline passed"}
                    </div>

                    <div style={{ display: "flex", gap: 8 }}>
                      {s.apply_url && (
                        <a href={s.apply_url} target="_blank" rel="noopener noreferrer"
                          style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 6, padding: "8px 12px", borderRadius: 8, border: "1px solid #e2e8f0", background: "#f8fafc", color: "#475569", textDecoration: "none", fontSize: 13, fontWeight: 700 }}>
                          Apply <ExternalLink size={12} />
                        </a>
                      )}
                      <Link href={`/scholarship/${s.id}`} onClick={onClose}
                        style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 6, padding: "8px 12px", borderRadius: 8, border: "1px solid #e2e8f0", background: "#f8fafc", color: "#475569", textDecoration: "none", fontSize: 13, fontWeight: 700 }}>
                        Details
                      </Link>
                      <button onClick={() => onRemove(s.id)}
                        style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: "8px 12px", borderRadius: 8, border: "1px solid #fee2e2", background: "#fef2f2", color: "#ef4444", cursor: "pointer", fontSize: 13, fontWeight: 700 }}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
