"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export type AppStatus =
  | "draft"
  | "submitted"
  | "under_review"
  | "shortlisted"
  | "rejected"
  | "won";

export async function getApplications() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];

  const { data, error } = await (supabase.from("applications") as any)
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("getApplications:", error);
    return [];
  }
  return data ?? [];
}

export async function addApplication(input: {
  scholarshipId?: string;
  name: string;
  provider: string;
  amount?: number;
  deadline?: string;
  status?: AppStatus;
  notes?: string;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { error } = await (supabase.from("applications") as any).insert({
    user_id: user.id,
    scholarship_id: input.scholarshipId ?? null,
    name: input.name,
    provider: input.provider,
    amount: input.amount ?? null,
    deadline: input.deadline ?? null,
    status: input.status ?? "draft",
    notes: input.notes ?? null,
  });

  if (error) return { error: error.message };
  revalidatePath("/applications");
  return { success: true };
}

export async function updateApplicationStatus(id: string, status: AppStatus) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { error } = await (supabase.from("applications") as any)
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) return { error: error.message };
  revalidatePath("/applications");
  return { success: true };
}

export async function deleteApplication(id: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  await (supabase.from("applications") as any)
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  revalidatePath("/applications");
  return { success: true };
}