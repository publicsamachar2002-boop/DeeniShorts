import { useState } from "react";
import { CheckCircle2, LogOut, ShieldCheck, Trash2, UserCheck, UserPlus, X } from "lucide-react";

export interface NoorReelUser {
  name: string;
  email: string;
  handle: string;
  joinedAt: string;
}

const USER_STORAGE_KEY = "noorreel_user_account_v1";

export function loadSavedAccount(): NoorReelUser | null {
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as NoorReelUser;
    if (parsed && parsed.name && parsed.email) return parsed;
  } catch {
    // ignore
  }
  return null;
}

interface AccountModalProps {
  open: boolean;
  initialTab?: "account" | "privacy";
  user: NoorReelUser | null;
  onClose: () => void;
  onSaveUser: (user: NoorReelUser | null) => void;
  onApplyCreatorHandle?: (handle: string) => void;
}

export function AccountModal({
  open,
  initialTab = "account",
  user,
  onClose,
  onSaveUser,
  onApplyCreatorHandle,
}: AccountModalProps) {
  const [tab, setTab] = useState<"account" | "privacy">(initialTab);
  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [password, setPassword] = useState("");
  const [handle, setHandle] = useState(user?.handle || "");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErr("");
    setMsg("");
    if (!name.trim()) {
      setErr("Please enter your full name.");
      return;
    }
    if (!email.trim() || !email.includes("@")) {
      setErr("Please enter a valid email address.");
      return;
    }
    if (!user && password.length < 4) {
      setErr("Please create a password (at least 4 characters).");
      return;
    }
    const nextUser: NoorReelUser = {
      name: name.trim(),
      email: email.trim().toLowerCase(),
      handle: handle.trim(),
      joinedAt: user?.joinedAt || new Date().toLocaleDateString(),
    };
    try {
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(nextUser));
    } catch {
      // ignore storage quota errors
    }
    onSaveUser(nextUser);
    if (nextUser.handle && onApplyCreatorHandle) {
      onApplyCreatorHandle(nextUser.handle);
    }
    setPassword("");
    setMsg(user ? "Profile updated successfully!" : "Account created! Welcome to NoorReel.");
  };

  const handleSignOut = () => {
    try {
      localStorage.removeItem(USER_STORAGE_KEY);
    } catch {
      // ignore
    }
    onSaveUser(null);
    setName("");
    setEmail("");
    setHandle("");
    setPassword("");
    setMsg("Signed out cleanly from this device.");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
      <div className="w-full max-w-lg max-h-[90vh] flex flex-col rounded-2xl border border-[#2C3E36] studio-3d-modal overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#22302A]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#FFC847] via-[#34D399] to-[#3B82F6] flex items-center justify-center text-[#0A0D0C] shadow-lg">
              {tab === "account" ? <UserPlus className="w-5 h-5" /> : <ShieldCheck className="w-5 h-5" />}
            </div>
            <div>
              <h2 className="text-base font-bold text-[#F4F1E8]">
                {tab === "account" ? "Account & Sign Up" : "Privacy Policy"}
              </h2>
              <p className="text-xs text-[#95A39C]">NoorReel Studio · Safe & Private</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-2 rounded-lg text-[#95A39C] hover:text-white hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Switch Tabs */}
        <div className="grid grid-cols-2 gap-2 px-5 pt-4">
          <button
            type="button"
            onClick={() => {
              setTab("account");
              setErr("");
              setMsg("");
            }}
            className={`py-2.5 rounded-xl text-sm font-semibold transition-all ${
              tab === "account"
                ? "studio-3d-btn-gold"
                : "studio-3d-chip text-[#A7B2AC] hover:text-white"
            }`}
          >
            Sign Up / Profile
          </button>
          <button
            type="button"
            onClick={() => {
              setTab("privacy");
              setErr("");
              setMsg("");
            }}
            className={`py-2.5 rounded-xl text-sm font-semibold transition-all ${
              tab === "privacy"
                ? "studio-3d-btn-gold"
                : "studio-3d-chip text-[#A7B2AC] hover:text-white"
            }`}
          >
            Privacy Policy
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {tab === "account" ? (
            <>
              {user && (
                <div className="p-4 rounded-2xl border border-[#2D453B] bg-gradient-to-r from-[#132922] via-[#122230] to-[#1D1B30] flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#FFC847] to-[#34D399] flex items-center justify-center text-lg font-extrabold text-[#0A0D0C] shrink-0">
                    {user.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 text-sm font-bold text-white truncate">
                      <UserCheck className="w-4 h-4 text-[#34D399] shrink-0" />
                      {user.name}
                    </div>
                    <div className="text-xs text-[#A5B6B0] truncate">{user.email}</div>
                    <div className="text-[11px] text-[#FFC847] mt-0.5">
                      Member since {user.joinedAt}
                    </div>
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-[#B5C0BA] mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Qari Muhammad Imran Rahimi"
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-[#0B100E] border border-[#293933] text-white placeholder:text-[#66736D] focus:border-[#FFC847] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#B5C0BA] mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="yourname@gmail.com"
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-[#0B100E] border border-[#293933] text-white placeholder:text-[#66736D] focus:border-[#FFC847] focus:outline-none"
                  />
                </div>
                {!user && (
                  <div>
                    <label className="block text-xs font-medium text-[#B5C0BA] mb-1">
                      Create Password
                    </label>
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Minimum 4 characters"
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-[#0B100E] border border-[#293933] text-white placeholder:text-[#66736D] focus:border-[#FFC847] focus:outline-none"
                    />
                  </div>
                )}
                <div>
                  <label className="block text-xs font-medium text-[#B5C0BA] mb-1">
                    Video Signature Name (Optional)
                  </label>
                  <input
                    type="text"
                    dir="auto"
                    value={handle}
                    onChange={(e) => setHandle(e.target.value)}
                    placeholder="۞ قَارِئ مُحَمَّد عِمْرَان رَحِيمِي ۞"
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-[#0B100E] border border-[#293933] text-[#FFD978] placeholder:text-[#66736D] focus:border-[#FFC847] focus:outline-none"
                  />
                </div>

                {err && (
                  <p className="text-xs text-[#FF9E9E] bg-[#36161B] border border-[#732A34] rounded-xl p-2.5">
                    {err}
                  </p>
                )}
                {msg && (
                  <p className="flex items-center gap-2 text-xs text-[#86F7C7] bg-[#102E23] border border-[#1E6149] rounded-xl p-2.5">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    {msg}
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl text-sm font-bold studio-3d-btn-gold"
                >
                  {user ? "Update Profile" : "Create Account (Free)"}
                </button>
              </form>

              {user && (
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-semibold text-[#FF9E9E] border border-[#5E2830] hover:bg-[#36161B] transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  Sign Out
                </button>
              )}

              <p className="text-[11px] text-[#7F8C86] leading-relaxed">
                Your profile & projects are stored securely on your own device so NoorReel works even offline inside your Android APK.
              </p>
            </>
          ) : (
            <div className="space-y-4 text-sm leading-relaxed text-[#C9D2CD]">
              <section className="space-y-1">
                <h3 className="text-sm font-bold text-[#FFC847]">1. Data & Local Storage</h3>
                <p className="text-xs text-[#AAB6B0]">
                  NoorReel saves your video projects, theme preferences, creator signature, Dark/Light mode, and local account profile directly on your device storage. We do not sell or share your personal information with advertisers.
                </p>
              </section>
              <section className="space-y-1">
                <h3 className="text-sm font-bold text-[#FFC847]">2. Microphone Permission (Optional)</h3>
                <p className="text-xs text-[#AAB6B0]">
                  Microphone access is requested only when you tap <strong>Start Live Recording</strong> in Voice Studio to record your own recitation, naat, or narration. Recorded audio stays strictly on your device until you choose to export or share your video.
                </p>
              </section>
              <section className="space-y-1">
                <h3 className="text-sm font-bold text-[#FFC847]">3. Gallery & Storage Saving</h3>
                <p className="text-xs text-[#AAB6B0]">
                  Media storage permission is used solely to save your exported MP4/WebM reels directly into your phone&apos;s Gallery (<strong>Movies/NoorReel</strong>). NoorReel never reads or modifies your other personal photos or videos.
                </p>
              </section>
              <section className="space-y-1">
                <h3 className="text-sm font-bold text-[#FFC847]">4. Quran Audio & Online Features</h3>
                <p className="text-xs text-[#AAB6B0]">
                  When streaming Quran verses and Qari recitations, the app fetches authentic text and MP3 audio from public Islamic audio services (AlQuran Cloud &amp; EveryAyah). AI script and AI voiceover features run securely over HTTPS only when triggered by you.
                </p>
              </section>
              <section className="space-y-1">
                <h3 className="text-sm font-bold text-[#FFC847]">5. Children&apos;s Safety &amp; Content</h3>
                <p className="text-xs text-[#AAB6B0]">
                  NoorReel is built as a family-friendly Islamic creative studio with no intrusive ads, no hidden tracking, and no harmful content.
                </p>
              </section>
              <section className="space-y-1">
                <h3 className="text-sm font-bold text-[#FFC847]">6. Delete Your Data Anytime</h3>
                <p className="text-xs text-[#AAB6B0]">
                  You can delete individual projects, sign out of your profile, or reset all locally stored app data anytime from your device settings or the button below.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    try {
                      localStorage.removeItem(USER_STORAGE_KEY);
                    } catch {
                      // ignore
                    }
                    onSaveUser(null);
                    setMsg("Saved account profile removed from this device.");
                    setTab("account");
                  }}
                  className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-[#FF9E9E] border border-[#5E2830] hover:bg-[#36161B]"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Clear Local Account Data
                </button>
              </section>
              <p className="text-[11px] text-[#7E8A84] pt-2 border-t border-[#22302A]">
                Last updated: December 2026 · NoorReel Islamic Short Video Studio
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
