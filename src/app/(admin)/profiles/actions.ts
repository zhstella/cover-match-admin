"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { requireSuperadmin } from "@/lib/auth";
import { uuidPattern } from "@/lib/form-values";
import { createAdminClient } from "@/lib/supabase/admin";

export async function changeProfileRole(
  targetId: string,
  email: string,
  expectedAdmin: boolean,
  newAdmin: boolean,
) {
  const { user } = await requireSuperadmin();
  if (
    typeof targetId !== "string" || !uuidPattern.test(targetId) ||
    targetId.toLowerCase() === user.id.toLowerCase() ||
    typeof expectedAdmin !== "boolean" || typeof newAdmin !== "boolean" ||
    expectedAdmin === newAdmin
  ) {
    return { error: "Invalid role change." };
  }

  const client = createAdminClient();
  const { data: account, error: lookupError } = await client.auth.admin.getUserById(targetId);
  if (lookupError || !account.user?.email || account.user.email !== email) {
    return { error: "Could not verify this account. Refresh Profiles and try again." };
  }
  if (newAdmin && !account.user.email_confirmed_at) {
    return { error: "The reader must verify their email before becoming a superadmin." };
  }

  const { data, error } = await client.rpc("admin_change_profile_role", {
    actor_id: user.id,
    target_id: targetId,
    expected_admin: expectedAdmin,
    new_admin: newAdmin,
  });
  if (error) return { error: "Could not save the role. Refresh Profiles and try again." };
  if (data === "forbidden") redirect("/forbidden");
  revalidatePath("/profiles");
  if (data !== "updated") {
    return { error: "This profile changed. Check the current role before trying again." };
  }
  return { error: null };
}
