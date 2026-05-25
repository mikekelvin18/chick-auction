"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

const CHICK_COUNT = 7;
const ADMIN_PASSWORD = "chickadmin";

interface Entry {
  id: string;
  bidder_name: string;
  suggested_name: string;
  amount: number;
  created_at: string;
}

export default function Admin() {
  const [password, setPassword] = useState("");
  const [authenticated, setAuthenticated] = useState(false);
  const [authError, setAuthError] = useState(false);
  const [uploading, setUploading] = useState<number | null>(null);
  const [uploadStatus, setUploadStatus] = useState<Record<number, string>>({});
  const [currentPhotos, setCurrentPhotos] = useState<Record<number, string>>({});
  const [descriptions, setDescriptions] = useState<Record<number, string>>({});
  const [savingDesc, setSavingDesc] = useState<number | null>(null);
  const [descStatus, setDescStatus] = useState<Record<number, string>>({});
  const [suggestions, setSuggestions] = useState<Record<number, Entry[]>>({});
  const [bids, setBids] = useState<Record<number, Entry[]>>({});

  useEffect(() => {
    if (!authenticated) return;
    Promise.all([
      supabase.from("chick_photos").select("*"),
      supabase.from("chick_settings").select("*"),
      supabase.from("chick_bids").select("*").order("amount", { ascending: false }),
    ]).then(([{ data: photos }, { data: settings }, { data: allBids }]) => {
      if (photos) {
        const map: Record<number, string> = {};
        photos.forEach((p) => {
          map[p.chick_index] = `${p.photo_url}?t=${new Date(p.updated_at).getTime()}`;
        });
        setCurrentPhotos(map);
      }
      if (settings) {
        const map: Record<number, string> = {};
        settings.forEach((s) => { map[s.chick_index] = s.description ?? ""; });
        setDescriptions(map);
      }
      if (allBids) {
        const suggMap: Record<number, Entry[]> = {};
        const bidsMap: Record<number, Entry[]> = {};
        for (let i = 1; i <= CHICK_COUNT; i++) {
          suggMap[i] = allBids.filter((b) => b.chick_index === i && b.amount === 0);
          bidsMap[i] = allBids.filter((b) => b.chick_index === i && b.amount > 0);
        }
        setSuggestions(suggMap);
        setBids(bidsMap);
      }
    });
  }, [authenticated]);

  const handleLogin = () => {
    if (password === ADMIN_PASSWORD) {
      setAuthenticated(true);
      setAuthError(false);
    } else {
      setAuthError(true);
    }
  };

  const handleUpload = async (chickIndex: number, file: File) => {
    setUploading(chickIndex);
    setUploadStatus((prev) => ({ ...prev, [chickIndex]: "Uploading..." }));
    try {
      const ext = file.name.split(".").pop() || "jpg";
      const filename = `chick-${chickIndex}.${ext}`;
      const { error: storageError } = await supabase.storage
        .from("chick-photos")
        .upload(filename, file, { upsert: true, contentType: file.type });
      if (storageError) throw storageError;
      const { data: { publicUrl } } = supabase.storage.from("chick-photos").getPublicUrl(filename);
      const now = new Date().toISOString();
      const { error: dbError } = await supabase
        .from("chick_photos")
        .upsert({ chick_index: chickIndex, photo_url: publicUrl, updated_at: now });
      if (dbError) throw dbError;
      setCurrentPhotos((prev) => ({ ...prev, [chickIndex]: `${publicUrl}?t=${Date.now()}` }));
      setUploadStatus((prev) => ({ ...prev, [chickIndex]: "✅ Uploaded!" }));
    } catch (err) {
      console.error(err);
      setUploadStatus((prev) => ({ ...prev, [chickIndex]: "❌ Upload failed" }));
    } finally {
      setUploading(null);
    }
  };

  const handleSaveDescription = async (chickIndex: number) => {
    setSavingDesc(chickIndex);
    setDescStatus((prev) => ({ ...prev, [chickIndex]: "Saving..." }));
    const { error } = await supabase.from("chick_settings").upsert({
      chick_index: chickIndex,
      description: descriptions[chickIndex] ?? "",
    });
    setSavingDesc(null);
    setDescStatus((prev) => ({
      ...prev,
      [chickIndex]: error ? "❌ Failed" : "✅ Saved!",
    }));
  };

  if (!authenticated) {
    return (
      <div className="page">
        <header className="header">
          <div className="header-inner">
            <h1 className="site-title">🔧 Admin Login</h1>
          </div>
          <nav className="nav">
            <Link href="/" className="nav-btn">🐣 Back to Auction</Link>
          </nav>
        </header>
        <main className="main">
          <div className="auth-box">
            <h2 className="auth-title">Enter Password</h2>
            <label className="form-label">Password</label>
            <input
              className="form-input"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleLogin()}
            />
            {authError && <div className="error-msg">Incorrect password. Try again.</div>}
            <button className="bid-button bid-button-full" onClick={handleLogin}>Login</button>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="page">
      <header className="header">
        <div className="header-inner">
          <span className="leaf-decoration">🔧</span>
          <div>
            <h1 className="site-title">Admin Panel</h1>
            <p className="site-subtitle">Name Kelvin&apos;s Chicks! — Photos, personalities &amp; submissions</p>
          </div>
          <span className="leaf-decoration">🔧</span>
        </div>
        <nav className="nav">
          <Link href="/" className="nav-btn">🐣 Back to Auction</Link>
        </nav>
      </header>

      <main className="main">
        <div className="admin-grid">
          {Array.from({ length: CHICK_COUNT }, (_, i) => {
            const idx = i + 1;
            const photo = currentPhotos[idx];
            const uploadSt = uploadStatus[idx];
            const descSt = descStatus[idx];
            const isUploading = uploading === idx;
            const isSavingDesc = savingDesc === idx;
            const chickSuggestions = suggestions[idx] ?? [];
            const chickBids = bids[idx] ?? [];

            return (
              <div key={idx} className="admin-card">
                <h3 className="admin-chick-title">Chick #{idx}</h3>

                {photo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={photo} alt={`Chick ${idx}`} className="admin-current-photo" />
                ) : (
                  <div className="admin-photo-placeholder">🐣</div>
                )}

                <label
                  htmlFor={`upload-${idx}`}
                  className={`upload-label${uploading !== null ? " disabled" : ""}`}
                >
                  {isUploading ? "Uploading..." : "📷 Upload Photo"}
                </label>
                <input
                  id={`upload-${idx}`}
                  type="file"
                  accept="image/*"
                  style={{ display: "none" }}
                  disabled={uploading !== null}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleUpload(idx, file);
                    e.target.value = "";
                  }}
                />
                {uploadSt && <div className="upload-status">{uploadSt}</div>}

                <div className="desc-section">
                  <label className="form-label" style={{ textAlign: "left", width: "100%" }}>
                    Personality
                  </label>
                  <textarea
                    className="form-input desc-textarea"
                    placeholder="e.g. The curious one — always first to explore..."
                    value={descriptions[idx] ?? ""}
                    onChange={(e) =>
                      setDescriptions((prev) => ({ ...prev, [idx]: e.target.value }))
                    }
                  />
                  <button
                    className="suggest-button"
                    style={{ width: "100%", marginTop: 6 }}
                    onClick={() => handleSaveDescription(idx)}
                    disabled={isSavingDesc}
                  >
                    {isSavingDesc ? "Saving..." : "💾 Save Description"}
                  </button>
                  {descSt && <div className="upload-status">{descSt}</div>}
                </div>

                {chickBids.length > 0 && (
                  <div className="submissions-section">
                    <div className="submissions-title">💰 Bids ({chickBids.length})</div>
                    {chickBids.map((b) => (
                      <div key={b.id} className="submission-row submission-bid">
                        <span className="submission-name">&ldquo;{b.suggested_name}&rdquo;</span>
                        <span className="submission-meta">{b.bidder_name} · <strong>${b.amount.toFixed(2)}</strong></span>
                      </div>
                    ))}
                  </div>
                )}

                {chickSuggestions.length > 0 && (
                  <div className="submissions-section">
                    <div className="submissions-title">🐥 Name Suggestions ({chickSuggestions.length})</div>
                    {chickSuggestions.map((s) => (
                      <div key={s.id} className="submission-row">
                        <span className="submission-name">&ldquo;{s.suggested_name}&rdquo;</span>
                        <span className="submission-meta">{s.bidder_name}</span>
                      </div>
                    ))}
                  </div>
                )}

                {chickBids.length === 0 && chickSuggestions.length === 0 && (
                  <div className="no-submissions">No submissions yet</div>
                )}
              </div>
            );
          })}
        </div>
      </main>

      <footer className="footer">
        <p>🌿 Admin Panel 🔧 🌿</p>
      </footer>
    </div>
  );
}
