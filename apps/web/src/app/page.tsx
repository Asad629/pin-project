"use client";

import {
  MobileNav,
  MobileNavHeader,
  MobileNavMenu,
  MobileNavToggle,
  Navbar,
  NavBody,
} from "@/components/ui/resizable-navbar";
import {
  ArrowRight,
  BarChart3,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  FolderKanban,
  LinkIcon,
  Mail,
  MapPin,
  MessageCircle,
  Moon,
  Package,
  Send,
  Shield,
  Sun,
  Wrench,
  X,
} from "lucide-react";
import { useTheme } from "next-themes";
import Image from "next/image";
import Link from "next/link";
import {
  type MouseEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { useInView } from "react-intersection-observer";

/* ───────────────────────── Data ───────────────────────── */

const problemCards = [
  {
    title: "Disconnected tools",
    description:
      "Radios, emails, texts, and spreadsheets — all operating in silos.",
  },
  {
    title: "No location context",
    description:
      "Work happens somewhere on the property. Most tools have no idea where.",
  },
  {
    title: "Zero unified visibility",
    description:
      "Leadership relies on status meetings to understand what's actually happening.",
  },
];

const beats = [
  {
    label: "The Map",
    title: "Your venue, mapped.",
    description:
      "PIN builds a custom digital map of your property — every floor, every zone, every space. This becomes the operational foundation everything else is built on.",
  },
  {
    label: "The Pin",
    title: "Every issue becomes a Pin.",
    description:
      "Anything that needs attention gets dropped on the map as a Pin — at the exact location where the work takes place. Assigned to a department, routed to a team member, tracked to completion.",
  },
  {
    label: "The Layer",
    title: "A live operational layer across the entire venue.",
    description:
      "As work happens, the map updates in real time. Managers see what's open, what's overdue, and where issues are clustering. Executives see the health of the entire property at a glance.",
  },
];

const roleCards = [
  {
    title: "Frontline Teams",
    tagline: "In the field.",
    description:
      "Create Pins, complete tasks, respond to incidents, and communicate — all from a mobile-first app tied to the exact location of the work. No paperwork. No radio tag. Just open the app and get it done.",
  },
  {
    title: "Managers",
    tagline: "In control.",
    description:
      "Full visibility into every open Pin across your department. Assign and reassign work, track progress, follow active incidents, and hold your team accountable — without chasing anyone down.",
  },
  {
    title: "Executives",
    tagline: "In the picture.",
    description:
      "A real-time operational dashboard across the entire property. Completion rates, active incidents, overdue work, and hotspot areas — all visible without a single status meeting.",
  },
];

const modules = [
  {
    icon: MapPin,
    title: "Task Management",
    description:
      "Create, assign, and track work across every department — tied to a precise location on the map.",
  },
  {
    icon: ClipboardCheck,
    title: "Inspections & Checklists",
    description:
      "Automate daily routines, scheduled inspections, and preventive maintenance — with instant task creation when issues are found.",
  },
  {
    icon: Wrench,
    title: "Asset Management",
    description:
      "Every asset has a digital profile on the map — maintenance history, schedules, linked inventory, and full operational record.",
  },
  {
    icon: Shield,
    title: "Incident Management",
    description:
      "Dispatch officers, track active incidents, and document everything in real time — from open to cleared.",
  },
  {
    icon: MessageCircle,
    title: "Operational Communication",
    description:
      "All conversations happen in context — within Pins, across teams, or one-on-one. No more lost threads.",
  },
  {
    icon: Building2,
    title: "Location Management",
    description:
      "Every space on the property becomes a data layer — storing documents, activity history, and operational insights.",
  },
  {
    icon: BarChart3,
    title: "Analytics",
    description:
      "Completion rates, response times, workload by team, and AI-generated hotspot and health reports — your operations turned into actionable intelligence.",
  },
  {
    icon: FolderKanban,
    title: "Project Management",
    description:
      "Multi-department projects with linked tasks, milestones, and centralized progress tracking.",
  },
  {
    icon: Package,
    title: "Inventory Management",
    description:
      "Track parts, supplies, and materials across the property — with automatic restock alerts when stock falls below threshold.",
  },
  {
    icon: Calendar,
    title: "Scheduling",
    description:
      "Build department schedules, assign staff to zones, and surface the right person when assigning work — with break tracking built in.",
  },
  {
    icon: LinkIcon,
    title: "Tenant & Vendor Portals",
    description:
      "Tenants submit requests via a dedicated link or QR code — no account needed. External vendors receive and action Pins directly via email.",
  },
  {
    icon: FileText,
    title: "Document Management",
    description:
      "SOPs, manuals, and files attached directly to locations, assets, and Pins — accessible where the work happens, not buried in a shared drive.",
  },
];

const stats = [
  {
    value: 3.5,
    suffix: "M",
    decimals: 1,
    label: "Square feet of live operations",
  },
  {
    value: 31,
    suffix: "",
    decimals: 0,
    label: "Departments actively using PIN",
  },
  { value: 500, suffix: "+", decimals: 0, label: "Users across all teams" },
  {
    value: 60000,
    suffix: "+",
    decimals: 0,
    label: "Pins created in the last 12 months",
  },
  {
    value: 3500,
    suffix: "+",
    decimals: 0,
    label: "Assets digitally cloned across the property",
  },
];

const beforePin = [
  "Different systems per department",
  "Manual handoffs via radios, calls, emails, texts",
  "Work lost or delayed due to unclear ownership",
  "Status meetings required just to understand progress",
];

const afterPin = [
  "All work flows through one system",
  "Faster response times across departments",
  "Dramatic reduction in radio chatter, calls, emails, texts",
  "Real-time visibility replaces status meetings",
];

const testimonials = [
  {
    quote:
      "At this scale, the biggest challenge isn't volume — it's coordination. We needed a single system that could support every department, not just one team.",
    author: "Bryan Gaus",
    role: "SVP of Operations",
  },
  {
    quote:
      "For the first time, we can see the status of work across the entire property without chasing updates. That alone changed how we operate day to day.",
    author: "Aileen Alacron",
    role: "Property Manager",
  },
  {
    quote:
      "I used to get requests over text and forget half of them by the time I got there. It was hard to track things. Now everything's on my phone with the exact location. I just go fix it.",
    author: "Ted Alvarez",
    role: "Housekeeping Manager",
  },
];

const venueTypes = [
  "Shopping Malls",
  "Resorts & Hotels",
  "Stadiums & Arenas",
  "Airports",
  "Casinos",
  "Convention Centers",
  "Office Complexes",
  "Entertainment Venues",
];

const propertyTypes = [
  "Shopping Mall",
  "Resort",
  "Stadium",
  "Airport",
  "Casino",
  "Convention Center",
  "Office Complex",
  "Entertainment Venue",
  "Other",
];

/* ───────────────────────── Hooks ──────────────────────── */

function useAnimatedCounter(
  target: number,
  decimals: number,
  shouldAnimate: boolean,
) {
  const [display, setDisplay] = useState("0");
  const hasRun = useRef(false);

  useEffect(() => {
    if (!shouldAnimate || hasRun.current) return;
    hasRun.current = true;

    const duration = 2000;
    const start = performance.now();

    const tick = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = eased * target;

      if (decimals > 0) {
        setDisplay(current.toFixed(decimals));
      } else {
        setDisplay(Math.floor(current).toLocaleString());
      }

      if (progress < 1) requestAnimationFrame(tick);
    };

    requestAnimationFrame(tick);
  }, [shouldAnimate, target, decimals]);

  return display;
}

