"use client";

import { useState, useEffect, useRef } from "react";
import { Upload, Eye, Trash2, RefreshCw, FileText, CheckCircle2, AlertTriangle, ShieldCheck, Loader2 } from "lucide-react";
import { getDocuments, uploadDocument, deleteDocument, getDocumentSignedUrl } from "@/app/actions/documents";

interface DocConfig {
  docType: string;
  displayName: string;
  category: "identity" | "academic" | "financial" | "other";
  isRequired: boolean;
}

const DOC_CONFIGS: DocConfig[] = [
  { docType: "aadhaar", displayName: "Aadhaar Card", category: "identity", isRequired: true },
  { docType: "class10", displayName: "Class 10 Marksheet", category: "academic", isRequired: true },
  { docType: "class12", displayName: "Class 12 Marksheet", category: "academic", isRequired: true },
  { docType: "income", displayName: "Income Certificate", category: "financial", isRequired: true },
  { docType: "bank", displayName: "Bank Passbook", category: "financial", isRequired: true },
  { docType: "college", displayName: "College ID", category: "identity", isRequired: true },
  { docType: "caste", displayName: "Caste Certificate", category: "identity", isRequired: false },
  { docType: "disability", displayName: "Disability Certificate (PwD)", category: "identity", isRequired: false },
  { docType: "photo", displayName: "Passport Photo", category: "other", isRequired: false },
  { docType: "sop", displayName: "SOP / Essay", category: "other", isRequired: false },
];

