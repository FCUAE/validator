import { createClient } from "@supabase/supabase-js";
import type { Scan, ValidationReport, UserProfile } from "@/types/report";

function getServiceClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Missing Supabase env vars");
  return createClient(url, key);
}

export function getPublicClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) throw new Error("Missing Supabase env vars");
  return createClient(url, key);
}

export async function createScan(
  idea: string,
  audience: string,
  timeframe: number,
  userId?: string
): Promise<string> {
  const supabase = getServiceClient();
  const { data, error } = await supabase
    .from("scans")
    .insert({ idea, audience, timeframe, user_id: userId || null })
    .select("id")
    .single();

  if (error) throw new Error(`Failed to create scan: ${error.message}`);
  return data.id;
}

export async function getScan(id: string): Promise<Scan | null> {
  const supabase = getServiceClient();
  const { data, error } = await supabase
    .from("scans")
    .select("*")
    .eq("id", id)
    .single();

  if (error) return null;
  return data as Scan;
}

export async function updateScanProgress(
  id: string,
  progress: number,
  currentSource?: string
): Promise<void> {
  const supabase = getServiceClient();
  const updates: Record<string, unknown> = {
    progress,
    status: "scanning",
  };
  if (currentSource !== undefined) {
    updates.current_source = currentSource;
  }
  await supabase.from("scans").update(updates).eq("id", id);
}

export async function completeScan(
  id: string,
  report: ValidationReport
): Promise<void> {
  const supabase = getServiceClient();
  await supabase
    .from("scans")
    .update({
      status: "completed",
      progress: 100,
      report,
      completed_at: new Date().toISOString(),
    })
    .eq("id", id);
}

export async function failScan(id: string): Promise<void> {
  const supabase = getServiceClient();
  await supabase
    .from("scans")
    .update({ status: "failed" })
    .eq("id", id);
}

export async function getUserScans(userId: string): Promise<Scan[]> {
  const supabase = getServiceClient();
  const { data, error } = await supabase
    .from("scans")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) return [];
  return data as Scan[];
}

export async function getUserProfile(
  userId: string
): Promise<UserProfile | null> {
  const supabase = getServiceClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .single();

  if (error) return null;
  return data as UserProfile;
}

export async function incrementScanCount(userId: string): Promise<void> {
  const supabase = getServiceClient();
  await supabase.rpc("increment_scan_count", { user_id_input: userId });
}

export async function checkRateLimit(ip: string): Promise<boolean> {
  const supabase = getServiceClient();
  const currentMonth = new Date().toISOString().slice(0, 7);

  const { data } = await supabase
    .from("rate_limits")
    .select("scan_count")
    .eq("ip_address", ip)
    .eq("month", currentMonth)
    .single();

  if (!data) return true; // No record = allowed
  return data.scan_count < 2; // Free tier: 2 scans/month
}

export async function incrementRateLimit(ip: string): Promise<void> {
  const supabase = getServiceClient();
  const currentMonth = new Date().toISOString().slice(0, 7);

  const { data } = await supabase
    .from("rate_limits")
    .select("*")
    .eq("ip_address", ip)
    .eq("month", currentMonth)
    .single();

  if (data) {
    await supabase
      .from("rate_limits")
      .update({ scan_count: data.scan_count + 1 })
      .eq("ip_address", ip)
      .eq("month", currentMonth);
  } else {
    await supabase
      .from("rate_limits")
      .insert({ ip_address: ip, scan_count: 1, month: currentMonth });
  }
}

export async function getCachedScan(
  cacheKey: string
): Promise<string | null> {
  const supabase = getServiceClient();
  const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();

  const { data } = await supabase
    .from("scan_cache")
    .select("scan_id")
    .eq("cache_key", cacheKey)
    .gte("created_at", oneDayAgo)
    .single();

  return data?.scan_id || null;
}

export async function setCachedScan(
  cacheKey: string,
  scanId: string
): Promise<void> {
  const supabase = getServiceClient();
  await supabase
    .from("scan_cache")
    .upsert({ cache_key: cacheKey, scan_id: scanId });
}

export async function updateUserPlan(
  userId: string,
  plan: string,
  stripeCustomerId?: string
): Promise<void> {
  const supabase = getServiceClient();
  const updates: Record<string, unknown> = { plan };
  if (stripeCustomerId) updates.stripe_customer_id = stripeCustomerId;
  await supabase.from("profiles").update(updates).eq("id", userId);
}