/* ───────────────────── Shared Components ──────────────── */

function Reveal({
  children,
  className = "",
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const { ref, inView } = useInView({ threshold: 0.08, triggerOnce: true });
  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: inView ? 1 : 0,
        transform: inView ? "translateY(0)" : "translateY(28px)",
        transition: `opacity 0.9s cubic-bezier(0.16, 1, 0.3, 1) ${delay}s, transform 0.9s cubic-bezier(0.16, 1, 0.3, 1) ${delay}s`,
      }}
    >
      {children}
    </div>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-center gap-3 mb-6">
      <div className="h-px w-8 bg-blue-400/40" />
      <p className="text-blue-600 dark:text-blue-400 text-xs font-semibold tracking-[0.2em] uppercase">
        {children}
      </p>
      <div className="h-px w-8 bg-blue-400/40" />
    </div>
  );
}

const heroPins = [
  { icon: Wrench, top: "12%", left: "6%", size: 11, rotate: -8, delay: 0 },
  { icon: Shield, top: "22%", right: "8%", size: 12, rotate: 6, delay: 0.8 },
  {
    icon: MessageCircle,
    top: "62%",
    left: "4%",
    size: 10,
    rotate: -4,
    delay: 2,
  },
  {
    icon: ClipboardCheck,
    top: "70%",
    right: "5%",
    size: 11,
    rotate: 8,
    delay: 1.2,
  },
  { icon: Package, top: "18%", right: "24%", size: 9, rotate: -6, delay: 0.4 },
  { icon: Building2, top: "78%", left: "20%", size: 10, rotate: 4, delay: 1.6 },
  { icon: Calendar, top: "82%", right: "22%", size: 9, rotate: -7, delay: 3 },
  { icon: MapPin, top: "44%", left: "10%", size: 10, rotate: -10, delay: 2.2 },
  { icon: FileText, top: "48%", right: "11%", size: 9, rotate: 9, delay: 0.6 },
];

