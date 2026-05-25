import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { containsProfanity } from "@/lib/profanity";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export async function POST(req: NextRequest) {
  const { chick_index, bidder_name, suggested_name, amount } = await req.json();

  if (!bidder_name?.trim() || !suggested_name?.trim()) {
    return NextResponse.json({ error: "Missing required fields." }, { status: 400 });
  }

  if (containsProfanity(bidder_name) || containsProfanity(suggested_name)) {
    return NextResponse.json(
      { error: "Please keep it clean — no profanity allowed! 🐣" },
      { status: 400 }
    );
  }

  const { error } = await supabase.from("chick_bids").insert({
    chick_index,
    bidder_name: bidder_name.trim(),
    suggested_name: suggested_name.trim(),
    amount: amount ?? 0,
  });

  if (error) {
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
