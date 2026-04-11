"use client";

import { useState } from "react";
import Link from "next/link";
import { GraduationCap, Eye, EyeOff, Loader2, CheckCircle2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function SignupPage() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (fullName.trim().length < 2) {
      setError("Please enter your full name.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    setLoading(true);
    setError("");

    const supabase = createClient();
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName.trim() },
        emailRedirectTo: `${location.origin}/onboarding`,
      },
    });

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    setSuccess(true);
    setLoading(false);
  }

  // Success screen
  if (success) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#0f172a",
          padding: 24,
        }}
      >
        <div
          style={{
            textAlign: "center",
            maxWidth: 420,
            background: "#1e293b",
            border: "1px solid #334155",
            borderRadius: 16,
            padding: "48px 36px",
          }}
        >
          <CheckCircle2
            size={52}
            color="#22c55e"
            style={{ margin: "0 auto 20px" }}
          />
          <h2
            style={{
              fontSize: 22,
              fontWeight: 800,
              marginBottom: 12,
              color: "#f1f5f9",
            }}
          >
            Check your email!
          </h2>
          <p style={{ color: "#94a3b8", lineHeight: 1.6 }}>
            We sent a confirmation link to{" "}
            <strong style={{ color: "#f1f5f9" }}>{email}</strong>.
            <br />
            Click it to activate your account and complete setup.
          </p>
          <Link
            href="/login"
            style={{
              display: "inline-block",
              marginTop: 28,
              padding: "10px 24px",
              background: "#3b82f6",
              color: "#fff",
              borderRadius: 8,
              textDecoration: "none",
              fontWeight: 700,
            }}
          >
            Go to Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#0f172a",
        padding: 24,
      }}
    >
      <div style={{ width: "100%", maxWidth: 420 }}>
        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: 36 }}>
          <div
            style={{
              width: 56,
              height: 56,
              background: "linear-gradient(135deg,#3b82f6,#6366f1)",
              borderRadius: 16,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 14px",
            }}
          >
            <GraduationCap size={28} color="#fff" />
          </div>
          <h1
            style={{
              fontSize: 26,
              fontWeight: 800,
              color: "#f1f5f9",
              marginBottom: 6,
            }}
          >
            Create your account
          </h1>
          <p style={{ color: "#64748b" }}>Free forever. No credit card needed.</p>
        </div>

        {/* Card */}
        <div
          style={{
            background: "#1e293b",
            border: "1px solid #334155",
            borderRadius: 16,
            padding: "36px 32px",
          }}
        >
          <form onSubmit={handleSubmit}>
            {/* Full Name */}
            <div style={{ marginBottom: 18 }}>
              <label
                style={{
                  display: "block",
                  fontSize: 12,
                  fontWeight: 700,
                  color: "#94a3b8",
                  marginBottom: 6,
                  textTransform: "uppercase",
                  letterSpacing: "0.5px",
                }}
              >
                Full Name
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Arjun Kumar Singh"
                style={{
                  width: "100%",
                  padding: "11px 14px",
                  borderRadius: 8,
                  border: "1.5px solid #334155",
                  fontSize: 15,
                  outline: "none",
                  boxSizing: "border-box",
                  background: "#0f172a",
                  color: "#f1f5f9",
                }}
              />
            </div>

            {/* Email */}
            <div style={{ marginBottom: 18 }}>
              <label
                style={{
                  display: "block",
                  fontSize: 12,
                  fontWeight: 700,
                  color: "#94a3b8",
                  marginBottom: 6,
                  textTransform: "uppercase",
                  letterSpacing: "0.5px",
                }}
              >
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                style={{
                  width: "100%",
                  padding: "11px 14px",
                  borderRadius: 8,
                  border: "1.5px solid #334155",
                  fontSize: 15,
                  outline: "none",
                  boxSizing: "border-box",
                  background: "#0f172a",
                  color: "#f1f5f9",
                }}
              />
            </div>

            {/* Password */}
            <div style={{ marginBottom: 26 }}>
              <label
                style={{
                  display: "block",
                  fontSize: 12,
                  fontWeight: 700,
                  color: "#94a3b8",
                  marginBottom: 6,
                  textTransform: "uppercase",
                  letterSpacing: "0.5px",
                }}
              >
                Password
              </label>
              <div style={{ position: "relative" }}>
                <input
                  type={showPw ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 8 characters"
                  style={{
                    width: "100%",
                    padding: "11px 44px 11px 14px",
                    borderRadius: 8,
                    border: "1.5px solid #334155",
                    fontSize: 15,
                    outline: "none",
                    boxSizing: "border-box",
                    background: "#0f172a",
                    color: "#f1f5f9",
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPw((p) => !p)}
                  style={{
                    position: "absolute",
                    right: 12,
                    top: "50%",
                    transform: "translateY(-50%)",
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    color: "#64748b",
                    padding: 2,
                    display: "flex",
                  }}
                >
                  {showPw ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
              {password.length > 0 && password.length < 8 && (
                <p style={{ fontSize: 12, color: "#f87171", marginTop: 5 }}>
                  {8 - password.length} more character
                  {8 - password.length !== 1 ? "s" : ""} needed
                </p>
              )}
            </div>

            {/* Error */}
            {error && (
              <div
                style={{
                  background: "#450a0a",
                  border: "1px solid #ef4444",
                  borderRadius: 8,
                  padding: "10px 14px",
                  fontSize: 14,
                  color: "#fca5a5",
                  marginBottom: 18,
                  fontWeight: 600,
                }}
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              style={{
                width: "100%",
                padding: "12px 0",
                background: "#3b82f6",
                color: "#fff",
                border: "none",
                borderRadius: 8,
                fontSize: 15,
                fontWeight: 700,
                cursor: loading ? "default" : "pointer",
                opacity: loading ? 0.75 : 1,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
              }}
            >
              {loading ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Creating account…
                </>
              ) : (
                "Create Free Account"
              )}
            </button>
          </form>

          <div
            style={{
              borderTop: "1px solid #334155",
              marginTop: 24,
              paddingTop: 20,
              textAlign: "center",
            }}
          >
            <p style={{ fontSize: 14, color: "#64748b" }}>
              Already have an account?{" "}
              <Link href="/login" style={{ color: "#3b82f6", fontWeight: 700 }}>
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