function DecorativePin({
  icon: Icon,
  top,
  left,
  right,
  size,
  rotate,
  delay,
}: {
  icon: typeof MapPin;
  top: string;
  left?: string;
  right?: string;
  size: number;
  rotate: number;
  delay: number;
}) {
  return (
    <div
      className="absolute hidden md:block animate-pin-float pointer-events-none"
      style={
        {
          top,
          left,
          right,
          animationDelay: `${delay}s`,
          "--pin-rot": `${rotate}deg`,
        } as React.CSSProperties
      }
    >
      {/* Pin teardrop wrapper */}
      <div
        className="relative"
        style={{ width: `${size * 4}px`, height: `${size * 4}px` }}
      >
        <div className="absolute inset-0 rounded-full rounded-bl-none bg-white dark:bg-surface border border-border shadow-lg flex items-center justify-center -rotate-45">
          <Icon
            className="text-blue-600 dark:text-blue-400 rotate-45"
            style={{ width: `${size * 2}px`, height: `${size * 2}px` }}
          />
        </div>
      </div>
    </div>
  );
}

function IPhoneFrame({
  src,
  alt,
  className = "",
}: {
  src: string;
  alt: string;
  className?: string;
}) {
  return (
    <div className={`relative w-60 sm:w-64 shrink-0 ${className}`}>
      <div className="relative rounded-[2.75rem] border-[7px] border-gray-800 dark:border-gray-700 bg-black p-1 shadow-2xl shadow-black/30">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-28 h-6 bg-black rounded-b-2xl z-10" />
        <div className="relative overflow-hidden rounded-[2rem] bg-white aspect-1206/2622">
          <Image
            src={src}
            alt={alt}
            width={603}
            height={1311}
            className="absolute inset-0 w-full h-full object-cover"
          />
        </div>
      </div>
    </div>
  );
}

const desktopScreens = [
  {
    src: "/pin-web-map-new.png",
    alt: "PIN web — live map view",
    label: "Pins",
  },
  {
    src: "/pin-equipment-map(web).png",
    alt: "PIN web — equipment map",
    label: "Equipment",
  },
  {
    src: "/nalytics-new1.jpeg",
    alt: "PIN web — analytics dashboard",
    label: "Analytics",
  },
];

function BrowserFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-xl overflow-hidden shadow-2xl shadow-black/10 border border-border bg-muted">
      <div className="flex items-center gap-2 px-4 py-3 bg-muted border-b border-border">
        <div className="flex gap-1.5">
          <div className="w-3 h-3 rounded-full bg-red-500/80" />
          <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
          <div className="w-3 h-3 rounded-full bg-green-500/80" />
        </div>
        <div className="flex-1 flex justify-center">
          <div className="bg-surface rounded-md px-4 py-1 text-xs text-muted-foreground font-mono">
            pin.works
          </div>
        </div>
        <div className="w-13" />
      </div>
      {children}
    </div>
  );
}

