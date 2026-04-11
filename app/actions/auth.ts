"use server";

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}

export async function getSession() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
}

export async function saveOnboardingProfile(formData: {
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
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  // Update users table
  await (supabase.from("users") as any).upsert({
    id: user.id,
    email: user.email ?? "",
    full_name: formData.fullName,
    profile_complete: true,
  });

  // Update profiles table
  await (supabase.from("profiles") as any).upsert(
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
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id" }
  );

  revalidatePath("/profile");
  redirect("/home");
}