"use client";

import { useState, type FormEvent } from "react";
import { ArrowUpRight, Check, AlertCircle } from "lucide-react";
import { SITE } from "@/data/site";
import type { EditableSiteContent } from "@/lib/cms";
import { Reveal } from "@/components/Reveal";

interface FormState {
  fullName: string;
  email: string;
  phone: string;
  projectType: string;
  projectLocation: string;
  timeline: string;
  description: string;
  website: string;
}

const INITIAL_STATE: FormState = {
  fullName: "",
  email: "",
  phone: "",
  projectType: "Residential Interiors",
  projectLocation: "",
  timeline: "3–6 Months",
  description: "",
  website: "",
};

const PROJECT_TYPES = [
  "Residential Interiors",
  "Commercial Interiors",
  "Hospitality",
  "Contemporary Living",
  "Architectural Interiors",
  "Other",
];

const TIMELINES = [
  "Immediate (Within 1 Month)",
  "1–3 Months",
  "3–6 Months",
  "6+ Months",
  "Flexible / Exploring",
];

export function ContactSection({
  content,
}: {
  content?: EditableSiteContent["contact"];
}) {
  const whatsappNumber = content?.whatsappNumber || SITE.whatsappNumber;
  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
    SITE.whatsappMessage
  )}`;
  const instagramUrl = content?.instagramUrl || SITE.instagram;
  const instagramHandle = content?.instagramHandle || SITE.instagramHandle;
  const studioEmail = content?.studioEmail?.trim() || "";
  const studioLocation = content?.studioLocation?.trim() || "";
  const headlineLine1 = content?.headlineLine1 || "Let's shape";
  const headlineLine2 = content?.headlineLine2 || "your next space.";
  const supportingText =
    content?.supportingText ||
    "Tell us about your vision. We'd love to explore what we can create together.";
  const [form, setForm] = useState<FormState>(INITIAL_STATE);
  const [status, setStatus] = useState<
    "idle" | "submitting" | "success" | "config_required" | "error"
  >("idle");
  const [feedback, setFeedback] = useState<string>("");

  function updateField(field: keyof FormState, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (status === "error") {
      setStatus("idle");
      setFeedback("");
    }
  }

  function buildWhatsAppFallbackUrl(): string {
    const summary = [
      "Hello ALOY PROJECTS, I'd like to discuss a project inquiry:",
      `Name: ${form.fullName || "Not provided"}`,
      `Email: ${form.email || "Not provided"}`,
      form.phone ? `Phone: ${form.phone}` : null,
      `Project Type: ${form.projectType}`,
      `Location: ${form.projectLocation || "Not provided"}`,
      `Estimated Timeline: ${form.timeline}`,
      `Brief: ${form.description || "Not provided"}`,
    ]
      .filter(Boolean)
      .join("\n");

    return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(summary)}`;
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (
      !form.fullName.trim() ||
      !form.email.trim() ||
      !form.projectLocation.trim() ||
      !form.description.trim()
    ) {
      setStatus("error");
      setFeedback(
        "Please complete your name, email address, project location, and project description."
      );
      return;
    }

    setStatus("submitting");
    setFeedback("");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (response.ok && data.ok) {
        setStatus("success");
        setFeedback(
          data.message ||
            "Thank you. Your project inquiry has been received by ALOY PROJECTS."
        );
        setForm(INITIAL_STATE);
        return;
      }

      if (data.configurationRequired) {
        setStatus("config_required");
        setFeedback(
          data.message ||
            "Automated email delivery is awaiting studio environment configuration. You can send your completed brief directly via WhatsApp below."
        );
        return;
      }

      setStatus("error");
      setFeedback(
        data.message ||
          "We could not submit your inquiry right now. Please check your details or reach us directly on WhatsApp."
      );
    } catch {
      setStatus("error");
      setFeedback(
        "A network error occurred. Please try again or reach us directly on WhatsApp."
      );
    }
  }

  const inputClass =
    "w-full border-b border-white/20 bg-transparent py-3.5 text-[0.9375rem] font-normal text-white placeholder:text-white/35 focus:border-white focus:outline-none transition-colors";
  const labelClass = "eyebrow block text-ivory/60 mb-1";

  return (
    <section
      id="contact"
      data-nav-theme="dark"
      className="bg-obsidian py-24 text-ivory md:py-36 lg:py-44"
      aria-labelledby="contact-heading"
    >
      <div className="mx-auto max-w-[1440px] px-6 md:px-12 lg:px-16">
        <div className="grid grid-cols-1 gap-16 lg:grid-cols-12 lg:gap-16">
          {/* Left column — Editorial invitation & direct channels */}
          <div className="flex flex-col justify-between lg:col-span-5">
            <Reveal>
              <p className="eyebrow mb-5 text-white/50">Contact</p>
              <h2
                id="contact-heading"
                className="font-editorial text-5xl leading-[1.02] font-light tracking-[-0.02em] text-ivory sm:text-6xl lg:text-[4.25rem]"
              >
                {headlineLine1}
                <br />
                <span className="italic">{headlineLine2}</span>
              </h2>
              <p className="mt-7 max-w-md text-[0.9375rem] leading-[1.85] font-light text-ivory/75">
                {supportingText}
              </p>

              <div className="mt-10">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-3 bg-ivory px-7 py-4 text-[0.7rem] font-medium tracking-[0.22em] uppercase text-obsidian transition-colors duration-300 hover:bg-cream"
                >
                  <span>Let&apos;s Talk About Your Project</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </Reveal>

            <Reveal
              delay={0.12}
              className="mt-14 space-y-6 border-t border-white/12 pt-10 text-sm lg:mt-20"
            >
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <p className="eyebrow mb-2 text-stone">WhatsApp</p>
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="editorial-link text-ivory/90 hover:text-bronze"
                  >
                    <span>+{whatsappNumber}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>

                <div>
                  <p className="eyebrow mb-2 text-stone">Instagram</p>
                  <a
                    href={instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="editorial-link text-ivory/90 hover:text-bronze"
                  >
                    <span>{instagramHandle}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>

                <div>
                  <p className="eyebrow mb-2 text-stone">Studio Email</p>
                  {studioEmail ? (
                    <a
                      href={`mailto:${studioEmail}`}
                      className="editorial-link text-xs text-ivory/90 hover:text-bronze"
                    >
                      {studioEmail}
                    </a>
                  ) : (
                    <p className="text-xs leading-relaxed text-ivory/50">
                      {SITE.emailPlaceholder}
                    </p>
                  )}
                </div>

                <div>
                  <p className="eyebrow mb-2 text-stone">Studio Location</p>
                  <p className="text-xs leading-relaxed text-ivory/70">
                    {studioLocation || SITE.locationPlaceholder}
                  </p>
                </div>
              </div>
            </Reveal>
          </div>

          {/* Right column — Refined Inquiry Form */}
          <Reveal delay={0.08} className="lg:col-span-7 lg:pl-8">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="border border-white/12 bg-white/[0.02] p-7 sm:p-10 lg:p-12"
            >
              <div className="mb-9 border-b border-white/12 pb-6">
                <p className="eyebrow text-white/60">Project Inquiry</p>
                <p className="mt-2 text-xs leading-relaxed text-ivory/60">
                  Share the essentials of your space, timeline, and aspirations.
                </p>
              </div>

              {/* Hidden anti-spam honeypot field — real visitors never see or fill this */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="contact-website">Website</label>
                <input
                  id="contact-website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={form.website}
                  onChange={(e) => updateField("website", e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 gap-x-8 gap-y-7 sm:grid-cols-2">
                <div>
                  <label htmlFor="fullName" className={labelClass}>
                    Full Name *
                  </label>
                  <input
                    id="fullName"
                    name="fullName"
                    type="text"
                    required
                    autoComplete="name"
                    placeholder="Your full name"
                    value={form.fullName}
                    onChange={(e) => updateField("fullName", e.target.value)}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label htmlFor="email" className={labelClass}>
                    Email Address *
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="you@domain.com"
                    value={form.email}
                    onChange={(e) => updateField("email", e.target.value)}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label htmlFor="phone" className={labelClass}>
                    Phone Number
                  </label>
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    placeholder="+234 ..."
                    value={form.phone}
                    onChange={(e) => updateField("phone", e.target.value)}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label htmlFor="projectType" className={labelClass}>
                    Project Type *
                  </label>
                  <select
                    id="projectType"
                    name="projectType"
                    value={form.projectType}
                    onChange={(e) => updateField("projectType", e.target.value)}
                    className={`${inputClass} cursor-pointer bg-obsidian`}
                  >
                    {PROJECT_TYPES.map((type) => (
                      <option
                        key={type}
                        value={type}
                        className="bg-obsidian text-ivory"
                      >
                        {type}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="projectLocation" className={labelClass}>
                    Project Location *
                  </label>
                  <input
                    id="projectLocation"
                    name="projectLocation"
                    type="text"
                    required
                    placeholder="City / Neighbourhood"
                    value={form.projectLocation}
                    onChange={(e) =>
                      updateField("projectLocation", e.target.value)
                    }
                    className={inputClass}
                  />
                </div>

                <div>
                  <label htmlFor="timeline" className={labelClass}>
                    Estimated Timeline
                  </label>
                  <select
                    id="timeline"
                    name="timeline"
                    value={form.timeline}
                    onChange={(e) => updateField("timeline", e.target.value)}
                    className={`${inputClass} cursor-pointer bg-obsidian`}
                  >
                    {TIMELINES.map((item) => (
                      <option
                        key={item}
                        value={item}
                        className="bg-obsidian text-ivory"
                      >
                        {item}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="description" className={labelClass}>
                    Project Description *
                  </label>
                  <textarea
                    id="description"
                    name="description"
                    rows={4}
                    required
                    placeholder="Tell us about the architecture, scope, atmosphere, and goals for your space..."
                    value={form.description}
                    onChange={(e) => updateField("description", e.target.value)}
                    className={`${inputClass} resize-y`}
                  />
                </div>
              </div>

              {/* Status Feedback */}
              {status === "success" && (
                <div
                  role="status"
                  className="mt-7 flex items-start gap-3 border border-bronze/50 bg-bronze/10 p-4 text-sm text-ivory"
                >
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-bronze" />
                  <p className="font-light leading-relaxed">{feedback}</p>
                </div>
              )}

              {status === "config_required" && (
                <div
                  role="status"
                  className="mt-7 space-y-4 border border-bronze/45 bg-bronze/10 p-5 text-sm text-ivory"
                >
                  <div className="flex items-start gap-3">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-bronze" />
                    <p className="font-light leading-relaxed">{feedback}</p>
                  </div>
                  <a
                    href={buildWhatsAppFallbackUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 border border-ivory/40 px-5 py-2.5 text-[0.6875rem] font-medium tracking-[0.2em] uppercase text-ivory transition-colors hover:bg-ivory hover:text-obsidian"
                  >
                    <span>Send This Brief on WhatsApp</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              )}

              {status === "error" && (
                <div
                  role="alert"
                  className="mt-7 flex items-start gap-3 border border-red-400/40 bg-red-950/30 p-4 text-sm text-red-100"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-300" />
                  <p className="font-light leading-relaxed">{feedback}</p>
                </div>
              )}

              <div className="mt-9 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
                <button
                  type="submit"
                  disabled={status === "submitting"}
                  className="inline-flex items-center justify-center gap-2.5 border border-ivory bg-ivory px-8 py-4 text-[0.7rem] font-medium tracking-[0.22em] uppercase text-obsidian transition-colors duration-300 hover:bg-cream disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {status === "submitting"
                    ? "Submitting Inquiry..."
                    : "Submit Project Inquiry"}
                </button>

                <p className="text-[0.6875rem] tracking-wide text-ivory/45">
                  All inquiries are treated with discretion.
                </p>
              </div>
            </form>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
