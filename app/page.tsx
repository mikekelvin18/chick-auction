"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { supabase, type Bid, type ChickPhoto, type ChickSettings } from "@/lib/supabase";

const CHICK_COUNT = 7;
const ZELLE = "3123519675";

interface ChickData {
  topBid: Bid | null;
  bidCount: number;
  photo: ChickPhoto | null;
  settings: ChickSettings | null;
}

type ModalMode = "suggest" | "bid";

function photoUrl(photo: ChickPhoto): string {
  return `${photo.photo_url}?t=${new Date(photo.updated_at).getTime()}`;
}

export default function Home() {
  const [chickData, setChickData] = useState<ChickData[]>(
    Array.from({ length: CHICK_COUNT }, () => ({
      topBid: null,
      bidCount: 0,
      photo: null,
      settings: null,
    }))
  );
  const [loading, setLoading] = useState(true);
  const [selectedChick, setSelectedChick] = useState<number | null>(null);
  const [modalMode, setModalMode] = useState<ModalMode>("suggest");
  const [bidderName, setBidderName] = useState("");
  const [suggestedName, setSuggestedName] = useState("");
  const [bidAmount, setBidAmount] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [successMode, setSuccessMode] = useState<ModalMode>("suggest");
  const [error, setError] = useState("");

  const fetchData = useCallback(async () => {
    const [{ data: bids }, { data: photos }, { data: settings }] = await Promise.all([
      supabase.from("chick_bids").select("*").order("amount", { ascending: false }),
      supabase.from("chick_photos").select("*"),
      supabase.from("chick_settings").select("*"),
    ]);

    setChickData(
      Array.from({ length: CHICK_COUNT }, (_, i) => {
        const idx = i + 1;
        const allBids = (bids ?? []).filter((b) => b.chick_index === idx);
        const realBids = allBids.filter((b) => b.amount > 0);
        return {
          topBid: realBids[0] ?? null,
          bidCount: realBids.length,
          photo: (photos ?? []).find((p) => p.chick_index === idx) ?? null,
          settings: (settings ?? []).find((s) => s.chick_index === idx) ?? null,
        };
      })
    );
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchData();
    const id = setInterval(fetchData, 10000);
    return () => clearInterval(id);
  }, [fetchData]);

  const openModal = (idx: number, mode: ModalMode) => {
    setSelectedChick(idx);
    setModalMode(mode);
    setSuccess(false);
    setError("");
    setBidderName("");
    setSuggestedName("");
    setBidAmount("");
  };

  const closeModal = () => setSelectedChick(null);

  const handleSubmit = async () => {
    if (!selectedChick) return;

    if (!bidderName.trim()) { setError("Please enter your name"); return; }
    if (!suggestedName.trim()) { setError("Please enter a name for the chick"); return; }

    let amount = 0;
    if (modalMode === "bid") {
      amount = parseFloat(bidAmount);
      const currentTop = chickData[selectedChick - 1]?.topBid?.amount ?? 0;
      if (isNaN(amount) || amount <= 0) { setError("Please enter a valid bid amount"); return; }
      if (amount <= currentTop) {
        setError(`Your bid must beat the current top of $${currentTop.toFixed(2)}`);
        return;
      }
    }

    setSubmitting(true);
    setError("");

    const res = await fetch("/api/submit-bid", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chick_index: selectedChick,
        bidder_name: bidderName.trim(),
        suggested_name: suggestedName.trim(),
        amount,
      }),
    });

    const data = await res.json();
    setSubmitting(false);

    if (!res.ok) {
      setError(data.error ?? "Something went wrong. Please try again.");
    } else {
      setSuccessMode(modalMode);
      setSuccess(true);
      fetchData();
    }
  };

  const current = selectedChick ? chickData[selectedChick - 1] : null;

  return (
    <div className="page">
      <header className="header">
        <div className="header-inner">
          <span className="leaf-decoration">🌿</span>
          <div>
            <h1 className="site-title">Name Kelvin&apos;s Chicks!</h1>
            <p className="site-subtitle">Suggest a name or place a bid on your favourite chick!</p>
          </div>
          <span className="leaf-decoration">🌿</span>
        </div>
        <nav className="nav">
          <Link href="/leaderboard" className="nav-btn">🏆 Leaderboard</Link>
          <Link href="/admin" className="nav-btn nav-btn-ghost">🔧 Admin</Link>
        </nav>
      </header>

      <div className="charity-banner">
        ❤️ All bids will be donated to <strong>World Vision</strong> and <strong>Campfires for Christ</strong> ❤️
      </div>
      <div className="disclaimer-banner">
        🏆 The highest bidder is <strong>guaranteed</strong> to have their chosen name selected!
      </div>

      <main className="main">
        {loading ? (
          <div className="loading">Loading chicks... 🐣</div>
        ) : (
          <div className="chick-grid">
            {chickData.map((data, i) => {
              const idx = i + 1;
              const url = data.photo ? photoUrl(data.photo) : null;
              return (
                <div key={idx} className="chick-card">
                  <div className="card-photo-area">
                    <ChickPhoto key={url ?? `chick-${idx}`} url={url} index={idx} size={150} />
                  </div>

                  {data.settings?.description && (
                    <div className="chick-description">{data.settings.description}</div>
                  )}

                  <div className="card-body">
                    <h2 className="chick-label">Chick #{idx}</h2>

                    {data.topBid ? (
                      <div className="bid-info">
                        <div className="top-amount">${data.topBid.amount.toFixed(2)}</div>
                        <div className="top-name">&ldquo;{data.topBid.suggested_name}&rdquo;</div>
                        <div className="top-bidder">by {data.topBid.bidder_name}</div>
                      </div>
                    ) : (
                      <div className="no-bids">No bids yet — be first!</div>
                    )}

                    <div className="bid-count-pill">
                      {data.bidCount} bid{data.bidCount !== 1 ? "s" : ""}
                    </div>

                    <div className="card-actions">
                      <button className="suggest-button" onClick={() => openModal(idx, "suggest")}>
                        🐥 Suggest a Name
                      </button>
                      <button className="bid-button" onClick={() => openModal(idx, "bid")}>
                        💰 Place a Bid
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      <footer className="footer">
        <p>🌿 Name Kelvin&apos;s chicks! 🐥 🌿</p>
      </footer>

      {selectedChick && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close-btn" onClick={closeModal}>✕</button>

            {success ? (
              <div className="success-screen">
                <div className="success-emoji">{successMode === "bid" ? "🎉" : "🐥"}</div>
                <h2 className="success-title">
                  {successMode === "bid" ? "You're the top bidder!" : "Name submitted!"}
                </h2>
                <p className="success-body">
                  {successMode === "bid" ? (
                    <>
                      Send payment via Zelle to lock in your chick name!
                      <br />
                      <span className="zelle-addr">{ZELLE}</span>
                    </>
                  ) : (
                    "Thanks for your suggestion! Kelvin will pick his favourite. 🐣"
                  )}
                </p>
                <button className="bid-button" onClick={closeModal}>
                  Back to Chicks 🐣
                </button>
              </div>
            ) : (
              <>
                <div className="modal-tabs">
                  <button
                    className={`modal-tab${modalMode === "suggest" ? " modal-tab-active" : ""}`}
                    onClick={() => { setModalMode("suggest"); setError(""); }}
                  >
                    🐥 Suggest a Name
                  </button>
                  <button
                    className={`modal-tab${modalMode === "bid" ? " modal-tab-active" : ""}`}
                    onClick={() => { setModalMode("bid"); setError(""); }}
                  >
                    💰 Place a Bid
                  </button>
                </div>

                <h2 className="modal-title">
                  {modalMode === "suggest" ? "Name Chick" : "Bid on Chick"} #{selectedChick} 🐥
                </h2>

                <div className="modal-photo-wrap">
                  <ChickPhoto
                    url={current?.photo ? photoUrl(current.photo) : null}
                    index={selectedChick}
                    size={90}
                  />
                </div>

                {modalMode === "bid" && current?.topBid && (
                  <div className="current-top-bid">
                    Current top: <strong>${current.topBid.amount.toFixed(2)}</strong> —{" "}
                    &ldquo;{current.topBid.suggested_name}&rdquo;
                  </div>
                )}

                {modalMode === "suggest" && (
                  <div className="suggest-note">
                    Free! Just suggest your favourite name — Kelvin will choose. 🌿
                  </div>
                )}

                <label className="form-label">Your Name</label>
                <input
                  className="form-input"
                  placeholder="Jane Smith"
                  value={bidderName}
                  onChange={(e) => setBidderName(e.target.value)}
                />

                <label className="form-label">Your Name for the Chick</label>
                <input
                  className="form-input"
                  placeholder="Nugget, Sunny, Peep..."
                  value={suggestedName}
                  onChange={(e) => setSuggestedName(e.target.value)}
                />

                {modalMode === "bid" && (
                  <>
                    <label className="form-label">
                      Bid Amount ($)
                      {current?.topBid && (
                        <span className="min-hint"> — must beat ${current.topBid.amount.toFixed(2)}</span>
                      )}
                    </label>
                    <input
                      className="form-input"
                      type="number"
                      min="0.01"
                      step="0.01"
                      placeholder="10.00"
                      value={bidAmount}
                      onChange={(e) => setBidAmount(e.target.value)}
                    />
                  </>
                )}

                {error && <div className="error-msg">{error}</div>}

                <button
                  className={`bid-button bid-button-full${modalMode === "suggest" ? " suggest-submit" : ""}`}
                  onClick={handleSubmit}
                  disabled={submitting}
                >
                  {submitting
                    ? "Submitting..."
                    : modalMode === "suggest"
                    ? "🐥 Submit Name"
                    : "🐣 Place Bid!"}
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function ChickPhoto({
  url,
  index,
  size = 150,
}: {
  url: string | null;
  index: number;
  size?: number;
}) {
  const [imgError, setImgError] = useState(false);

  if (!url || imgError) {
    return (
      <div
        className="chick-photo-placeholder"
        style={{ width: size, height: size, fontSize: size * 0.38 }}
      >
        🐣
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={url}
      alt={`Chick ${index}`}
      className="chick-photo"
      style={{ width: size, height: size }}
      onError={() => setImgError(true)}
    />
  );
}
