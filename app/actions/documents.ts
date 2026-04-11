"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function getDocuments() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];

  const { data } = await (supabase.from("documents") as any)
    .select("*")
    .eq("user_id", user.id);

  return data ?? [];
}

export async function uploadDocument(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const file = formData.get("file") as File;
  const docType = formData.get("docType") as string;
  const displayName = formData.get("displayName") as string;
  const category = formData.get("category") as string;
  const isRequired = formData.get("isRequired") === "true";

  if (!file || !docType) return { error: "Missing file or document type" };
  if (file.size > 5 * 1024 * 1024) return { error: "File too large. Max 5MB." };

  const allowed = ["application/pdf", "image/jpeg", "image/png", "image/webp"];
  if (!allowed.includes(file.type))
    return { error: "Only PDF, JPG, PNG allowed." };

  const ext = file.name.split(".").pop()?.toLowerCase() ?? "pdf";
  const storagePath = `${user.id}/${docType}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from("documents")
    .upload(storagePath, file, { upsert: true, contentType: file.type });

  if (uploadError) return { error: uploadError.message };

  const { error: dbError } = await (supabase.from("documents") as any).upsert(
    {
      user_id: user.id,
      doc_type: docType,
      display_name: displayName,
      category,
      storage_path: storagePath,
      file_size_bytes: file.size,
      mime_type: file.type,
      is_required: isRequired,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id,doc_type" }
  );

  if (dbError) return { error: dbError.message };
  revalidatePath("/documents");
  return { success: true };
}

export async function getDocumentSignedUrl(storagePath: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;
  if (!storagePath.startsWith(`${user.id}/`)) return null;

  const { data } = await supabase.storage
    .from("documents")
    .createSignedUrl(storagePath, 3600);

  return data?.signedUrl ?? null;
}

export async function deleteDocument(docType: string, storagePath: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  if (!storagePath.startsWith(`${user.id}/`)) return { error: "Unauthorized" };

  await supabase.storage.from("documents").remove([storagePath]);
  await (supabase.from("documents") as any)
    .delete()
    .eq("user_id", user.id)
    .eq("doc_type", docType);

  revalidatePath("/documents");
  return { success: true };
}