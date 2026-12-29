"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bricolage_Grotesque } from "next/font/google";
import {
  clearStoredAuth,
  getStoredAuth,
  loginUser,
  registerUser,
  type AuthUser,
} from "@/lib/api";

const display = Bricolage_Grotesque({ subsets: ["latin"], display: "swap" });

export default function AuthPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [collegeId, setCollegeId] = useState("");
  const [password, setPassword] = useState("");

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  useEffect(() => {
    const stored = getStoredAuth();
    if (stored?.user) {
      setCurrentUser(stored.user);
    }
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccessMsg("");
    setBusy(true);

    try {
      if (mode === "login") {
        const res = await loginUser({ email, password });
        setCurrentUser(res.user);
        setSuccessMsg(`Welcome back, ${res.user.fullName}! Redirecting...`);
        setTimeout(() => router.push("/"), 700);
      } else {
        const res = await registerUser({
          fullName,
          email,
          phone,
          collegeId,
          password,
        });
        setCurrentUser(res.user);
        setSuccessMsg(`Account created! Welcome, ${res.user.fullName}.`);
        setTimeout(() => router.push("/"), 700);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed.");
    } finally {
      setBusy(false);
    }
  }

  function handleLogout() {
    clearStoredAuth();
    setCurrentUser(null);
    setSuccessMsg("You have been signed out.");
  }

  return (
    <div className="min-h-screen bg-[#FFFCF8] px-6 py-16 text-[#24201D] md:px-12">
      <div className="mx-auto max-w-md">
        {currentUser ? (
          <div className="rounded-3xl border border-orange-200 bg-white p-8 shadow-sm">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F97316] text-base font-bold text-white">
              {currentUser.fullName.charAt(0).toUpperCase()}
            </div>
            <h1 className={`${display.className} mt-4 text-2xl font-bold`}>
              Signed in as {currentUser.fullName}
            </h1>
            <p className="mt-1 text-sm text-[#75665B]">{currentUser.email}</p>
            {currentUser.collegeId && (
              <p className="mt-2 inline-block rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-[#EA580C]">
                College ID: {currentUser.collegeId}
              </p>
            )}

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/internships"
                className="rounded-full bg-[#F97316] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#EA580C]"
              >
                Explore Internships
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-full border border-orange-200 px-5 py-2.5 text-sm font-semibold text-[#75665B] hover:bg-orange-50"
              >
                Sign Out
              </button>
            </div>
          </div>
        ) : (
          <div className="rounded-3xl border border-orange-200/80 bg-white p-8 shadow-sm">
            <div className="flex items-center gap-2">
              <span className="h-px w-6 bg-[#F97316]" />
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#EA580C]">
                Xavier&apos;s Insight Account
              </span>
            </div>

            <h1 className={`${display.className} mt-3 text-3xl font-bold tracking-tight`}>
              {mode === "login" ? "Welcome Back" : "Create Your Account"}
            </h1>
            <p className="mt-2 text-sm text-[#75665B]">
              {mode === "login"
                ? "Sign in to apply for internships, register for events, and track updates."
                : "Join Xavier's Insight to unlock campus internships, events, and trips."}
            </p>

            {/* Mode Switcher */}
            <div className="mt-6 grid grid-cols-2 gap-1 rounded-2xl border border-orange-100 bg-[#FFFCF8] p-1">
              <button
                type="button"
                onClick={() => {
                  setMode("login");
                  setError("");
                }}
                className={`rounded-xl py-2 text-xs font-semibold transition ${
                  mode === "login"
                    ? "bg-[#F97316] text-white"
                    : "text-[#75665B] hover:text-[#24201D]"
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("register");
                  setError("");
                }}
                className={`rounded-xl py-2 text-xs font-semibold transition ${
                  mode === "register"
                    ? "bg-[#F97316] text-white"
                    : "text-[#75665B] hover:text-[#24201D]"
                }`}
              >
                Create Account
              </button>
            </div>

            {error && (
              <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
                {error}
              </div>
            )}
            {successMsg && (
              <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-700">
                {successMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              {mode === "register" && (
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#75665B]">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g., Aarav Sharma"
                    className="w-full rounded-xl border border-orange-200 bg-[#FFFCF8] px-4 py-2.5 text-sm outline-none focus:border-[#F97316]"
                  />
                </div>
              )}

              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#75665B]">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@xaviers.edu"
                  className="w-full rounded-xl border border-orange-200 bg-[#FFFCF8] px-4 py-2.5 text-sm outline-none focus:border-[#F97316]"
                />
              </div>

              {mode === "register" && (
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#75665B]">
                      Phone
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="9876543210"
                      className="w-full rounded-xl border border-orange-200 bg-[#FFFCF8] px-3.5 py-2.5 text-sm outline-none focus:border-[#F97316]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#75665B]">
                      College ID (optional)
                    </label>
                    <input
                      type="text"
                      value={collegeId}
                      onChange={(e) => setCollegeId(e.target.value)}
                      placeholder="XI-2027-01"
                      className="w-full rounded-xl border border-orange-200 bg-[#FFFCF8] px-3.5 py-2.5 text-sm outline-none focus:border-[#F97316]"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#75665B]">
                  Password *
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full rounded-xl border border-orange-200 bg-[#FFFCF8] px-4 py-2.5 text-sm outline-none focus:border-[#F97316]"
                />
              </div>

              <button
                type="submit"
                disabled={busy}
                className="w-full rounded-full bg-[#F97316] py-3 text-sm font-semibold text-white shadow-lg shadow-orange-500/20 transition hover:bg-[#EA580C] disabled:opacity-50"
              >
                {busy
                  ? "Please wait..."
                  : mode === "login"
                    ? "Sign In →"
                    : "Create Account →"}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
