import { createClient } from "@supabase/supabase-js";

const supabaseUrl =
  process.env.EXPO_PUBLIC_SUPABASE_URL ||
  "https://iryvscijyhgilvuqrkdl.supabase.co";
const supabaseAnonKey =
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlyeXZzY2lqeWhnaWx2dXFya2RsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDU1NzAyNTksImV4cCI6MjA2MTE0NjI1OX0.s9AaTEg49kEYokmDsMXvS0BgMoIXe3l3p_1mVGE5B_A";

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