function formatSize(bytes: number): string {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${Math.round(bytes / 1024)} KB`;
}

interface UploadedDoc {
  doc_type: string;
  display_name: string;
  category: string;
  storage_path: string;
  file_size_bytes: number;
  mime_type: string;
  is_required: boolean;
  updated_at: string;
}

export default function DocumentsPage() {
  const [uploadedDocs, setUploadedDocs] = useState<UploadedDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploadingId, setUploadingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [targetUploadId, setTargetUploadId] = useState<string | null>(null);

  useEffect(() => {
    getDocuments().then((data) => {
      setUploadedDocs(data as UploadedDoc[]);
      setLoading(false);
    });
  }, []);

  function getUploaded(docType: string): UploadedDoc | undefined {
    return uploadedDocs.find(d => d.doc_type === docType);
  }

  const requiredConfigs = DOC_CONFIGS.filter(d => d.isRequired);
  const optionalConfigs = DOC_CONFIGS.filter(d => !d.isRequired);
  const uploadedRequired = requiredConfigs.filter(d => getUploaded(d.docType)).length;
  const progressPercent = requiredConfigs.length > 0 ? Math.round((uploadedRequired / requiredConfigs.length) * 100) : 0;

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !targetUploadId) return;

    const config = DOC_CONFIGS.find(c => c.docType === targetUploadId);
    if (!config) return;

    setUploadingId(targetUploadId);
    setError("");

    const formData = new FormData();
    formData.append("file", file);
    formData.append("docType", config.docType);
    formData.append("displayName", config.displayName);
    formData.append("category", config.category);
    formData.append("isRequired", String(config.isRequired));

    const result = await uploadDocument(formData);

    if (result.error) {
      setError(result.error);
      setUploadingId(null);
      return;
    }

    // Refresh documents list
    const updated = await getDocuments();
    setUploadedDocs(updated as UploadedDoc[]);
    setUploadingId(null);
    setTargetUploadId(null);

    // Reset file input
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  function triggerUpload(docType: string) {
    setTargetUploadId(docType);
    fileInputRef.current?.click();
  }

  async function handleView(storagePath: string) {
    const url = await getDocumentSignedUrl(storagePath);
    if (url) window.open(url, "_blank");
  }

  async function handleDelete(docType: string, storagePath: string) {
    await deleteDocument(docType, storagePath);
    setUploadedDocs(prev => prev.filter(d => d.doc_type !== docType));
  }

  const DocumentCard = ({ config }: { config: DocConfig }) => {
    const uploaded = getUploaded(config.docType);
    const isUploading = uploadingId === config.docType;
    const isOverSize = uploaded?.file_size_bytes ? uploaded.file_size_bytes > 200 * 1024 : false;

    return (
      <div style={{
        background: "var(--bg-surface)",
        border: "1px solid var(--border-medium)",
        borderRadius: "var(--radius-lg)",
        padding: "20px",
        marginBottom: 16,
        position: "relative",
        overflow: "hidden"
      }}>
        {isUploading && (
          <div style={{ position: "absolute", inset: 0, background: "rgba(255,255,255,0.8)", backdropFilter: "blur(2px)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 10 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, fontWeight: 700, color: "var(--brand)" }}>
              <Loader2 className="animate-spin" size={18} /> Uploading to Supabase...
            </div>
          </div>
        )}

        <div style={{ display: "flex", alignItems: "flex-start", gap: 16 }}>
           <div style={{ width: 44, height: 44, background: uploaded ? "var(--brand-light)" : "var(--bg-sunken)", border: `1px solid ${uploaded ? "var(--brand)" : "var(--border-light)"}`, borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", color: uploaded ? "var(--brand)" : "var(--text-muted)", flexShrink: 0 }}>
             <FileText size={24} />
           </div>
           
           <div style={{ flex: 1, minWidth: 0 }}>
             <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 2 }}>
               <h3 style={{ fontSize: 15, fontWeight: 700, color: "var(--text-primary)" }}>{config.displayName}</h3>
               {uploaded && !isOverSize && <CheckCircle2 size={16} color="var(--success)" />}
               {uploaded && isOverSize && <AlertTriangle size={16} color="var(--danger)" />}
             </div>
             
             {uploaded ? (
               <div style={{ fontSize: 12, color: "var(--text-muted)", marginBottom: 10, display: "flex", gap: 12, flexWrap: "wrap" }}>
                 <span>Uploaded {new Date(uploaded.updated_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</span>
                 <span style={{ color: isOverSize ? "var(--danger)" : "var(--success)", fontWeight: 700 }}>
                   {formatSize(uploaded.file_size_bytes)} {isOverSize ? "⚠ Over limit" : "✓ Within limit"}
                 </span>
               </div>
             ) : (
               <div style={{ fontSize: 12, color: "var(--text-muted)", marginBottom: 8 }}>
                 Accepted: <strong>PDF, JPG, PNG</strong> · Max size: <strong style={{ color: "var(--danger)" }}>5MB</strong>
               </div>
             )}

             {uploaded && isOverSize && (
               <div style={{ background: "var(--danger-bg)", border: "1px solid var(--danger-border)", borderRadius: "var(--radius-md)", padding: "12px 14px", marginBottom: 12 }}>
                 <div style={{ fontSize: 13, fontWeight: 800, color: "var(--danger)", marginBottom: 6, display: "flex", alignItems: "center", gap: 6 }}>
                   <AlertTriangle size={14} /> File Too Large for NSP ({formatSize(uploaded.file_size_bytes)} / 200KB limit)
                 </div>
                 <div style={{ fontSize: 12, color: "var(--danger)", lineHeight: 1.6 }}>
                   Compress this file before re-uploading.
                 </div>
               </div>
             )}

             <div style={{ display: "flex", gap: 8 }}>
               {uploaded ? (
                 <>
                   <button className="btn btn-secondary btn-sm" onClick={() => handleView(uploaded.storage_path)} style={{ flex: 1, justifyContent: "center" }}><Eye size={14} /> View</button>
                   <button className="btn btn-secondary btn-sm" onClick={() => triggerUpload(config.docType)} style={{ flex: 1, justifyContent: "center" }}><RefreshCw size={14} /> Replace</button>
                   <button className="btn btn-secondary btn-sm" onClick={() => handleDelete(config.docType, uploaded.storage_path)} style={{ color: "var(--danger)", padding: "8px" }} aria-label="Delete"><Trash2 size={14} /></button>
                 </>
               ) : (
                 <button className="btn btn-primary btn-sm btn-fullwidth" onClick={() => triggerUpload(config.docType)} style={{ justifyContent: "center" }}>
                   <Upload size={14} /> Select File
                 </button>
               )}
             </div>
           </div>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "50vh", gap: 12 }}>
        <Loader2 size={24} className="animate-spin" color="var(--brand)" />
        <span style={{ fontSize: 16, fontWeight: 700, color: "var(--text-secondary)" }}>Loading documents...</span>
      </div>
    );
  }

  return (
    <div style={{ padding: "32px" }} className="animate-fade-in-up">
      <input type="file" ref={fileInputRef} onChange={handleFileSelect} style={{ display: "none" }} accept="image/*,.pdf" />

      {/* Error Toast */}
      {error && (
        <div style={{ position: "fixed", bottom: 24, right: 24, zIndex: 9999, background: "var(--danger)", color: "#fff", padding: "12px 20px", borderRadius: "var(--radius-lg)", fontSize: 14, fontWeight: 700, display: "flex", alignItems: "center", gap: 8, boxShadow: "var(--shadow-lg)" }}>
          <AlertTriangle size={16} /> {error}
          <button onClick={() => setError("")} style={{ background: "none", border: "none", color: "#fff", cursor: "pointer", marginLeft: 8 }}>✕</button>
        </div>
      )}

      {/* Page Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 32, flexWrap: "wrap", gap: 16 }}>
        <div>
          <h1 style={{ fontSize: 28, fontWeight: 800, color: "var(--text-primary)", marginBottom: 8, letterSpacing: "-0.5px" }}>Secure Document Vault</h1>
          <p style={{ fontSize: 15, color: "var(--text-muted)", display: "flex", alignItems: "center", gap: 6 }}>
            <ShieldCheck size={16} className="text-success" /> Powered by Supabase Secure Storage
          </p>
        </div>
        
        <div style={{ background: "var(--bg-surface)", border: "1px solid var(--border-medium)", borderRadius: "var(--radius-lg)", padding: "16px 24px", minWidth: 280 }}>
           <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, fontWeight: 800, color: "var(--text-primary)", marginBottom: 8 }}>
             <span>Required Documents</span>
             <span>{progressPercent}% Complete</span>
           </div>
           <div style={{ height: 8, background: "var(--bg-sunken)", borderRadius: 100, overflow: "hidden" }}>
             <div style={{ height: "100%", width: `${progressPercent}%`, background: "var(--brand)", transition: "width 0.5s ease" }} />
           </div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 32 }} className="vault-grid">
        <div>
           <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 20 }}>
             <h2 style={{ fontSize: 18, fontWeight: 800, color: "var(--text-primary)" }}>Required Documents</h2>
             <span style={{ background: "var(--danger-bg)", color: "var(--danger)", padding: "2px 8px", borderRadius: 100, fontSize: 11, fontWeight: 800 }}>Mandatory</span>
           </div>
           <div>
             {requiredConfigs.map(config => <DocumentCard key={config.docType} config={config} />)}
           </div>
        </div>

        <div>
           <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 20 }}>
             <h2 style={{ fontSize: 18, fontWeight: 800, color: "var(--text-primary)" }}>Optional Documents</h2>
             <span style={{ background: "var(--bg-sunken)", color: "var(--text-muted)", padding: "2px 8px", borderRadius: 100, fontSize: 11, fontWeight: 800 }}>If Applicable</span>
           </div>
           <div>
             {optionalConfigs.map(config => <DocumentCard key={config.docType} config={config} />)}
           </div>

           <div style={{ background: "var(--brand-light)", border: "1px solid var(--brand-border)", borderRadius: "var(--radius-lg)", padding: 24, marginTop: 24 }}>
             <h3 style={{ fontSize: 15, fontWeight: 800, color: "var(--brand)", marginBottom: 14, display: "flex", alignItems: "center", gap: 8 }}>
               <AlertTriangle size={16} /> Document Best Practices
             </h3>
             <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
               {[
                 { emoji: "📄", text: "Format: PDF preferred. Images in JPG/JPEG only. No Word (.docx), no ZIP files." },
                 { emoji: "⚖️", text: "Size: 200KB max per file for NSP. 500KB for others. Passport photo: max 50KB." },
                 { emoji: "🖼️", text: "Photo: white background, recent (within 6 months), 35×45mm size, under 50KB." },
                 { emoji: "📝", text: "Self-attest every photocopy — sign across the page with your name and date." },
                 { emoji: "📅", text: "Income certificate must be from current financial year (2025-26), Tehsildar-issued." },
               ].map((tip, i) => (
                 <div key={i} style={{ display: "flex", gap: 10, fontSize: 13, color: "var(--brand)", lineHeight: 1.5 }}>
                   <span style={{ flexShrink: 0 }}>{tip.emoji}</span>
                   <span>{tip.text}</span>
                 </div>
               ))}
             </div>
           </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 1024px) {
          .vault-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}