function CommandCenterShowcase() {
  const [index, setIndex] = useState(0);

  return (
    <div className="space-y-8">
      <div className="relative w-full max-w-4xl mx-auto">
        <BrowserFrame>
          <div className="relative overflow-hidden aspect-2880/1800">
            {desktopScreens.map((shot, i) => (
              <Image
                key={shot.src}
                src={shot.src}
                alt={shot.alt}
                width={2880}
                height={1800}
                priority={i === 0}
                className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-500 ease-in-out ${
                  i === index ? "opacity-100" : "opacity-0"
                }`}
              />
            ))}
          </div>
        </BrowserFrame>
      </div>

      <div className="flex items-center justify-center gap-2">
        {desktopScreens.map((shot, i) => (
          <button
            key={shot.label}
            type="button"
            onClick={() => setIndex(i)}
            className={`w-24 py-2 rounded-full text-xs font-medium transition-all ${
              i === index
                ? "bg-foreground text-background shadow-md"
                : "bg-white dark:bg-surface text-muted-foreground border border-border hover:text-foreground hover:bg-white/80 dark:hover:bg-surface/80"
            }`}
          >
            {shot.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function AnimatedStat({
  value,
  suffix,
  decimals,
  label,
  inView,
  delay,
}: {
  value: number;
  suffix: string;
  decimals: number;
  label: string;
  inView: boolean;
  delay: number;
}) {
  const display = useAnimatedCounter(value, decimals, inView);

  return (
    <Reveal delay={delay}>
      <p className="text-3xl sm:text-4xl font-bold tracking-tight text-blue-600 dark:text-blue-400">
        {display}
        {suffix}
      </p>
      <p className="mt-3 text-sm text-muted-foreground leading-snug">{label}</p>
    </Reveal>
  );
}

/* ───────────────────── Contact Form ──────────────────── */

function ContactForm() {
  const [formData, setFormData] = useState({
    name: "",
    title: "",
    organization: "",
    email: "",
    propertyType: "",
    message: "",
  });
  const [sent, setSent] = useState(false);

  const buildMailto = useCallback(() => {
    const parts = ["pin", "americandream", "com"];
    return `${parts[0]}@${parts[1]}.${parts[2]}`;
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const to = buildMailto();
    const subject = encodeURIComponent(
      `PIN Demo Request from ${formData.name} — ${formData.organization}`,
    );
    const body = encodeURIComponent(
      `Name: ${formData.name}\nTitle: ${formData.title}\nOrganization: ${formData.organization}\nEmail: ${formData.email}\nProperty Type: ${formData.propertyType}\n\n${formData.message}`,
    );
    window.location.href = `mailto:${to}?subject=${subject}&body=${body}`;
    setSent(true);
  };

  const update = (field: string, value: string) =>
    setFormData((prev) => ({ ...prev, [field]: value }));

  const inputClass =
    "w-full bg-muted/50 border border-border rounded-xl px-4 py-3 text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-foreground/20 focus:border-foreground/30 transition-all text-sm";

  if (sent) {
    return (
      <div className="text-center py-8">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-emerald-500/20 mb-4">
          <CheckCircle2 className="w-6 h-6 text-emerald-500" />
        </div>
        <p className="text-foreground font-medium text-lg">
          Your email client should have opened.
        </p>
        <p className="text-muted-foreground text-sm mt-2">
          If it didn&apos;t, please reach out to us directly.
        </p>
        <button
          type="button"
          onClick={() => setSent(false)}
          className="mt-4 text-sm text-muted-foreground hover:text-foreground underline underline-offset-4 transition-colors"
        >
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="contact-name" className="sr-only">
            Name
          </label>
          <input
            id="contact-name"
            type="text"
            placeholder="Name"
            required
            value={formData.name}
            onChange={(e) => update("name", e.target.value)}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="contact-title" className="sr-only">
            Title
          </label>
          <input
            id="contact-title"
            type="text"
            placeholder="Title"
            required
            value={formData.title}
            onChange={(e) => update("title", e.target.value)}
            className={inputClass}
          />
        </div>
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="contact-org" className="sr-only">
            Organization
          </label>
          <input
            id="contact-org"
            type="text"
            placeholder="Organization"
            required
            value={formData.organization}
            onChange={(e) => update("organization", e.target.value)}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="contact-email" className="sr-only">
            Email
          </label>
          <input
            id="contact-email"
            type="email"
            placeholder="Email"
            required
            value={formData.email}
            onChange={(e) => update("email", e.target.value)}
            className={inputClass}
          />
        </div>
      </div>
      <div>
        <label htmlFor="contact-property" className="sr-only">
          Property Type
        </label>
        <select
          id="contact-property"
          required
          value={formData.propertyType}
          onChange={(e) => update("propertyType", e.target.value)}
          className={`${inputClass} ${!formData.propertyType ? "text-muted-foreground/60" : ""}`}
        >
          <option value="" disabled>
            Property Type
          </option>
          {propertyTypes.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="contact-message" className="sr-only">
          Message
        </label>
        <textarea
          id="contact-message"
          placeholder="Anything you'd like us to know before we connect?"
          rows={4}
          value={formData.message}
          onChange={(e) => update("message", e.target.value)}
          className={`${inputClass} resize-none`}
        />
      </div>
      <button
        type="submit"
        className="group inline-flex items-center justify-center gap-2 w-full bg-foreground text-background font-medium px-8 py-3.5 rounded-xl hover:bg-foreground/90 hover:shadow-lg transition-all text-sm"
      >
        Book Your Demo
        <Send className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
      </button>
    </form>
  );
}

/* ───────────────────── Navigation ────────────────────── */

const NAV_ITEMS = [
  { id: "how-it-works", label: "How It Works" },
  { id: "platform", label: "Platform" },
  { id: "contact", label: "Contact" },
];

function FloatingHeader() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isDark = resolvedTheme === "dark";
  const toggleTheme = () => setTheme(isDark ? "light" : "dark");
  const handleLogoClick = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <Navbar className="fixed top-4 z-50 px-4">
      <NavBody className="border border-border/70 bg-surface-raised/85 px-3 py-2 shadow-sm backdrop-blur-xl dark:bg-surface-raised/80">
        <div className="relative z-20 flex flex-1 items-center gap-1">
          <a
            href="#"
            onClick={handleLogoClick}
            className="flex items-center gap-2 rounded-full py-1 pl-1 pr-3 text-sm font-semibold tracking-tight text-foreground transition-colors hover:bg-muted/70"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-950 shadow-sm dark:bg-white">
              <Image src="/pin-logo.png" alt="PIN" width={18} height={18} />
            </span>
            <span>PIN</span>
          </a>
          <button
            type="button"
            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
            onClick={toggleTheme}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            {isDark ? (
              <Sun aria-hidden className="h-4 w-4" />
            ) : (
              <Moon aria-hidden className="h-4 w-4" />
            )}
          </button>
        </div>
        <div className="flex items-center gap-1">
          {NAV_ITEMS.map((section) => (
            <a
              key={section.id}
              href={`#${section.id}`}
              className="rounded-full px-3 py-1.5 text-sm text-muted-foreground transition-all duration-300 hover:bg-muted hover:text-foreground"
            >
              {section.label}
            </a>
          ))}
        </div>
        <div className="relative z-20 flex flex-1 items-center justify-end gap-2">
          <Link
            href="/login"
            className="inline-flex h-9 items-center rounded-full px-3 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
          >
            Login
          </Link>
          <a
            href="#contact"
            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-foreground pl-4 pr-3 text-sm font-medium text-background transition-colors hover:bg-foreground/90"
          >
            Book a Demo
            <ArrowRight aria-hidden className="h-3.5 w-3.5" />
          </a>
        </div>
      </NavBody>

      <MobileNav className="border border-border/70 bg-surface-raised/90 px-3 py-2 shadow-sm backdrop-blur-xl dark:bg-surface-raised/85">
        <MobileNavHeader>
          <div className="flex items-center gap-1">
            <a
              href="#"
              onClick={handleLogoClick}
              className="flex items-center gap-2 rounded-full py-1 pl-1 pr-3 text-sm font-semibold tracking-tight text-foreground transition-colors hover:bg-muted/70"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-950 shadow-sm dark:bg-white">
                <Image src="/pin-logo.png" alt="PIN" width={18} height={18} />
              </span>
              <span>PIN</span>
            </a>
            <button
              type="button"
              aria-label={
                isDark ? "Switch to light mode" : "Switch to dark mode"
              }
              onClick={toggleTheme}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              {isDark ? (
                <Sun aria-hidden className="h-4 w-4" />
              ) : (
                <Moon aria-hidden className="h-4 w-4" />
              )}
            </button>
          </div>
          <MobileNavToggle
            isOpen={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((open) => !open)}
          />
        </MobileNavHeader>
        <MobileNavMenu
          isOpen={mobileMenuOpen}
          onClose={() => setMobileMenuOpen(false)}
          className="top-14 gap-1 rounded-2xl border border-border/70 bg-surface-raised/95 p-2 shadow-lg backdrop-blur-xl dark:bg-surface-raised/95"
        >
          {NAV_ITEMS.map((section) => (
            <a
              key={section.id}
              href={`#${section.id}`}
              onClick={() => setMobileMenuOpen(false)}
              className="flex w-full rounded-xl px-3 py-2.5 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              {section.label}
            </a>
          ))}
          <div className="mt-2 grid w-full grid-cols-[0.9fr_1.1fr] gap-2">
            <Link
              href="/login"
              onClick={() => setMobileMenuOpen(false)}
              className="inline-flex h-10 items-center justify-center rounded-full border border-border px-4 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
            >
              Login
            </Link>
            <a
              href="#contact"
              onClick={() => setMobileMenuOpen(false)}
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-foreground pl-4 pr-3 text-sm font-medium text-background transition-colors hover:bg-foreground/90"
            >
              Book a Demo
              <ArrowRight aria-hidden className="h-3.5 w-3.5" />
            </a>
          </div>
        </MobileNavMenu>
      </MobileNav>
    </Navbar>
  );
}

