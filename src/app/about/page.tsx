import Image from "next/image";
import { BadgeCheck, Banknote, Handshake, Leaf } from "lucide-react";

import { SectionHeading } from "@/components/features/section-heading";
import { SellYourHarvestButton } from "@/components/layout/sell-your-harvest-button";
import { Button } from "@/components/ui/button";

const values = [
  {
    icon: BadgeCheck,
    title: "Verified farmer groups",
    description:
      "Every operator on KrishiHaat is checked by our team before they can publish a harvest batch.",
  },
  {
    icon: Banknote,
    title: "Fair, transparent pricing",
    description:
      "Per-kilogram farm-gate prices are set openly by farmer groups — no hidden middleman margins.",
  },
  {
    icon: Leaf,
    title: "Less waste, fresher food",
    description:
      "Pre-orders mean harvests are picked against confirmed demand and delivered within days.",
  },
  {
    icon: Handshake,
    title: "Built for Bangladesh",
    description:
      "From Chapainawabganj mangoes to Sundarbans honey, we celebrate the country's seasonal harvests.",
  },
];

export default function AboutPage() {
  return (
    <>
      <section className="bg-paper-grain">
        <div className="container grid items-center gap-12 py-14 lg:grid-cols-2 lg:py-20">
          <div>
            <p className="text-label-lg font-semibold uppercase tracking-wide text-accent">
              About KrishiHaat
            </p>
            <h1 className="mt-3 font-display text-display-lg-mobile font-semibold leading-tight text-on-surface sm:text-display-lg">
              From the farmer’s field, <span className="text-primary">to your family’s table</span>
            </h1>
            <p className="mt-5 max-w-xl text-body-lg text-on-surface-muted">
              KrishiHaat is a farm-to-home harvest pre-order marketplace. City
              households reserve seasonal produce by the kilogram directly from
              verified farmer groups across Bangladesh, and farmers receive
              confirmed demand — and fair, predictable income — before harvest day.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button href="/batches" size="lg">
                Browse Harvests
              </Button>
              <SellYourHarvestButton variant="accent" size="lg" />
            </div>
          </div>
          <div className="leaf-mask overflow-hidden shadow-card-hover">
            <Image
              src="/images/design/rice-paddy-sunrise.webp"
              alt="Sunrise over green rice paddies with farmers carrying harvested crops"
              width={896}
              height={1200}
              className="aspect-[4/3] w-full object-cover lg:aspect-[3/4]"
            />
          </div>
        </div>
      </section>

      <section className="container py-section">
        <SectionHeading
          align="center"
          eyebrow="What we stand for"
          title="Why KrishiHaat Exists"
          description="Seasonal eating, fair farming, and full transparency — from harvest date to doorstep delivery."
        />
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {values.map((value) => {
            const Icon = value.icon;
            return (
              <div
                key={value.title}
                className="rounded-md border border-border bg-surface p-6 shadow-card"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-sage text-primary">
                  <Icon className="h-6 w-6" aria-hidden="true" />
                </span>
                <h2 className="mt-4 font-title text-title-lg font-semibold text-on-surface">
                  {value.title}
                </h2>
                <p className="mt-2 text-body-md text-on-surface-muted">{value.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="container pb-section">
        <div className="grid items-center gap-10 rounded-lg bg-primary-deep px-6 py-12 text-on-primary-deep sm:px-12 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <h2 className="font-display text-headline-lg font-semibold">
              Seasonal today. Gone tomorrow.
            </h2>
            <p className="mt-3 max-w-xl text-body-lg text-on-primary-deep/85">
              The best of Bangladesh’s harvests exist for only a few weeks a
              year. Pre-ordering locks in your share at the farm-gate price —
              before the season sells out.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 lg:justify-end">
            <Button href="/batches" variant="accent" size="lg">
              Explore Open Batches
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
