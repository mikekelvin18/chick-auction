"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";

interface Item {
  chick_index: number;
  suggested_name: string;
  bidder_name: string;
  amount: number;
}

export default function Ticker() {
  const [items, setItems] = useState<Item[]>([]);

  useEffect(() => {
    const fetch = async () => {
      const { data } = await supabase
        .from("chick_bids")
        .select("chick_index, suggested_name, bidder_name, amount")
        .order("created_at", { ascending: false });
      if (data && data.length > 0) setItems(data);
    };
    fetch();
    const id = setInterval(fetch, 30000);
    return () => clearInterval(id);
  }, []);

  if (items.length === 0) return null;

  const segments = items.map((item) =>
    item.amount > 0
      ? `💰 Chick #${item.chick_index} — "${item.suggested_name}" by ${item.bidder_name} ($${item.amount.toFixed(2)})`
      : `🐥 Chick #${item.chick_index} — "${item.suggested_name}" by ${item.bidder_name}`
  );

  // Duplicate for seamless looping
  const combined = [...segments, ...segments].join("   ✦   ");

  return (
    <div className="ticker-wrap">
      <div className="ticker-label">🐣 LIVE</div>
      <div className="ticker-track-wrap">
        <div className="ticker-track" style={{ animationDuration: `${Math.max(18, items.length * 5)}s` }}>
          {combined}{"   ✦   "}
        </div>
      </div>
    </div>
  );
}
