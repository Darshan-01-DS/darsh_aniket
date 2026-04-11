"use client";

import { useState } from "react";
import { Search, ShieldCheck, Target, Clock, Bot, MapPin, GraduationCap, Users, Banknote, Sparkles, Loader2, ChevronRight, CheckCircle2 } from "lucide-react";

export default function AIAgentsPage() {
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<any>(null);

  const [profile, setProfile] = useState({
    courseLevel: "UG",
    fieldOfStudy: "Engineering",
    category: "OBC",
    state: "Maharashtra",
    gender: "Male",
    income: 250000,
    academicScore: 75,
    isFirstGen: true,
    isPWD: false,
    isRural: false
  });

  const [agentStatus, setAgentStatus] = useState({
    scout: "STANDBY",
    auditor: "STANDBY",
    strategist: "STANDBY",
    guardian: "STANDBY"
  });

  async function handleLaunch() {
    setLoading(true);
    setAgentStatus({
      scout: "ACTIVE", auditor: "ACTIVE", strategist: "ACTIVE", guardian: "ACTIVE"
    });

    try {
      const res = await fetch("/api/ai-agents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profile })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setResults(data);
      setAgentStatus({
        scout: "SUCCESS", auditor: "SUCCESS", strategist: "SUCCESS", guardian: "SUCCESS"
      });
    } catch (e: any) {
      console.error(e);
      alert("Error: " + e.message);
      setAgentStatus({
        scout: "ERROR", auditor: "ERROR", strategist: "ERROR", guardian: "ERROR"
      });
    } finally {
      setLoading(false);
    }
  }

  const agents = [
    { id: 'scout', title: "Scout Agent", icon: Search, desc: "Discovers all eligible scholarships and identifies hidden opportunities", color: "#3b82f6" },
    { id: 'auditor', title: "Eligibility Auditor", icon: ShieldCheck, desc: "Performs forensic eligibility checks and gap analysis per scholarship", color: "#10b981" },
    { id: 'strategist', title: "Application Strategist", icon: Target, desc: "Creates a week-by-week roadmap to maximize your win probability", color: "#8b5cf6" },
    { id: 'guardian', title: "Deadline Guardian", icon: Clock, desc: "Manages deadlines, document expiry, and proactive milestone alerts", color: "#f59e0b" }
  ];

  return (
    <div style={{ maxWidth: 1000, margin: "0 auto", padding: "32px 24px", animation: "fadeIn 0.5s ease-out" }}>
      {/* Header */}
      <div style={{ display: "flex", gap: 16, alignItems: "center", marginBottom: 32 }}>
        <div style={{ width: 48, height: 48, background: "linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)", borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 4px 12px rgba(124, 58, 237, 0.3)" }}>
          <Sparkles color="#fff" size={24} />
        </div>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 800, color: "#1e293b", margin: 0, letterSpacing: "-0.5px" }}>AI Agent Command Center</h1>
          <p style={{ fontSize: 14, color: "#64748b", margin: "4px 0 0 0" }}>4 specialized agents working in parallel to maximize your scholarship success</p>
        </div>
      </div>

      {/* Agents Grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 16, marginBottom: 40 }}>
        {agents.map((ag) => (
          <div key={ag.id} style={{
            background: "#fff", border: "1px solid #e2e8f0", borderRadius: 12, padding: 20,
            display: "flex", gap: 16, transition: "transform 0.2s, box-shadow 0.2s",
            boxShadow: agentStatus[ag.id as keyof typeof agentStatus] === "ACTIVE" ? "0 0 0 2px #4f46e5, 0 4px 12px rgba(79, 70, 229, 0.15)" : "none"
          }}>
            <div style={{ width: 40, height: 40, borderRadius: 10, background: `${ag.color}15`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              {agentStatus[ag.id as keyof typeof agentStatus] === "SUCCESS" ? (
                <CheckCircle2 color={ag.color} size={20} />
              ) : agentStatus[ag.id as keyof typeof agentStatus] === "ACTIVE" ? (
                <Loader2 color={ag.color} size={20} className="animate-spin" />
              ) : (
                <ag.icon color={ag.color} size={20} />
              )}
            </div>
            <div>
              <div style={{ fontSize: 15, fontWeight: 700, color: "#1e293b" }}>{ag.title}</div>
              <div style={{ fontSize: 13, color: "#64748b", margin: "4px 0 8px" }}>{ag.desc}</div>
              <div style={{
                display: "inline-flex", padding: "2px 8px", borderRadius: 4, fontSize: 10, fontWeight: 800, letterSpacing: "0.5px",
                background: agentStatus[ag.id as keyof typeof agentStatus] === "SUCCESS" ? "#dcfce7" : agentStatus[ag.id as keyof typeof agentStatus] === "ACTIVE" ? "#e0e7ff" : "#f1f5f9",
                color: agentStatus[ag.id as keyof typeof agentStatus] === "SUCCESS" ? "#166534" : agentStatus[ag.id as keyof typeof agentStatus] === "ACTIVE" ? "#3730a3" : "#64748b"
              }}>
                {agentStatus[ag.id as keyof typeof agentStatus]}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Profile Configurator */}
      <h2 style={{ fontSize: 18, fontWeight: 800, color: "#1e293b", marginBottom: 16, display: "flex", alignItems: "center", gap: 8 }}>
        Your Profile — Tell the Agents About Yourself
      </h2>
      <div style={{ background: "#fff", border: "none", borderRadius: 12, padding: "24px 0", marginBottom: 32 }}>
        
        {/* Dropdowns Row */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 24, marginBottom: 24 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <label style={{ fontSize: 11, fontWeight: 700, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.5px" }}>Course Level</label>
            <select value={profile.courseLevel} onChange={e => setProfile({...profile, courseLevel: e.target.value})} style={{ width: "100%", padding: "10px 12px", borderRadius: 8, border: "1px solid #e2e8f0", fontSize: 14, color: "#1e293b", background: "#f8fafc", outline: "none", appearance: "none" }}>
              <option>UG</option><option>PG</option><option>PhD</option><option>School</option>
            </select>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <label style={{ fontSize: 11, fontWeight: 700, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.5px" }}>Field of Study</label>
            <select value={profile.fieldOfStudy} onChange={e => setProfile({...profile, fieldOfStudy: e.target.value})} style={{ width: "100%", padding: "10px 12px", borderRadius: 8, border: "1px solid #e2e8f0", fontSize: 14, color: "#1e293b", background: "#f8fafc", outline: "none", appearance: "none" }}>
              <option>Engineering</option><option>Medical</option><option>Arts</option><option>Commerce</option><option>Science</option>
            </select>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <label style={{ fontSize: 11, fontWeight: 700, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.5px" }}>Category</label>
            <select value={profile.category} onChange={e => setProfile({...profile, category: e.target.value})} style={{ width: "100%", padding: "10px 12px", borderRadius: 8, border: "1px solid #e2e8f0", fontSize: 14, color: "#1e293b", background: "#f8fafc", outline: "none", appearance: "none" }}>
              <option>General</option><option>OBC</option><option>SC</option><option>ST</option><option>EWS</option>
            </select>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <label style={{ fontSize: 11, fontWeight: 700, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.5px" }}>State</label>
            <select value={profile.state} onChange={e => setProfile({...profile, state: e.target.value})} style={{ width: "100%", padding: "10px 12px", borderRadius: 8, border: "1px solid #e2e8f0", fontSize: 14, color: "#1e293b", background: "#f8fafc", outline: "none", appearance: "none" }}>
              <option>Maharashtra</option><option>Delhi</option><option>Karnataka</option><option>UP</option><option>Gujarat</option>
            </select>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <label style={{ fontSize: 11, fontWeight: 700, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.5px" }}>Gender</label>
            <select value={profile.gender} onChange={e => setProfile({...profile, gender: e.target.value})} style={{ width: "100%", padding: "10px 12px", borderRadius: 8, border: "1px solid #e2e8f0", fontSize: 14, color: "#1e293b", background: "#f8fafc", outline: "none", appearance: "none" }}>
              <option>Male</option><option>Female</option><option>Other</option>
            </select>
          </div>
        </div>

        {/* Sliders */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 40, marginBottom: 32 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <label style={{ fontSize: 11, fontWeight: 700, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.5px" }}>Annual Family Income</label>
              <span style={{ fontSize: 13, fontWeight: 700, color: "#1e293b" }}>₹{(profile.income).toLocaleString()}</span>
            </div>
            <input type="range" min="0" max="1200000" step="50000" value={profile.income} onChange={e => setProfile({...profile, income: parseInt(e.target.value)})} style={{ width: "100%", accentColor: "#4f46e5", height: 6 }} />
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "#94a3b8", fontWeight: 600 }}>
              <span>₹0</span><span>₹12L</span>
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <label style={{ fontSize: 11, fontWeight: 700, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.5px" }}>Academic Score</label>
              <span style={{ fontSize: 13, fontWeight: 700, color: "#1e293b" }}>{profile.academicScore}%</span>
            </div>
            <input type="range" min="40" max="100" step="1" value={profile.academicScore} onChange={e => setProfile({...profile, academicScore: parseInt(e.target.value)})} style={{ width: "100%", accentColor: "#4f46e5", height: 6 }} />
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "#94a3b8", fontWeight: 600 }}>
              <span>40%</span><span>100%</span>
            </div>
          </div>
        </div>

        {/* Checkboxes */}
        <div style={{ display: "flex", gap: 24, marginBottom: 32 }}>
          <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, fontWeight: 600, color: "#334155", cursor: "pointer" }}>
            <input type="checkbox" checked={profile.isFirstGen} onChange={e => setProfile({...profile, isFirstGen: e.target.checked})} style={{ width: 16, height: 16, accentColor: "#4f46e5" }} />
            First Generation Learner
          </label>
          <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, fontWeight: 600, color: "#334155", cursor: "pointer" }}>
            <input type="checkbox" checked={profile.isPWD} onChange={e => setProfile({...profile, isPWD: e.target.checked})} style={{ width: 16, height: 16, accentColor: "#4f46e5" }} />
            Person with Disability
          </label>
          <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, fontWeight: 600, color: "#334155", cursor: "pointer" }}>
            <input type="checkbox" checked={profile.isRural} onChange={e => setProfile({...profile, isRural: e.target.checked})} style={{ width: 16, height: 16, accentColor: "#4f46e5" }} />
            From Rural Area
          </label>
        </div>

        {/* Action Button */}
        <button 
          onClick={handleLaunch} 
          disabled={loading}
          style={{ width: "100%", padding: "16px", borderRadius: 12, background: "linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)", color: "#fff", border: "none", fontSize: 16, fontWeight: 800, cursor: loading ? "not-allowed" : "pointer", opacity: loading ? 0.8 : 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 10, boxShadow: "0 8px 24px rgba(124, 58, 237, 0.25)", transition: "transform 0.2s" }}
        >
          {loading ? (
            <><Loader2 className="animate-spin" /> Agents Analyzing the Web...</>
          ) : (
            <><Sparkles /> Launch All 4 Agents</>
          )}
        </button>
      </div>

      {/* Results View */}
      {results && (
        <div style={{ animation: "fadeInUp 0.5s ease-out" }}>
          <h2 style={{ fontSize: 20, fontWeight: 800, color: "#1e293b", marginBottom: 20 }}>Intelligence Report</h2>
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            {/* Scout Results */}
            <div style={{ background: "#fff", border: "1px solid #bfdbfe", padding: 24, borderRadius: 12, borderLeft: "4px solid #3b82f6" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
                <Search color="#3b82f6" /> <h3 style={{ fontSize: 16, fontWeight: 800, color: "#1e3a8a", margin: 0 }}>Scout Findings</h3>
              </div>
              <div style={{ fontSize: 14, color: "#334155", whiteSpace: "pre-wrap", lineHeight: 1.6 }} dangerouslySetInnerHTML={{__html: results.scoutHtml}} />
            </div>
            
            {/* Auditor Results */}
            <div style={{ background: "#fff", border: "1px solid #bbf7d0", padding: 24, borderRadius: 12, borderLeft: "4px solid #10b981" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
                <ShieldCheck color="#10b981" /> <h3 style={{ fontSize: 16, fontWeight: 800, color: "#064e3b", margin: 0 }}>Eligibility Analysis</h3>
              </div>
              <div style={{ fontSize: 14, color: "#334155", whiteSpace: "pre-wrap", lineHeight: 1.6 }} dangerouslySetInnerHTML={{__html: results.auditorHtml}} />
            </div>

            {/* Strategist Results */}
            <div style={{ background: "#fff", border: "1px solid #ddd6fe", padding: 24, borderRadius: 12, borderLeft: "4px solid #8b5cf6" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
                <Target color="#8b5cf6" /> <h3 style={{ fontSize: 16, fontWeight: 800, color: "#4c1d95", margin: 0 }}>Action Strategy</h3>
              </div>
              <div style={{ fontSize: 14, color: "#334155", whiteSpace: "pre-wrap", lineHeight: 1.6 }} dangerouslySetInnerHTML={{__html: results.strategistHtml}} />
            </div>

            {/* Guardian Results */}
            <div style={{ background: "#fff", border: "1px solid #fde68a", padding: 24, borderRadius: 12, borderLeft: "4px solid #f59e0b" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
                <Clock color="#f59e0b" /> <h3 style={{ fontSize: 16, fontWeight: 800, color: "#78350f", margin: 0 }}>Deadlines & Milestones</h3>
              </div>
              <div style={{ fontSize: 14, color: "#334155", whiteSpace: "pre-wrap", lineHeight: 1.6 }} dangerouslySetInnerHTML={{__html: results.guardianHtml}} />
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes fadeInUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>
    </div>
  );
}
