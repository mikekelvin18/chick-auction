import { createClient } from "@supabase/supabase-js";

export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export interface Bid {
  id: string;
  chick_index: number;
  bidder_name: string;
  suggested_name: string;
  amount: number;
  created_at: string;
}

export interface ChickPhoto {
  chick_index: number;
  photo_url: string;
  updated_at: string;
}

export interface ChickSettings {
  chick_index: number;
  description: string;
}
