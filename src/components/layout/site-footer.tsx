import Link from "next/link";

import { LogoMark } from "@/components/layout/logo";

const exploreLinks = [
  { label: "Harvest Batches", href: "/batches" },
  { label: "About KrishiHaat", href: "/about" },
  { label: "AI Assistant", href: "/dashboard/user/ai-assistant" },
  { label: "Sign in", href: "/login" },
];

const cropLinks = [
  { label: "Himsagar & Amrapali Mango", href: "/batches?category=Fruit" },
  { label: "Dinajpur Lychee", href: "/batches?category=Fruit" },
  { label: "Chinigura Aromatic Rice", href: "/batches?category=Rice+%26+Grain" },
  { label: "Sundarbans Raw Honey", href: "/batches?category=Honey+%26+Dairy" },
  { label: "Padma River Hilsa", href: "/batches?category=Fish" },
];

export function SiteFooter() {
  return (
    <footer className="bg-primary-deep text-on-primary-deep">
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