/* ───────────────────── Page ──────────────────────────── */

export default function LandingPage() {
  const { ref: statsInViewRef, inView: statsInView } = useInView({
    threshold: 0.2,
    triggerOnce: true,
  });

  return (
    <div className="min-h-screen bg-surface text-foreground overflow-x-hidden">
      <FloatingHeader />

      {/* ────── SECTION 1: Hero ────── */}
      <section className="pt-44 pb-28 px-6 relative overflow-hidden">
        {/* Atmospheric orbs */}
        <div className="absolute top-16 -left-48 w-md h-112 rounded-full bg-foreground/3 blur-3xl animate-float-orb pointer-events-none" />
        <div className="absolute -bottom-24 -right-48 w-lg h-128 rounded-full bg-foreground/2 blur-3xl animate-float-orb-reverse pointer-events-none" />
        {/* Dot grid */}
        <div
          className="absolute inset-0 opacity-[0.04] dark:opacity-[0.06] pointer-events-none"
          style={{
            backgroundImage:
              "radial-gradient(circle, currentColor 1px, transparent 1px)",
            backgroundSize: "28px 28px",
          }}
        />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(0,0,0,0.04)_0%,transparent_60%)] dark:bg-[radial-gradient(ellipse_at_top,rgba(255,255,255,0.04)_0%,transparent_60%)]" />

        {/* Decorative scattered pins */}
        {heroPins.map((pin, i) => (
          <DecorativePin key={i} {...pin} />
        ))}

        <div className="max-w-4xl mx-auto text-center relative">
          <Reveal>
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight leading-[1.1]">
              The Operating System
              <br />
              <span className="bg-linear-to-r from-gray-900 via-gray-500 to-gray-900 dark:from-white dark:via-gray-400 dark:to-white bg-clip-text text-transparent">
                for Large-Scale Venues.
              </span>
            </h1>
          </Reveal>
          <Reveal delay={0.15}>
            <p className="mt-8 text-lg sm:text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
              PIN is a map-based operating system built for large-scale venues.
              Every task, asset, incident, and conversation tied to a live map
              of your property. One system for every department, every shift,
              every day.
            </p>
          </Reveal>
          <Reveal delay={0.3}>
            <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
              <a
                href="#contact"
                className="group inline-flex items-center gap-2 bg-foreground text-background font-medium px-8 py-3.5 rounded-xl hover:bg-foreground/90 hover:shadow-lg transition-all text-base"
              >
                Book a Demo
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
              </a>
              <a
                href="#how-it-works"
                className="inline-flex items-center gap-2 text-muted-foreground font-medium px-8 py-3.5 rounded-xl border border-border hover:bg-muted hover:text-foreground transition-all text-base"
              >
                See How It Works
              </a>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ────── SECTION 2: The Problem ────── */}
      <section className="py-28 px-6 bg-page">
        <div className="max-w-4xl mx-auto text-center">
          <Reveal>
            <SectionLabel>The Problem</SectionLabel>
          </Reveal>
          <Reveal delay={0.1}>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight leading-tight">
              Large venues are complex by nature. The tools running them
              aren&apos;t built for it.
            </h2>
          </Reveal>
          <Reveal delay={0.2}>
            <div className="mt-8 max-w-3xl mx-auto space-y-5 text-muted-foreground text-lg leading-relaxed">
              <p>
                Large footprints. Multiple departments. Teams spread across
                shifts. Thousands of operational activities every day — managed
                through a patchwork of radios, group texts, emails, and
                spreadsheets.
              </p>
              <p>
                No shared view of what&apos;s happening. No location context. No
                accountability trail. Leadership is always one status meeting
                behind.
              </p>
              <p>
                Work gets lost. Issues go unresolved. And the bigger the venue,
                the worse it gets.
              </p>
            </div>
          </Reveal>
          <div className="mt-16 grid sm:grid-cols-3 gap-5">
            {problemCards.map((card, i) => (
              <Reveal key={card.title} delay={0.1 * i + 0.3}>
                <div className="h-full p-6 rounded-2xl border border-border bg-surface/60 backdrop-blur-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-300">
                  <h3 className="text-foreground font-semibold text-lg mb-2">
                    {card.title}
                  </h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">
                    {card.description}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ────── SECTION 3: How PIN Works ────── */}
      <section id="how-it-works" className="scroll-mt-32 py-28 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-20">
            <Reveal>
              <SectionLabel>How It Works</SectionLabel>
            </Reveal>
            <Reveal delay={0.1}>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
                Everything tied to one live map of your property.
              </h2>
            </Reveal>
            <Reveal delay={0.2}>
              <p className="mt-6 text-lg text-muted-foreground max-w-3xl mx-auto leading-relaxed">
                PIN starts with a custom-built map of your venue. Every task,
                asset, incident, and conversation is anchored to a precise
                location on that map — giving every department, manager, and
                executive a shared operational view of the entire property, in
                real time.
              </p>
            </Reveal>
          </div>

          {/* Timeline with connecting line */}
          <div className="relative max-w-3xl mx-auto">
            <div className="absolute left-7 top-10 bottom-10 w-px bg-border hidden sm:block" />
            <div className="space-y-14">
              {beats.map((beat, i) => (
                <Reveal key={beat.label} delay={0.15 * i}>
                  <div className="flex items-start gap-6 sm:gap-8">
                    <div className="relative shrink-0 w-14 h-14 rounded-2xl bg-blue-50 dark:bg-blue-500/10 border border-blue-200 dark:border-blue-500/20 flex items-center justify-center z-10">
                      <span className="text-blue-600 dark:text-blue-400 font-bold text-lg">
                        {i + 1}
                      </span>
                    </div>
                    <div className="pt-1">
                      <p className="text-muted-foreground text-xs font-semibold tracking-[0.2em] uppercase mb-2">
                        {beat.label}
                      </p>
                      <h3 className="text-xl sm:text-2xl font-semibold text-foreground mb-3">
                        {beat.title}
                      </h3>
                      <p className="text-muted-foreground text-base leading-relaxed">
                        {beat.description}
                      </p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ────── SECTION 3.5: In Practice — Mobile Showcase ────── */}
      <section className="py-28 px-6 bg-page relative overflow-hidden">
        {/* Subtle atmospheric glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-160 h-160 rounded-full bg-blue-500/4 dark:bg-blue-400/5 blur-3xl pointer-events-none" />

        <div className="max-w-5xl mx-auto relative">
          <div className="text-center mb-16">
            <Reveal>
              <SectionLabel>In Practice</SectionLabel>
            </Reveal>
            <Reveal delay={0.1}>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
                Every Pin. Every conversation. One place.
              </h2>
            </Reveal>
            <Reveal delay={0.2}>
              <p className="mt-6 text-lg text-muted-foreground max-w-3xl mx-auto leading-relaxed">
                From the moment a Pin is created to the moment it&apos;s cleared
                — every detail, every update, and every message stays anchored
                to the work and the location.
              </p>
            </Reveal>
          </div>

          <Reveal delay={0.3}>
            <div className="flex items-center justify-center gap-4 sm:gap-10 lg:gap-16">
              <IPhoneFrame
                src="/pin-details.png"
                alt="PIN mobile app — pin detail view"
                className="-rotate-3 sm:-translate-x-4"
              />
              <IPhoneFrame
                src="/pin-details-chat.png"
                alt="PIN mobile app — pin chat thread"
                className="rotate-3 sm:translate-x-4 sm:translate-y-8"
              />
            </div>
          </Reveal>
        </div>
      </section>

      {/* ────── SECTION 4: Built For Every Level ────── */}
      <section className="py-28 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <Reveal>
              <SectionLabel>Built For Every Level</SectionLabel>
            </Reveal>
            <Reveal delay={0.1}>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
                One platform. Every role.
              </h2>
            </Reveal>
            <Reveal delay={0.2}>
              <p className="mt-6 text-lg text-muted-foreground max-w-3xl mx-auto leading-relaxed">
                PIN is designed to be used daily by every department across the
                venue — from frontline staff in the field to executives in the
                boardroom. Each level gets exactly what they need.
              </p>
            </Reveal>
          </div>
          <div className="grid lg:grid-cols-3 gap-5">
            {roleCards.map((card, i) => (
              <Reveal key={card.title} delay={0.12 * i}>
                <div className="h-full group p-8 rounded-2xl border border-border bg-surface/60 backdrop-blur-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300">
                  <h3 className="text-xl font-bold text-foreground mb-1">
                    {card.title}
                  </h3>
                  <p className="text-muted-foreground italic text-sm mb-4">
                    {card.tagline}
                  </p>
                  <p className="text-muted-foreground text-sm leading-relaxed">
                    {card.description}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ────── SECTION 4.5: Command Center — Desktop Showcase ────── */}
      <section className="py-28 px-6 bg-page relative overflow-hidden">
        {/* Subtle atmospheric glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-200 h-160 rounded-full bg-blue-500/4 dark:bg-blue-400/5 blur-3xl pointer-events-none" />

        <div className="max-w-6xl mx-auto relative">
          <div className="text-center mb-16">
            <Reveal>
              <SectionLabel>Command Center</SectionLabel>
            </Reveal>
            <Reveal delay={0.1}>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
                The whole property, at a glance.
              </h2>
            </Reveal>
            <Reveal delay={0.2}>
              <p className="mt-6 text-lg text-muted-foreground max-w-3xl mx-auto leading-relaxed">
                A real-time operational view of every Pin, every department, and
                every space across the venue. Built for managers and executives
                who need answers, not status meetings.
              </p>
            </Reveal>
          </div>

          <Reveal delay={0.3}>
            <CommandCenterShowcase />
          </Reveal>
        </div>
      </section>

      {/* ────── SECTION 5: Platform Modules ────── */}
      <section id="platform" className="scroll-mt-32 py-28 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <Reveal>
              <SectionLabel>The Platform</SectionLabel>
            </Reveal>
            <Reveal delay={0.1}>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
                Every operational workflow. One system.
              </h2>
            </Reveal>
            <Reveal delay={0.2}>
              <p className="mt-6 text-lg text-muted-foreground max-w-3xl mx-auto leading-relaxed">
                PIN consolidates the tools and processes large venues rely on to
                run — replacing fragmented systems with a single connected
                platform built around your map.
              </p>
            </Reveal>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {modules.map((mod, i) => (
              <Reveal key={mod.title} delay={0.06 * i}>
                <div className="h-full group p-6 rounded-2xl border border-border bg-muted/50 hover:bg-surface hover:shadow-md hover:-translate-y-0.5 transition-all duration-300">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-500/10 group-hover:bg-blue-600 flex items-center justify-center transition-all duration-300 mb-4">
                    <mod.icon className="w-5 h-5 text-blue-600 dark:text-blue-400 group-hover:text-white transition-colors duration-300" />
                  </div>
                  <h3 className="text-foreground font-semibold mb-2">
                    {mod.title}
                  </h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">
                    {mod.description}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ────── SECTION 6: By The Numbers ────── */}
      <section
        id="proof"
        className="scroll-mt-32 py-28 px-6 bg-page relative overflow-hidden"
      >
        {/* Subtle radial glow behind stats */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0.02)_0%,transparent_70%)] dark:bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.02)_0%,transparent_70%)] pointer-events-none" />
        <div className="max-w-5xl mx-auto text-center relative">
          <Reveal>
            <SectionLabel>Proven At Scale</SectionLabel>
          </Reveal>
          <Reveal delay={0.1}>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
              Trusted by one of the most complex venues in the world.
            </h2>
          </Reveal>
          <Reveal delay={0.2}>
            <p className="mt-6 text-lg text-muted-foreground max-w-3xl mx-auto leading-relaxed">
              American Dream — a 3.5 million square foot entertainment and
              retail complex — runs its entire operation on PIN. Every
              department. Every shift. Every day.
            </p>
          </Reveal>

          <div
            ref={statsInViewRef}
            className="mt-20 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-x-8 gap-y-12"
          >
            {stats.map((stat, i) => (
              <AnimatedStat
                key={stat.label}
                value={stat.value}
                suffix={stat.suffix}
                decimals={stat.decimals}
                label={stat.label}
                inView={statsInView}
                delay={0.1 * i + 0.3}
              />
            ))}
          </div>

          {/* Before / After comparison */}
          <div className="mt-24 grid md:grid-cols-2 gap-5 text-left">
            <Reveal>
              <div className="h-full p-8 rounded-2xl border border-border bg-surface/60 backdrop-blur-sm">
                <p className="text-destructive text-xs font-semibold tracking-[0.2em] uppercase mb-6">
                  Before PIN
                </p>
                <ul className="space-y-4">
                  {beforePin.map((item) => (
                    <li key={item} className="flex items-start gap-3">
                      <span className="shrink-0 mt-0.5 inline-flex items-center justify-center w-5 h-5 rounded-full bg-destructive/10">
                        <X className="w-3 h-3 text-destructive" />
                      </span>
                      <span className="text-foreground text-sm leading-relaxed">
                        {item}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
            <Reveal delay={0.1}>
              <div className="h-full p-8 rounded-2xl border border-border bg-surface/60 backdrop-blur-sm">
                <p className="text-blue-600 dark:text-blue-400 text-xs font-semibold tracking-[0.2em] uppercase mb-6">
                  After PIN
                </p>
                <ul className="space-y-4">
                  {afterPin.map((item) => (
                    <li key={item} className="flex items-start gap-3">
                      <span className="shrink-0 mt-0.5 inline-flex items-center justify-center w-5 h-5 rounded-full bg-blue-600/10 dark:bg-blue-400/10">
                        <Check className="w-3 h-3 text-blue-600 dark:text-blue-400" />
                      </span>
                      <span className="text-foreground text-sm leading-relaxed">
                        {item}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          </div>

          {/* Testimonials */}
          <div className="mt-5 grid md:grid-cols-3 gap-5 text-left">
            {testimonials.map((t, i) => (
              <Reveal key={t.author} delay={0.1 * i}>
                <div className="h-full p-8 rounded-2xl border border-border bg-surface/60 backdrop-blur-sm flex flex-col">
                  <p className="text-foreground text-base leading-relaxed italic mb-6 flex-1">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                  <div className="pt-4 border-t border-border">
                    <p className="text-foreground font-semibold text-sm">
                      {t.author}
                    </p>
                    <p className="text-muted-foreground text-xs mt-0.5">
                      {t.role}
                    </p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ────── SECTION 7: Who It's For ────── */}
      <section className="py-28 px-6">
        <div className="max-w-5xl mx-auto text-center">
          <Reveal>
            <SectionLabel>Who It&apos;s For</SectionLabel>
          </Reveal>
          <Reveal delay={0.1}>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
              Built for any venue where complexity is the challenge.
            </h2>
          </Reveal>
          <Reveal delay={0.2}>
            <p className="mt-6 text-lg text-muted-foreground max-w-3xl mx-auto leading-relaxed">
              If your property spans significant square footage, runs multiple
              departments, and relies on large teams to keep operations moving —
              PIN was built for you. The venue type doesn&apos;t matter. The
              operational complexity does.
            </p>
          </Reveal>
          <div className="mt-16 grid grid-cols-2 sm:grid-cols-4 gap-4">
            {venueTypes.map((venue, i) => (
              <Reveal key={venue} delay={0.06 * i + 0.3}>
                <div className="p-5 rounded-2xl border border-border bg-muted/50 hover:bg-surface hover:shadow-sm hover:-translate-y-0.5 transition-all duration-300">
                  <p className="text-foreground font-medium text-sm">{venue}</p>
                </div>
              </Reveal>
            ))}
          </div>
          <Reveal delay={0.6}>
            <p className="mt-12 text-muted-foreground text-lg max-w-3xl mx-auto leading-relaxed">
              If your team is coordinating work across a large property every
              day, PIN replaces the chaos with one connected system.
            </p>
          </Reveal>
        </div>
      </section>

      {/* ────── SECTION 8: Get In Touch ────── */}
      <section id="contact" className="scroll-mt-32 py-28 px-6 bg-page">
        <div className="max-w-4xl mx-auto">
          <Reveal>
            <div className="rounded-3xl border border-border bg-surface/60 backdrop-blur-sm p-12 sm:p-16 shadow-sm">
              <div className="max-w-xl mx-auto">
                <div className="text-center mb-10">
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-muted mb-4">
                    <Mail className="w-6 h-6 text-foreground" />
                  </div>
                  <SectionLabel>Get In Touch</SectionLabel>
                  <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
                    See PIN at your venue.
                  </h2>
                </div>
                <ContactForm />
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ────── Footer ────── */}
      <footer className="border-t border-border py-8 px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-gray-900 rounded-md flex items-center justify-center">
              <Image src="/pin-logo.png" alt="PIN" width={16} height={16} />
            </div>
            <span className="text-sm font-medium">PIN</span>
          </div>
          <p className="text-sm text-muted-foreground/70">
            &copy; {new Date().getFullYear()} PIN. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
