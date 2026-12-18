"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Lock, ShieldCheck } from "lucide-react";
import { SITE } from "@/data/site";

export function AdminLoginClient() {
  const router = useRouter();
  const [step, setStep] = useState<"email" | "code">("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [devPreviewCode, setDevPreviewCode] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  async function handleRequestCode(e: FormEvent) {
    e.preventDefault();
    setError("");
    setInfo("");
    setDevPreviewCode(null);

    if (!email.trim()) {
      setError("Please enter your approved studio email address.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/admin/auth/request-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = await res.json();

      if (!res.ok || !data.ok) {
        setError(data.message || "Unable to send verification code.");
        return;
      }

      setInfo(data.message || "Verification code sent.");
      if (data.devPreviewCode) {
        setDevPreviewCode(data.devPreviewCode);
      }
      setStep("code");
    } catch {
      setError("Network error while requesting verification code.");
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyCode(e: FormEvent) {
    e.preventDefault();
    setError("");

    if (!/^\d{6}$/.test(code.trim())) {
      setError("Please enter the 6-digit verification code.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/admin/auth/verify-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), code: code.trim() }),
      });
      const data = await res.json();

      if (!res.ok || !data.ok) {
        setError(data.message || "Invalid verification code.");
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch {
      setError("Network error while verifying code.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-[100svh] flex-col justify-between bg-ivory px-6 py-10 text-charcoal md:px-12">
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between">
        <Link
          href="/"
          className="text-xs font-medium tracking-[0.28em] uppercase text-charcoal hover:opacity-75"
        >
          {SITE.name}
        </Link>
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-[0.7rem] tracking-[0.2em] uppercase text-stone hover:text-charcoal"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Public Website</span>
        </Link>
      </div>

      <main className="mx-auto my-12 w-full max-w-md border border-hairline bg-cream/60 p-8 sm:p-11">
        <div className="mb-8 border-b border-hairline pb-6">
          <div className="mb-3 inline-flex items-center gap-2 text-bronze">
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="eyebrow">Owner Studio Access</span>
          </div>
          <h1 className="font-editorial text-4xl font-light text-charcoal">
            Studio Administration
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-stone">
            Private content management for ALOY PROJECTS. Access is restricted
            strictly to administrator-approved email addresses.
          </p>
        </div>

        {step === "email" ? (
          <form onSubmit={handleRequestCode} className="space-y-6" noValidate>
            <div>
              <label
                htmlFor="admin-email"
                className="eyebrow mb-2 block text-stone"
              >
                Approved Owner Email
              </label>
              <input
                id="admin-email"
                name="email"
                type="email"
                required
                autoComplete="email"
                placeholder="owner@aloyprojects.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full border border-hairline bg-ivory px-4 py-3.5 text-sm text-charcoal placeholder:text-stone/50 focus:border-bronze focus:outline-none"
              />
            </div>

            {error && (
              <div
                role="alert"
                className="border border-red-300 bg-red-50 px-4 py-3 text-xs leading-relaxed text-red-900"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="inline-flex w-full items-center justify-center gap-2.5 bg-obsidian px-6 py-4 text-[0.7rem] font-medium tracking-[0.22em] uppercase text-ivory transition-colors hover:bg-bronze disabled:opacity-60"
            >
              <span>
                {loading ? "Sending One-Time Code..." : "Send Verification Code"}
              </span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyCode} className="space-y-6" noValidate>
            {info && (
              <div className="border border-bronze/40 bg-ivory px-4 py-3 text-xs leading-relaxed text-charcoal">
                {info}
              </div>
            )}

            {devPreviewCode && (
              <div
                data-testid="dev-otp-preview"
                className="border border-bronze bg-obsidian px-4 py-3.5 text-ivory"
              >
                <p className="eyebrow text-white/60">Local Verification Code</p>
                <p className="mt-1 font-mono text-2xl tracking-[0.3em]">
                  {devPreviewCode}
                </p>
              </div>
            )}

            <div>
              <label
                htmlFor="admin-otp"
                className="eyebrow mb-2 block text-stone"
              >
                6-Digit Verification Code for {email}
              </label>
              <input
                id="admin-otp"
                name="code"
                type="text"
                inputMode="numeric"
                maxLength={6}
                required
                autoFocus
                placeholder="000000"
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                className="w-full border border-hairline bg-ivory px-4 py-3.5 text-center font-mono text-xl tracking-[0.4em] text-charcoal placeholder:text-stone/40 focus:border-bronze focus:outline-none"
              />
            </div>

            {error && (
              <div
                role="alert"
                className="border border-red-300 bg-red-50 px-4 py-3 text-xs leading-relaxed text-red-900"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="inline-flex w-full items-center justify-center gap-2.5 bg-obsidian px-6 py-4 text-[0.7rem] font-medium tracking-[0.22em] uppercase text-ivory transition-colors hover:bg-bronze disabled:opacity-60"
            >
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span>{loading ? "Verifying..." : "Sign In to Dashboard"}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setStep("email");
                setCode("");
                setError("");
                setDevPreviewCode(null);
              }}
              className="w-full text-center text-xs tracking-[0.16em] uppercase text-stone hover:text-charcoal"
            >
              Use a different email
            </button>
          </form>
        )}
      </main>

      <footer className="mx-auto w-full max-w-5xl text-center text-[0.6875rem] tracking-[0.18em] uppercase text-stone">
        No public registration · Protected by allowlist &amp; one-time codes
      </footer>
    </div>
  );
}
