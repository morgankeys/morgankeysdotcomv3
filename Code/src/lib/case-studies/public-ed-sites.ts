import type { CaseStudyMeta } from "./types";
import card from "../../assets/case-studies/public-ed-sites/card.png";
import hero from "../../assets/case-studies/public-ed-sites/hero.png";

export const publicEdSites = {
  id: "public-ed-sites",
  tone: "sun",
  title: "Public Ed Sites",
  subtitle: "Boardable | Summer 2025",
  preview:
    "Working quickly to meet a market opportunity, I crafted both a public-facing, customizable page and the admin experience behind it.",
  standfirst:
    "As Boardable’s sole designer, I had two weeks to design a product the company needed to launch within a month, to win customers from a competitor’s discontinued product.",
  role: "Job role: Sr Product Designer—sole designer owning design for all products and experiences.",
  highlights: [
    {
      value: "4 days",
      detail:
        "To complete the initial design build-out, giving the team a real shot at the launch deadline.",
    },
    {
      value: "End-to-end",
      detail:
        "Designed a public-facing experience along with a refined admin panel, delivering a complete product offering.",
    },
    {
      value: "Theming",
      detail:
        "Added a customization system based on imagery and our extended color palette. Allowed for unique sites, while keeping engineering scope tight.",
    },
  ],
  card: {
    image: card,
    alt: "Public education sites",
  },
  hero: {
    image: hero,
    alt: "Mock-up of a school district website built on Boardable’s public education sites",
    crop: { width: 102.05, height: 302.73, left: -0.39, top: 0 },
  },
} satisfies CaseStudyMeta;
