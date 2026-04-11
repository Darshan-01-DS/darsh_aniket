"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function getProfile() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: userData } = await (supabase.from("users") as any)
    .select("*")
    .eq("id", user.id)
    .single();

  const { data: profileData } = await (supabase.from("profiles") as any)
    .select("*")
    .eq("user_id", user.id)
    .single();

  return {
    user: userData,
    profile: profileData,
    authEmail: user.email,
    authPhone: user.phone,
  };
}

export async function updateProfile(formData: {
  fullName: string;
  courseLevel: string;
  field: string;
  year?: number;
  institution: string;
  percentage?: number;
  category: string;
  gender: string;
  state: string;
  incomeRange: string;
  isFirstGen?: boolean;
  isRural?: boolean;
  isPwd?: boolean;
  motherName?: string;
  fatherName?: string;
  bankHolderName?: string;
  bankName?: string;
  bankIfsc?: string;
  bankBranch?: string;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { error: userError } = await (supabase.from("users") as any)
    .update({
      full_name: formData.fullName,
      updated_at: new Date().toISOString(),
    })
    .eq("id", user.id);

  if (userError) return { error: userError.message };

  const { error: profileError } = await (supabase.from("profiles") as any).upsert(
    {
      user_id: user.id,
      course_level: formData.courseLevel,
      field: formData.field,
      year: formData.year ?? null,
      institution: formData.institution,
      percentage: formData.percentage ?? null,
      category: formData.category,
      gender: formData.gender,
      state: formData.state,
      income_range: formData.incomeRange,
      is_first_gen: formData.isFirstGen ?? false,
      is_rural: formData.isRural ?? false,
      is_pwd: formData.isPwd ?? false,
      mother_name: formData.motherName ?? null,
      father_name: formData.fatherName ?? null,
      bank_holder_name: formData.bankHolderName ?? null,
      bank_name: formData.bankName ?? null,
      bank_ifsc: formData.bankIfsc ?? null,
      bank_branch: formData.bankBranch ?? null,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id" }
  );

  if (profileError) return { error: profileError.message };

  revalidatePath("/profile");
  return { success: true };
}