import { createBrowserClient } from "@supabase/ssr";

const supabaseUrl =
  process.env.VITE_SUPABASE_URL ||
  process.env.NEXT_PUBLIC_SUPABASE_URL ||
  "https://fqnwcudesqbmwexhoshh.supabase.co";

const supabaseAnonKey =
  process.env.VITE_SUPABASE_ANON_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  "sb_publishable_terVMzaacPN-zGPHVE-oSA_6wiEatxw";

export const supabase = createBrowserClient(supabaseUrl, supabaseAnonKey);
