"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { supabase, type Bid, type ChickPhoto } from "@/lib/supabase";

const CHICK_COUNT = 7;

interface LeaderEntry {
  chickIndex: number;
  topBid: Bid | null;
  bidCount: number;
  photo: ChickPhoto | null;
}

const MEDALS = ["🥇", "🥈", "🥉"];
const ROW_CLASSES = ["leader-row-gold", "leader-row-silver", "leader-row-bronze"];

export default function Leaderboard() {
  const [entries, setEntries] = useState<LeaderEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      const [{ data: bids }, { data: photos }] = await Promise.all([
        supabase.from("chick_bids").select("*").order("amount", { ascending: false }),
        supabase.from("chick_photos").select("*"),
      ]);

      const data: LeaderEntry[] = Array.from({ length: CHICK_COUNT }, (_, i) => {
        const idx = i + 1;
        const chickBids = (bids ?? []).filter((b) => b.chick_index === idx);
        return {
          chickIndex: idx,
          topBid: chickBids[0] ?? null,
          bidCount: chickBids.length,
          photo: (photos ?? []).find((p) => p.chick_index === idx) ?? null,
        };
      });

      data.sort((a, b) => (b.topBid?.amount ?? -1) - (a.topBid?.amount ?? -1));
      setEntries(data);
      setLoading(false);
    };
    fetchData();
  }, []);

  return (
    <div className="page">
      <header className="header">
        <div className="header-inner">
          <span className="leaf-decoration">🏆</span>
          <div>
            <h1 className="site-title">Name Kelvin&apos;s Chicks!</h1>
            <p className="site-subtitle">Current top bids for all 7 chicks</p>
          </div>
          <span className="leaf-decoration">🏆</span>
        </div>
        <nav className="nav">
          <Link href="/" className="nav-btn">🐣 Back to Auction</Link>
        </nav>
      </header>

      <main className="main">
        {loading ? (
          <div className="loading">Loading... 🐣</div>
        ) : (
          <div className="leaderboard">
            {entries.map((entry, rank) => {
              const url = entry.photo
                ? `${entry.photo.photo_url}?t=${new Date(entry.photo.updated_at).getTime()}`
                : null;
              const rowClass = ROW_CLASSES[rank] ?? "";

              return (
                <div key={entry.chickIndex} className={`leader-row ${rowClass}`}>
                  <div className="rank-badge">
                    {MEDALS[rank] ?? `#${rank + 1}`}
                  </div>
                  <div className="leader-photo">
                    <LeaderPhoto url={url} index={entry.chickIndex} />
                  </div>
                  <div className="leader-info">
                    <div className="leader-chick-name">Chick #{entry.chickIndex}</div>
                    {entry.topBid ? (
                      <>
                        <div className="leader-bid-name">&ldquo;{entry.topBid.suggested_name}&rdquo;</div>
                        <div className="leader-bidder">by {entry.topBid.bidder_name}</div>
                      </>
                    ) : (
                      <div className="leader-no-bids">No bids yet</div>
                    )}
                  </div>
                  <div className="leader-amount">
                    {entry.topBid ? `$${entry.topBid.amount.toFixed(2)}` : "—"}
                    <div className="leader-bid-count">
                      {entry.bidCount} bid{entry.bidCount !== 1 ? "s" : ""}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      <footer className="footer">
        <p>🌿 Good luck to all bidders! 🐥 🌿</p>
      </footer>
    </div>
  );
}

function LeaderPhoto({ url, index }: { url: string | null; index: number }) {
  const [imgError, setImgError] = useState(false);
  if (!url || imgError) {
    return <div className="leader-photo-placeholder">🐣</div>;
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={url}
      alt={`Chick ${index}`}
      className="leader-photo-img"
      onError={() => setImgError(true)}
    />
  );
}
