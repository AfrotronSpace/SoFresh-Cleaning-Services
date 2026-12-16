/**
 * Ad landing pages — /restoration-deep-clean and /after-builders-clean.
 *
 * These are where paid ads send people, so they differ from both the home
 * page and the /services/[slug] pages: one service, one goal (a quote), the
 * booking wizard on the same page, and noindex so they never compete with the
 * service pages in organic search.
 *
 * The copy follows the two sample pages the client supplied on 16 Dec 2026
 * (BUSINESS-RULES.md, "Ad landing pages"). Three things in those samples are
 * deliberately NOT copied as drawn:
 *   - the "From £350+" medallion: the price comes from the Service row, so it
 *     appears only if Mabel sets one in Admin → Services (rule 6);
 *   - the testimonials: only APPROVED reviews from the database are shown;
 *   - the "+44 7XXX" phone: it is SiteSetting.phone.
 * Where a sample line would promise more than the service's own scope, the
 * line is qualified and commented below.
 *
 * Text wrapped in [[double brackets]] is rendered as a gold highlight.
 */
import type { LucideIcon } from "lucide-react";
import {
  BadgeCheck,
  Brush,
  Building2,
  CalendarClock,
  HardHat,
  House,
  HousePlus,
  KeyRound,
  ShieldCheck,
  Sparkles,
  Wrench,
} from "lucide-react";

export type LandingTile = {
  label: string;
  sub?: string;
  image: string;
  alt: string;
  /** Shown with an "Add-on" tag: not part of the standard scope, priced on request. */
  addOn?: boolean;
};

export type LandingFeature = { icon: LucideIcon; label: string; sub?: string };

export type LandingPage = {
  /** The Service.slug this page sells. Price, scope, extras and the WhatsApp prompt come from that row. */
  serviceSlug: string;
  path: string;
  seoTitle: string;
  seoDescription: string;
  /** Used if the Service row cannot be read (database down) — the ad page must still work. */
  fallbackWhatsappPrompt: string;

  hero: {
    ribbon: string;
    /** One entry per line of the H1. */
    title: string[];
    tagline: string;
    intro: string;
    bullets: string[];
    /** Small line under the price medallion, shown only when the service has a price. */
    priceNote?: string;
    /** Angled banner across the photograph. */
    banner?: string;
    image:
      | { kind: "single"; src: string; alt: string }
      | { kind: "split"; before: string; beforeAlt: string; after: string; afterAlt: string };
  };

  callout: { icon: LucideIcon; title: string; body: string };

  details: { heading: string; tiles: LandingTile[] };

  forYou: string[];
  notForYou: string;
  /** "aside" sits under the checklist (after-builders sample); "band" runs full width (restoration sample). */
  notForYouPlacement: "aside" | "band";

  band: { title?: string; items: LandingFeature[] };
};

const restoration: LandingPage = {
  serviceSlug: "restoration-deep-clean",
  path: "/restoration-deep-clean",
  seoTitle: "Restoration Deep Clean — beyond a deep clean",
  seoDescription:
    "An intensive, detail-led deep clean that restores and refreshes your property. Fixed quotes from photos across Colchester, Ipswich, Essex and Suffolk.",
  fallbackWhatsappPrompt: "Hi, I'd like a quote for a So Fresh Restoration Deep Clean.",

  hero: {
    ribbon: "Restoration",
    title: ["Deep Clean"],
    tagline: "Beyond a deep clean.",
    intro:
      "An intensive, meticulous clean designed to restore, detail and refresh your property to an exceptional standard.",
    bullets: [
      "Intensive, detail-led cleaning",
      "The hard-to-reach areas, properly cleaned",
      "A hardworking, trustworthy team",
      "Professional, reliable and fully insured",
    ],
    banner: "The premium cleaning service for people who expect more.",
    image: {
      kind: "single",
      src: "/images/hero-kitchen.jpg",
      alt: "A bright kitchen with a white marble island, dark wood cabinets and a pendant light",
    },
  },

  callout: {
    icon: Brush,
    title: "This is not a standard cleaning service.",
    body: "Our Restoration Deep Clean is an intensive, top-to-bottom, detail-focused service for homes and properties that need significantly [[more than a regular deep clean.]]",
  },

  details: {
    heading: "The details we don’t miss",
    tiles: [
      { label: "Window tracks", sub: "& seals", image: "/images/landing/rdc-window.jpg", alt: "A white window and its sill" },
      { label: "Taps, fittings", sub: "& limescale", image: "/images/landing/rdc-taps.jpg", alt: "A polished chrome tap against marble" },
      // The sample lists the oven as standard. In the live scope "inside the
      // oven" is an extra (seed: excludes + extras), so it is tagged as one.
      { label: "Oven deep clean", sub: "inside & out", image: "/images/landing/rdc-oven.jpg", alt: "Built-in ovens in a modern kitchen", addOn: true },
      { label: "Doors, frames", sub: "& handles", image: "/images/landing/rdc-doors.jpg", alt: "A door handle on a wooden door" },
      { label: "Grout, tiles", sub: "& built-up residue", image: "/images/landing/rdc-grout.jpg", alt: "A white-tiled shower with chrome fittings" },
      { label: "Skirting boards", sub: "& corners", image: "/images/landing/rdc-skirting.jpg", alt: "White panelling and skirting above a wooden floor" },
    ],
  },

  forYou: [
    "You expect an exceptionally high standard of cleanliness.",
    "You want more than a standard deep clean — you want [[a restorative clean.]]",
    "You notice the details and expect the areas others overlook to be properly cleaned.",
    "You value quality workmanship over the cheapest quote.",
    "You want a hardworking, trustworthy team you can confidently hand the job over to.",
    "You want the property properly restored, detailed and refreshed — not simply cleaned.",
    "You want it done properly the first time.",
  ],
  notForYou:
    "You’re simply looking for the cheapest cleaner or a conventional clean. Our Restoration Deep Clean is an intensive, detail-led service designed for properties that need [[significantly more than a standard deep clean.]]",
  notForYouPlacement: "band",

  band: {
    title: "Ideal for:",
    items: [
      { icon: KeyRound, label: "End of tenancy", sub: "(EOT) cleans" },
      { icon: Wrench, label: "Pre- or post-occupancy", sub: "cleans" },
      { icon: HousePlus, label: "Homes that need", sub: "a proper reset" },
      { icon: Building2, label: "Landlords &", sub: "property managers" },
    ],
  },
};

