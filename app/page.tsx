"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { GraduationCap, ArrowRight, CheckCircle2, ShieldCheck, Zap, Users, Search, Mail, Lock, Eye, EyeOff } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function LandingPage() {
  const router = useRouter();
  
  // Check if already logged in
  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user) router.replace("/home");
    });
  }, [router]);

  // Profile Builder State
  const [profileStep, setProfileStep] = useState<1 | 2 | 3 | "auth">(1);
  const [course, setCourse] = useState("");
  const [category, setCategory] = useState("");
  const [stateName, setStateName] = useState("");
  const [income, setIncome] = useState(0);

  // Auth State
  const [authMode, setAuthMode] = useState<"signup" | "login">("signup");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  // Stats Counters
  function useCounter(end: number, duration: number = 2000) {
    const [count, setCount] = useState(0);
    useEffect(() => {
      let startTimestamp: number | null = null;
      const step = (timestamp: number) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        setCount(Math.floor(progress * end));
        if (progress < 1) {
          window.requestAnimationFrame(step);
        }
      };
      window.requestAnimationFrame(step);
    }, [end, duration]);
    return count;
  }

  const actSchols = useCounter(8400);
  const actVal = useCounter(2200);
  const actAcc = useCounter(94);
  const actSecs = useCounter(47);

  async function handleAuth() {
    if (!email || !password) {
      setError("Please fill in all fields");
      return;
    }
    setError("");
    setLoading(true);
    
    const supabase = createClient();
    
    if (authMode === "signup") {
      if (!fullName) {
        setError("Please enter your full name");
        setLoading(false);
        return;
      }
      const { error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: fullName } },
      });
      if (signUpError) {
        setError(signUpError.message);
        setLoading(false);
        return;
      }
    } else {
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (signInError) {
        setError(signInError.message);
        setLoading(false);
        return;
      }
    }
    
    setSuccess(true);
    setLoading(false);
    setTimeout(() => {
      router.push("/home");
    }, 800);
  }

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      {/* ── Hero Section ── */}
      <section style={{ background: "var(--bg-base)", padding: "0 24px", position: "relative", overflow: "hidden" }}>
        
        {/* Navbar-like branding for hero */}
        <div style={{ maxWidth: 1180, margin: "24px auto", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 38, height: 38, background: "var(--brand)", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <GraduationCap size={20} color="#fff" strokeWidth={2.2} />
            </div>
            <div>
              <div style={{ fontSize: 18, fontWeight: 800, color: "var(--text-primary)", letterSpacing: "-.4px" }}>ScholarArth</div>
            </div>
          </div>
          <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
            <Link href="/login" className="btn btn-ghost" style={{ fontSize: 13, fontWeight: 700 }}>Log In</Link>
            <Link href="/signup" className="btn btn-primary" style={{ fontSize: 13 }}>Sign Up Free</Link>
          </div>
        </div>

        <div style={{ maxWidth: 1180, margin: "40px auto 100px", display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: 64, alignItems: "center", minHeight: "75vh" }}>

          {/* Left: Hero Text */}
          <div style={{ paddingRight: 32 }}>
            <div style={{ fontSize: 12.5, fontWeight: 700, color: "var(--text-muted)", marginBottom: 24, display: "flex", alignItems: "center", gap: 8, letterSpacing: ".5px" }}>
               Used by students applying to NSP · MahaDBT · Buddy4Study
            </div>

            {/* Eyebrow pill */}
            <div style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "var(--success-bg)", border: "1px solid var(--success-border)", borderRadius: 100, padding: "5px 13px", marginBottom: 24 }}>
              <span className="animate-pulse-dot" style={{ width: 7, height: 7, borderRadius: "50%", background: "var(--success)", display: "inline-block", flexShrink: 0 }} />
              <span style={{ fontSize: 12, fontWeight: 700, color: "var(--success)" }}>Live: 8,400+ scholarships updated daily</span>
            </div>

            {/* h1 */}
            <h1 style={{ fontSize: "clamp(36px, 5vw, 56px)", fontWeight: 800, lineHeight: 1.15, letterSpacing: "-1.5px", color: "var(--text-primary)", marginBottom: 20 }}>
              Discover every scholarship you&apos;re eligible for — <span className="hero-keyword">instantly</span>
            </h1>

            <p style={{ fontSize: 16, color: "var(--text-secondary)", lineHeight: 1.7, maxWidth: 500, marginBottom: 32 }}>
              India&apos;s only platform that matches you to scholarships using your exact profile — category, income, state, marks — and helps you apply without confusion.
            </p>

            {/* Social Proof */}
            <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 40 }}>
              <div style={{ display: "flex", marginLeft: 10 }}>
                {[1,2,3].map((i) => (
                  <div key={i} style={{ width: 32, height: 32, borderRadius: "50%", background: "var(--brand-light)", border: "2px solid #fff", marginLeft: -10, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <Users size={14} color="var(--brand)" />
                  </div>
                ))}
              </div>
              <div style={{ fontSize: 13, fontWeight: 600, color: "var(--text-muted)" }}>
                Join 1.4L+ students who found their match
              </div>
            </div>

            {/* CTAs */}
            <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
              <button 
                onClick={() => document.getElementById("profile-builder")?.scrollIntoView({ behavior: "smooth" })}
                className="btn btn-primary btn-lg"
              >
                Get My Free Matches <ArrowRight size={18} />
              </button>
              <button 
                onClick={() => router.push("/browse")}
                className="btn btn-ghost btn-lg"
              >
                Browse All Scholarships
              </button>
            </div>
          </div>

          {/* Right: Scholar Profile Builder */}
          <div id="profile-builder" style={{ padding: "32px 32px", background: "var(--bg-surface)", border: "1px solid var(--border-light)", borderRadius: "var(--radius-xl)", boxShadow: "var(--shadow-md)" }}>
            
            <div style={{ textAlign: "center", marginBottom: 28 }}>
              <h2 style={{ fontSize: 20, fontWeight: 800, color: "var(--text-primary)", letterSpacing: "-.4px", marginBottom: 6 }}>Find scholarships in 60s</h2>
              {profileStep !== "auth" && (
                <div style={{ fontSize: 13, color: "var(--text-muted)", fontWeight: 600 }}>Step {profileStep} of 3</div>
              )}
            </div>

            {profileStep === 1 && (
              <div className="animate-fade-in-up">
                <label className="field-label">What is your course level?</label>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 24 }}>
                  {["Class 9-12", "UG (Bachelors)", "PG (Masters)", "PhD"].map(level => (
                    <button 
                      key={level}
                      onClick={() => { setCourse(level); setTimeout(() => setProfileStep(2), 150); }}
                      style={{
                        padding: "12px", background: "var(--bg-sunken)", border: "1.5px solid var(--border-medium)", 
                        borderRadius: "var(--radius-md)", fontSize: 13.5, fontWeight: 600, color: "var(--text-secondary)",
                        cursor: "pointer", transition: "all .15s",
                        ...(course === level ? { background: "var(--brand-light)", borderColor: "var(--brand)", color: "var(--brand)" } : {})
                      }}
                      className="category-chip"
                    >
                      {level}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {profileStep === 2 && (
              <div className="animate-slide-in">
                <label className="field-label">Select your category</label>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 24 }}>
                  {["General", "OBC", "SC", "ST", "EWS", "PwD"].map(cat => (
                    <button 
                      key={cat}
                      onClick={() => { setCategory(cat); setTimeout(() => setProfileStep(3), 150); }}
                      style={{
                        padding: "10px 16px", background: "var(--bg-sunken)", border: "1.5px solid var(--border-medium)", 
                        borderRadius: 100, fontSize: 13, fontWeight: 600, color: "var(--text-secondary)",
                        cursor: "pointer", transition: "all .15s",
                        ...(category === cat ? { background: "var(--brand-light)", borderColor: "var(--brand)", color: "var(--brand)" } : {})
                      }}
                      className="category-chip"
                    >
                      {cat}
                    </button>
                  ))}
                </div>
                <button onClick={() => setProfileStep(1)} className="btn btn-link" style={{ fontSize: 13 }}>← Back</button>
              </div>
            )}

            {profileStep === 3 && (
              <div className="animate-slide-in">
                <div style={{ marginBottom: 16 }}>
                  <label className="field-label">Home State</label>
                  <select 
                    value={stateName} 
                    onChange={e => setStateName(e.target.value)}
                    className="select"
                  >
                    <option value="">Select State</option>
                    <option value="Maharashtra">Maharashtra</option>
                    <option value="Delhi">Delhi</option>
                    <option value="Karnataka">Karnataka</option>
                    <option value="Tamil Nadu">Tamil Nadu</option>
                    <option value="Uttar Pradesh">Uttar Pradesh</option>
                    <option value="Bihar">Bihar</option>
                    <option value="Gujarat">Gujarat</option>
                    <option value="Rajasthan">Rajasthan</option>
                    <option value="West Bengal">West Bengal</option>
                    <option value="Other">Other State</option>
                  </select>
                </div>

                <div style={{ marginBottom: 24 }}>
                  <label className="field-label">Annual Family Income</label>
                  <input 
                    type="range" min="0" max="1500000" step="50000" 
                    value={income} 
                    onChange={e => setIncome(parseInt(e.target.value))} 
                    style={{ width: "100%", marginBottom: 8 }}
                  />
                  <div style={{ fontSize: 14, fontWeight: 700, color: "var(--brand)", textAlign: "center" }}>
                    {income < 100000 ? "Below ₹1,000" : `₹${(income/100000).toFixed(1)} Lakhs`}
                  </div>
                </div>

                <button 
                  onClick={() => setProfileStep("auth")}
                  disabled={!stateName}
                  className="btn btn-secondary btn-lg btn-fullwidth"
                >
                  Show My Matches <ArrowRight size={18} />
                </button>
                <div style={{ marginTop: 12, textAlign: "center" }}>
                  <button onClick={() => setProfileStep(2)} className="btn btn-link" style={{ fontSize: 13 }}>← Back</button>
                </div>
              </div>
            )}

            {profileStep === "auth" && (
              <div className="animate-slide-in">
                <div style={{ textAlign: "center", marginBottom: 16 }}>
                  <div style={{ display: "inline-flex", background: "var(--success-bg)", color: "var(--success)", padding: "4px 12px", borderRadius: 100, fontSize: 12, fontWeight: 700, marginBottom: 12 }}>
                    ✓ Profile saved! Create your account to see matches.
                  </div>
                </div>

                {/* Auth Mode Toggle */}
                <div style={{ display: "flex", marginBottom: 20, background: "var(--bg-sunken)", borderRadius: 100, padding: 3 }}>
                  <button 
                    onClick={() => { setAuthMode("signup"); setError(""); }}
                    style={{ flex: 1, padding: "8px 16px", borderRadius: 100, border: "none", cursor: "pointer", fontSize: 13, fontWeight: 700, background: authMode === "signup" ? "#fff" : "transparent", color: authMode === "signup" ? "var(--brand)" : "var(--text-muted)", boxShadow: authMode === "signup" ? "var(--shadow-xs)" : "none", transition: "all .2s" }}
                  >
                    Sign Up
                  </button>
                  <button 
                    onClick={() => { setAuthMode("login"); setError(""); }}
                    style={{ flex: 1, padding: "8px 16px", borderRadius: 100, border: "none", cursor: "pointer", fontSize: 13, fontWeight: 700, background: authMode === "login" ? "#fff" : "transparent", color: authMode === "login" ? "var(--brand)" : "var(--text-muted)", boxShadow: authMode === "login" ? "var(--shadow-xs)" : "none", transition: "all .2s" }}
                  >
                    Log In
                  </button>
                </div>

                {!success && (
                  <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 20 }}>
                    {authMode === "signup" && (
                      <div>
                        <label className="field-label">Full Name</label>
                        <input className="input" type="text" placeholder="Arjun Kumar" value={fullName} onChange={e => setFullName(e.target.value)} />
                      </div>
                    )}
                    <div>
                      <label className="field-label">Email</label>
                      <div style={{ position: "relative" }}>
                        <Mail size={16} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)" }} />
                        <input className="input" type="email" placeholder="you@example.com" value={email} onChange={e => { setEmail(e.target.value); setError(""); }} style={{ paddingLeft: 36 }} />
                      </div>
                    </div>
                    <div>
                      <label className="field-label">Password</label>
                      <div style={{ position: "relative" }}>
                        <Lock size={16} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)" }} />
                        <input className="input" type={showPassword ? "text" : "password"} placeholder="Min 6 characters" value={password} onChange={e => { setPassword(e.target.value); setError(""); }} style={{ paddingLeft: 36, paddingRight: 40 }} />
                        <button onClick={() => setShowPassword(!showPassword)} type="button" style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "var(--text-muted)", padding: 4 }}>
                          {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {error && <p className="field-error" style={{ marginBottom: 12 }}>{error}</p>}

                {success && (
                  <div style={{ textAlign: "center", padding: "20px 0", color: "var(--success)" }}>
                    <CheckCircle2 size={48} style={{ margin: "0 auto 12px" }} />
                    <div style={{ fontSize: 18, fontWeight: 800 }}>{authMode === "signup" ? "Account Created!" : "Welcome Back!"}</div>
                    <div style={{ fontSize: 14, color: "var(--success)", opacity: 0.8 }}>Redirecting to your dashboard...</div>
                  </div>
                )}

                {!success && (
                  <button 
                    onClick={handleAuth}
                    disabled={loading || !email || !password}
                    className="btn btn-primary btn-lg btn-fullwidth"
                    style={{ marginBottom: 16 }}
                  >
                    {loading ? "Processing..." : authMode === "signup" ? "Create Free Account" : "Log In"}
                  </button>
                )}

                <div style={{ textAlign: "center", paddingBottom: 8 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 11.5, color: "var(--text-muted)", justifyContent: "center" }}>
                    <ShieldCheck size={14} /> 🔒 Your data stays private. We never sell your info.
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ── Stats Bar ── */}
      <section style={{ background: "#fff", borderTop: "1px solid var(--border-light)", borderBottom: "1px solid var(--border-light)" }}>
        <div style={{ maxWidth: 1180, margin: "0 auto", padding: "32px 24px", display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 24, textAlign: "center" }}>
          <div>
            <div style={{ fontSize: 28, fontWeight: 800, color: "var(--brand)" }}>{actSchols.toLocaleString("en-IN")}+</div>
            <div style={{ fontSize: 13, color: "var(--text-muted)", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.5px", marginTop: 4 }}>Active Scholarships</div>
          </div>
          <div style={{ borderLeft: "1px solid var(--border-light)" }}>
            <div style={{ fontSize: 28, fontWeight: 800, color: "var(--brand)" }}>₹{actVal}Cr+</div>
            <div style={{ fontSize: 13, color: "var(--text-muted)", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.5px", marginTop: 4 }}>Total Value Tracked</div>
          </div>
          <div style={{ borderLeft: "1px solid var(--border-light)" }}>
            <div style={{ fontSize: 28, fontWeight: 800, color: "var(--brand)" }}>{actAcc}%</div>
            <div style={{ fontSize: 13, color: "var(--text-muted)", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.5px", marginTop: 4 }}>Match Accuracy</div>
          </div>
          <div style={{ borderLeft: "1px solid var(--border-light)" }}>
            <div style={{ fontSize: 28, fontWeight: 800, color: "var(--brand)" }}>{actSecs}s</div>
            <div style={{ fontSize: 13, color: "var(--text-muted)", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.5px", marginTop: 4 }}>Avg. Time to Match</div>
          </div>
        </div>
      </section>

      {/* ── How It Works ── */}
      <section style={{ background: "var(--bg-base)", padding: "100px 24px" }}>
        <div style={{ maxWidth: 1180, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 64 }}>
            <h2 style={{ fontSize: 32, fontWeight: 800, color: "var(--text-primary)", letterSpacing: "-0.8px" }}>Your Scholarship Roadmap</h2>
            <p style={{ fontSize: 16, color: "var(--text-muted)", maxWidth: 600, margin: "16px auto 0" }}>Three simple steps from discovery to disbursement.</p>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 32 }}>
            {[
              { id: "01", icon: <Search size={28} />, title: "Build Your Smart Profile", desc: "Enter your background details securely. We check over 50 data points per scholarship.", ex: "e.g., General category BTech in Karnataka with 85% marks." },
              { id: "02", icon: <Zap size={28} />, title: "Get Instant AI Matches", desc: "Our engine maps you to exact schemes you qualify for. No more reading 50-page guidelines.", ex: "e.g., We found 34 active scholarships for your exact profile." },
              { id: "03", icon: <CheckCircle2 size={28} />, title: "Apply with 1-Click Vault", desc: "Store certificates securely. We auto-verify format and size for portals like NSP/MahaDBT.", ex: "e.g., Your income certificate is ready. Apply to HDFC Bank." },
            ].map(step => (
              <div key={step.id} style={{ background: "#fff", padding: 32, borderRadius: "var(--radius-xl)", border: "1px solid var(--border-light)", position: "relative" }}>
                <div style={{ position: "absolute", top: 24, right: 32, fontSize: 48, fontWeight: 800, color: "var(--bg-sunken)", lineHeight: 1 }}>{step.id}</div>
                <div style={{ width: 56, height: 56, background: "var(--brand-light)", color: "var(--brand)", borderRadius: 16, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 24 }}>
                  {step.icon}
                </div>
                <h3 style={{ fontSize: 20, fontWeight: 700, color: "var(--text-primary)", letterSpacing: "-0.4px", marginBottom: 12 }}>{step.title}</h3>
                <p style={{ fontSize: 14, color: "var(--text-secondary)", lineHeight: 1.6, marginBottom: 20 }}>{step.desc}</p>
                <div style={{ background: "var(--bg-sunken)", padding: "12px 16px", borderRadius: 8, fontSize: 12.5, color: "var(--text-muted)", fontStyle: "italic", borderLeft: "3px solid var(--brand-border)" }}>
                  {step.ex}
                </div>
              </div>
            ))}
          </div>

          <div style={{ textAlign: "center", marginTop: 64 }}>
            <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="btn btn-secondary btn-lg">
              Start your profile — takes 2 minutes <ArrowRight size={18} />
            </button>
          </div>
        </div>
      </section>

      {/* ── Trust Section ── */}
      <section style={{ background: "#fff", padding: "64px 24px", borderTop: "1px solid var(--border-light)" }}>
        <div style={{ maxWidth: 800, margin: "0 auto", textAlign: "center" }}>
          <p style={{ fontSize: 14, fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "1px", marginBottom: 32 }}>
            ScholarArth is trusted by students applying to
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 40, alignItems: "center", opacity: 0.6, filter: "grayscale(100%)", transition: "all .3s" }} className="trust-logos">
             <div style={{ fontSize: 24, fontWeight: 800, display: "flex", alignItems: "center", gap: 8 }}>🏛️ NSP Portal</div>
             <div style={{ fontSize: 22, fontWeight: 800, fontFamily: "serif" }}>MahaDBT</div>
             <div style={{ fontSize: 24, fontWeight: 800 }}>Buddy4Study</div>
             <div style={{ fontSize: 20, fontWeight: 800, letterSpacing: 2 }}>AICTE</div>
          </div>
          <div style={{ marginTop: 40, display: "flex", justifyContent: "center", gap: 24, fontSize: 13, color: "var(--text-muted)" }}>
            <span style={{ display: "flex", alignItems: "center", gap: 6 }}><ShieldCheck size={16} color="var(--success)" /> SSL Encrypted</span>
            <span style={{ display: "flex", alignItems: "center", gap: 6 }}><CheckCircle2 size={16} color="var(--success)" /> GDPR Compliant</span>
            <span style={{ display: "flex", alignItems: "center", gap: 6 }}><CheckCircle2 size={16} color="var(--success)" /> No Ads · Free Forever</span>
          </div>
        </div>
      </section>

      <style>{`
        .trust-logos:hover {
          opacity: 1; filter: grayscale(0%);
        }
        @media (max-width: 1024px) {
          section > div[style*="grid-template-columns: 1.2fr 1fr"] {
            grid-template-columns: 1fr !important;
          }
          .trust-logos {
            flex-direction: column;
            gap: 24px !important;
          }
        }
        @media (max-width: 768px) {
          section > div[style*="grid-template-columns: repeat(4, 1fr)"] {
            grid-template-columns: 1fr 1fr !important;
            gap: 32px 0 !important;
          }
          section > div[style*="grid-template-columns: repeat(4, 1fr)"] > div:nth-child(even) {
            border-left: 1px solid var(--border-light) !important;
          }
          section > div[style*="grid-template-columns: repeat(4, 1fr)"] > div:nth-child(odd) {
            border-left: none !important;
          }
          section > div[style*="grid-template-columns: repeat(3, 1fr)"] {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
}
