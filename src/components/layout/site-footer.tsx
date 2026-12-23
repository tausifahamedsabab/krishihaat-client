import Link from "next/link";

import { LogoMark } from "@/components/layout/logo";

const exploreLinks = [
  { label: "Harvest Batches", href: "/batches" },
  { label: "About KrishiHaat", href: "/about" },
  { label: "AI Assistant", href: "/dashboard/user/ai-assistant" },
  { label: "Sign in", href: "/login" },
];

const cropLinks = [
  { label: "Organic Potato", href: "/batches?crop=Organic%20Potato" },
  { label: "Cauliflower", href: "/batches?crop=Cauliflower" },
  { label: "Cabbage", href: "/batches?crop=Cabbage" },
  { label: "Carrot", href: "/batches?crop=Carrot" },
  { label: "Radish", href: "/batches?crop=Radish" },
  { label: "Chinigura Aromatic Rice", href: "/batches?crop=Chinigura%20Aromatic%20Rice" },
  { label: "Bogura Dried Chili", href: "/batches?crop=Bogura%20Dried%20Chili" },
  { label: "Madhupur Pineapple", href: "/batches?crop=Madhupur%20Pineapple" },
  { label: "Sagor Kola Banana", href: "/batches?crop=Sagor%20Kola%20Banana" },
];

export function SiteFooter() {
  return (
    <footer className="select-none bg-primary-deep text-on-primary-deep">
      <div className="container grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-accent text-on-accent">
              <LogoMark />
            </span>
            <span className="font-headline text-headline-md font-semibold tracking-tight">
              KrishiHaat
            </span>
          </div>
          <p className="mt-4 max-w-sm text-body-md text-on-primary-deep/80">
            Farm-to-home harvest pre-orders, connecting verified Bangladeshi
            farmer groups directly with city households.
          </p>
          <ul className="mt-5 space-y-1 text-body-md text-on-primary-deep/80">
            <li>Email: hello@krishihaat.demo</li>
            <li>Phone: +880 1700-000000</li>
            <li>Address: KrishiHaat HQ, Dhaka, Bangladesh</li>
          </ul>
          <div className="mt-5 flex items-center gap-3">
            <a href="https://x.com" aria-label="KrishiHaat on X" className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-on-primary-deep transition-colors hover:bg-accent hover:text-on-accent">
              <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4" fill="currentColor">
                <path d="M18.9 2H22l-6.8 7.8L23.2 22h-6.3l-4.9-6.4L6.4 22H3.2l7.3-8.3L1.6 2h6.4l4.4 5.9L18.9 2Zm-1.1 18.1h1.7L7.1 3.8H5.3l12.5 16.3Z" />
              </svg>
            </a>
            <a href="https://facebook.com" aria-label="KrishiHaat on Facebook" className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-on-primary-deep transition-colors hover:bg-accent hover:text-on-accent">
              <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4" fill="currentColor">
                <path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.5 1.6-1.5H17V4.9c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1V11H8v3h2.6v8h2.9Z" />
              </svg>
            </a>
            <a href="https://instagram.com" aria-label="KrishiHaat on Instagram" className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-on-primary-deep transition-colors hover:bg-accent hover:text-on-accent">
              <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="2.5" y="2.5" width="19" height="19" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.3" cy="6.7" r="1.1" fill="currentColor" stroke="none" />
              </svg>
            </a>
            <a href="https://youtube.com" aria-label="KrishiHaat on YouTube" className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-on-primary-deep transition-colors hover:bg-accent hover:text-on-accent">
              <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4" fill="currentColor">
                <path d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12 31 31 0 0 0 1 16.8a3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 23.5 12 31 31 0 0 0 23 7.2ZM9.8 15.3V8.7l5.7 3.3-5.7 3.3Z" />
              </svg>
            </a>
          </div>
        </div>

        <nav aria-label="Explore">
          <h3 className="text-label-lg font-semibold">Explore</h3>
          <ul className="mt-4 space-y-2.5">
            {exploreLinks.map((link) => (
              <li key={link.label}>
                <Link href={link.href} className="text-body-md text-on-primary-deep/80 hover:text-accent">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Popular crops">
          <h3 className="text-label-lg font-semibold">Seasonal Crops</h3>
          <ul className="mt-4 space-y-2.5">
            {cropLinks.map((link) => (
              <li key={link.label}>
                <Link href={link.href} className="text-body-md text-on-primary-deep/80 hover:text-accent">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h3 className="text-label-lg font-semibold">Get Started</h3>
          <ul className="mt-4 space-y-2.5">
            <li>
              <Link href="/register" className="text-body-md text-on-primary-deep/80 hover:text-accent">
                Create an account
              </Link>
            </li>
            <li>
              <Link href="/register" className="text-body-md text-on-primary-deep/80 hover:text-accent">
                Register as an operator
              </Link>
            </li>
            <li>
              <Link href="/batches" className="text-body-md text-on-primary-deep/80 hover:text-accent">
                Browse open harvests
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container flex flex-col items-center justify-between gap-2 py-5 text-label-md text-on-primary-deep/70 sm:flex-row">
          <span>© {new Date().getFullYear()} KrishiHaat. All rights reserved.</span>
          <span>Fair prices for farmers. Fresh harvests for homes.</span>
        </div>
      </div>
    </footer>
  );
}