const afterBuilders: LandingPage = {
  serviceSlug: "after-builders-cleaning",
  path: "/after-builders-clean",
  seoTitle: "After-Builders Construction & Renovation Clean",
  seoDescription:
    "A specialist post-construction clean that removes building dust and residue and leaves your property move-in ready. Essex and Suffolk.",
  fallbackWhatsappPrompt: "Hi, I'd like a quote for an After-Builders Clean.",

  hero: {
    ribbon: "After-builders",
    title: ["Construction", "& Renovation Clean"],
    tagline: "From dusty to move-in ready.",
    intro:
      "A specialist, post-construction clean that removes building dust, debris, residue and finishing marks — leaving your property spotless, safe and ready to use.",
    bullets: [
      "Removes fine building dust (everywhere)",
      // The scope says residue is removed "where it lifts safely", so the
      // sample's unqualified "Clears…" is softened to match.
      "Clears paint, plaster and adhesive residue, safely",
      "Deep cleans all surfaces, fittings and fixtures",
      "Restores a clean, fresh and presentable space",
    ],
    priceNote: "Depending on size & condition",
    image: {
      kind: "split",
      before: "/images/landing/abc-hero-before.jpg",
      beforeAlt: "A kitchen mid-renovation, with bare plaster, a stepladder and dust on the floor",
      after: "/images/landing/abc-hero-after.jpg",
      afterAlt: "A finished kitchen with white cabinets, steel appliances and a wooden floor",
    },
  },

  callout: {
    icon: HardHat,
    title: "A specialist clean after building or renovation.",
    body: "More than a general clean — this is an intensive, detail-focused service designed for [[newly built or renovated properties.]]",
  },

  details: {
    heading: "What we clean",
    tiles: [
      { label: "Windows, frames", sub: "& tracks", image: "/images/landing/abc-windows.jpg", alt: "A white window with blinds and a clean sill" },
      { label: "Skirting boards", sub: "& edges", image: "/images/landing/abc-skirting.jpg", alt: "An empty room with white walls, skirting and a wooden floor" },
      { label: "Floors", sub: "dust & debris", image: "/images/landing/abc-floors.jpg", alt: "A vacuum cleaner on the floor of a newly renovated room" },
      { label: "Paint, plaster", sub: "& residue marks", image: "/images/landing/abc-paint.jpg", alt: "A freshly plastered wall with paint marks" },
      { label: "Kitchen units", sub: "& appliances (external)", image: "/images/landing/abc-kitchen.jpg", alt: "White kitchen units and a built-in oven" },
      { label: "Taps, fittings", sub: "& fixtures", image: "/images/landing/abc-taps.jpg", alt: "A chrome kitchen tap running into a steel sink" },
      { label: "Tiles & grout", sub: "deep clean", image: "/images/landing/abc-tiles.jpg", alt: "A white-tiled bathroom with a glass shower screen" },
      { label: "Doors, handles", sub: "& switches", image: "/images/landing/abc-switches.jpg", alt: "A white light switch on a white wall" },
    ],
  },

  forYou: [
    "You’ve just completed a building, renovation or refurbishment project.",
    "You want a thorough, professional clean that clears all construction dust and residue.",
    "You need the property properly prepared for moving in, renting out or handing over.",
    "You value a high-standard, detail-focused clean from a trusted and insured team.",
  ],
  notForYou: "You’re looking for a routine or general clean (e.g. weekly or standard home cleaning).",
  notForYouPlacement: "aside",

  band: {
    items: [
      { icon: Sparkles, label: "Specialist", sub: "after-builders cleaning" },
      { icon: BadgeCheck, label: "Trained &", sub: "experienced team" },
      { icon: ShieldCheck, label: "Fully", sub: "insured" },
      // Short notice is possible with a call-out fee (BUSINESS-RULES, S11/F3).
      { icon: CalendarClock, label: "Flexible scheduling", sub: "including urgent cleans" },
      { icon: House, label: "Ready-to-use", sub: "results" },
    ],
  },
};

export const LANDING_PAGES = { restoration, afterBuilders } as const;

/** Splits "a [[highlighted]] b" into parts for rendering. */
export function highlightParts(text: string): { text: string; mark: boolean }[] {
  return text
    .split(/(\[\[.*?\]\])/)
    .filter(Boolean)
    .map((part) =>
      part.startsWith("[[") ? { text: part.slice(2, -2), mark: true } : { text: part, mark: false },
    );
}
