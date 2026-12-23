import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Banknote,
  CalendarDays,
  Leaf,
  PackageCheck,
  ShieldCheck,
  Sprout,
} from "lucide-react";

import { SellYourHarvestButton } from "@/components/layout/sell-your-harvest-button";
import { BatchCard } from "@/components/features/batches/batch-card";
import { BatchGrid } from "@/components/features/batches/batch-grid";
import { FadeIn, HoverLift } from "@/components/features/motion";
import { SectionHeading } from "@/components/features/section-heading";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import {
  ApiClientError,
  getCrops,
  getFeaturedBatches,
  toBatchCardData,
} from "@/lib/api/batches";

export const dynamic = "force-dynamic";

const steps = [
  {
    number: "1",
    icon: Sprout,
    title: "Choose a Harvest",
    description:
      "Browse upcoming batches by crop, district, and verified farmer group.",
  },
  {
    number: "2",
    icon: CalendarDays,
    title: "Pre-order in kg",
    description:
      "Lock in your exact kilogram share at transparent farm-gate rates.",
  },
  {
    number: "3",
    icon: ShieldCheck,
    title: "Pay Securely",
    description:
      "Your payment is held safely and released only after harvest quality checks.",
  },
  {
    number: "4",
    icon: PackageCheck,
    title: "Get It Delivered After Harvest",
    description:
      "Freshly picked produce arrives in ventilated crates within 24 to 48 hours.",
  },
];

const benefits = [
  {
    icon: Banknote,
    title: "Fair farm-gate prices",
    description: "Farmers set transparent per-kilogram prices with no middlemen taking a cut.",
  },
  {
    icon: BadgeCheck,
    title: "Verified farmer groups",
    description: "Every operator is identity-checked by the KrishiHaat team before selling.",
  },
  {
    icon: Leaf,
    title: "Picked to order",
    description: "Harvests are gathered against confirmed pre-orders, reducing waste and spoilage.",
  },
];

const testimonials = [
  {
    quote:
      "Our 10 kg crate of Rajshahi Himsagar arrived smelling like an orchard. Knowing the exact farmer cooperative in Chapainawabganj made it even sweeter.",
    name: "Tahmina Rahman",
    place: "Banani, Dhaka",
  },
  {
    quote:
      "Pre-ordering Dinajpur lychees and Naogaon Chinigura rice by the kg saves us from market markups. The quality consistency is unmatched.",
    name: "Mahmudul Hasan",
    place: "Nasirabad, Chattogram",
  },
  {
    quote:
      "We finally get pure Sundarbans honey without guessing if it’s diluted. The harvest countdown updates kept us informed every step of the way.",
    name: "Farhana Kabir",
    place: "Zindabazar, Sylhet",
  },
];

export default async function HomePage() {
  let featuredError: string | null = null;
  let featuredBatches: ReturnType<typeof toBatchCardData>[] = [];
  try {
    featuredBatches = (await getFeaturedBatches(6)).map(toBatchCardData);
  } catch (error) {
    featuredError =
      error instanceof ApiClientError
        ? error.message
        : "Featured harvests could not be loaded right now.";
  }

  let cropError: string | null = null;
  let crops: Awaited<ReturnType<typeof getCrops>> = [];
  try {
    crops = await getCrops(6);
  } catch (error) {
    cropError =
      error instanceof ApiClientError
        ? error.message
        : "Seasonal crops could not be loaded right now.";
  }

  return (
    <>
      {/* Hero */}
      <section className="bg-paper-grain">
        <FadeIn className="container grid items-center gap-12 py-14 lg:grid-cols-2 lg:py-24">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-sage px-4 py-1.5 text-label-md font-semibold text-primary-deep">
              <Leaf className="h-4 w-4" aria-hidden="true" />
              Farm-to-home harvest pre-orders
            </p>
            <h1 className="mt-5 font-display text-display-lg-mobile font-semibold leading-tight tracking-tight text-on-surface sm:text-display-lg">
              Pre-order This Season’s Harvest,{" "}
              <span className="text-primary">Straight From the Farmer</span>
            </h1>
            <p className="mt-5 max-w-xl text-body-lg text-on-surface-muted">
              Reserve seasonal mangoes, rice, honey and more directly from
              verified Bangladeshi farmer groups — by the kilogram, at fair
              farm-gate prices, delivered fresh after harvest.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button href="/batches" size="lg">
                Browse Harvests
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </Button>
              <SellYourHarvestButton variant="accent" size="lg" />
            </div>
            <dl className="mt-10 grid max-w-lg grid-cols-3 gap-4">
              <div>
                <dt className="text-label-sm font-semibold uppercase tracking-wide text-on-surface-muted">
                  Farmer groups
                </dt>
                <dd className="mt-1 font-headline text-headline-md font-semibold tabular-nums text-primary-deep">
                  Verified
                </dd>
              </div>
              <div>
                <dt className="text-label-sm font-semibold uppercase tracking-wide text-on-surface-muted">
                  Pricing
                </dt>
                <dd className="mt-1 font-headline text-headline-md font-semibold tabular-nums text-primary-deep">
                  Farm-gate
                </dd>
              </div>
              <div>
                <dt className="text-label-sm font-semibold uppercase tracking-wide text-on-surface-muted">
                  Payments
                </dt>
                <dd className="mt-1 font-headline text-headline-md font-semibold tabular-nums text-primary-deep">
                  Secure
                </dd>
              </div>
            </dl>
          </div>

          <div className="leaf-mask relative overflow-hidden shadow-card-hover">
            <Image
              src="/images/design/farmer-mango-basket-hero.webp"
              alt="A Bangladeshi farmer proudly holding a basket of freshly harvested mangoes in his orchard"
              width={1200}
              height={896}
              priority
              className="aspect-[4/3] w-full object-cover"
            />
          </div>
        </FadeIn>
      </section>

      {/* Featured batches */}
      <section className="container py-section">
        <SectionHeading
          eyebrow="Open now"
          title="Open Harvest Batches"
          description="Seasonal lots currently open for pre-order, straight from the orchard."
          action={
            <Button href="/batches" variant="outline">
              View all
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          }
        />
        <div className="mt-10">
          {featuredError ? (
            <ErrorState
              message={featuredError}
              action={
                <Button href="/batches" variant="outline">
                  Browse harvests
                </Button>
              }
            />
          ) : featuredBatches.length === 0 ? (
            <EmptyState
              title="No open harvests right now"
              description="New batches are added as harvest seasons open. Check back soon or browse all listings."
              action={<Button href="/batches">Browse Harvests</Button>}
            />
          ) : (
            <BatchGrid>
              {featuredBatches.map((batch, index) => (
                <FadeIn key={batch.id} delay={Math.min(index * 0.06, 0.3)} className="h-full">
                  <HoverLift className="h-full">
                    <BatchCard batch={batch} />
                  </HoverLift>
                </FadeIn>
              ))}
            </BatchGrid>
          )}
        </div>
      </section>

      {/* How it works */}
      <section className="bg-sage/60">
        <div className="container py-section">
          <SectionHeading
            align="center"
            eyebrow="How it works"
            title="How KrishiHaat Works"
            description="Four transparent steps from orchard reservation to your doorstep."
          />
          <ol className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step) => {
              const Icon = step.icon;
              return (
                <li
                  key={step.title}
                  className="rounded-md border border-border bg-surface p-6 shadow-card"
                >
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary font-headline text-title-lg font-semibold text-white">
                    {step.number}
                  </span>
                  <h3 className="mt-4 flex items-center gap-2 font-title text-title-lg font-semibold text-on-surface">
                    <Icon className="h-5 w-5 text-primary" aria-hidden="true" />
                    {step.title}
                  </h3>
                  <p className="mt-2 text-body-md text-on-surface-muted">{step.description}</p>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      {/* Crops in season */}
      <section className="container py-section">
        <SectionHeading
          eyebrow="Seasonal"
          title="Crops in Season"
          description="Explore Bangladesh’s signature seasonal harvests open for reservation."
        />
        <div className="mt-10">
          {cropError ? (
            <ErrorState message={cropError} />
          ) : crops.length === 0 ? (
            <EmptyState
              title="No crops are listed yet"
              description="Seasonal crops will appear here as soon as the catalog is published."
            />
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {crops.map((crop) => (
                <Link
                  key={crop.id}
                  href={`/batches?category=${encodeURIComponent(crop.category)}`}
                  className="group overflow-hidden rounded-md border border-border bg-surface shadow-card transition-all duration-card-hover hover:-translate-y-1.5 hover:shadow-card-hover"
                >
                  <div className="relative aspect-[16/9] overflow-hidden">
                    <Image
                      src={crop.image ?? "/images/design/mango-crate.webp"}
                      alt={crop.name}
                      fill
                      sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                      className="object-cover transition-transform duration-image-zoom group-hover:scale-105"
                    />
                  </div>
                  <div className="p-5">
                    <h3 className="font-headline text-headline-md font-semibold text-on-surface group-hover:text-primary">
                      {crop.name}
                    </h3>
                    <p className="mt-1 text-body-md text-on-surface-muted">
                      {crop.season ? `${crop.season} · ` : ""}
                      {crop.openBatchCount !== undefined
                        ? `${crop.openBatchCount} open batches`
                        : crop.category}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Why buy directly */}
      <section className="bg-sage/60">
        <div className="container grid items-center gap-12 py-section lg:grid-cols-2">
          <div>
            <SectionHeading
              eyebrow="Why KrishiHaat"
              title="Why Buy Directly From Farmers"
              description="Pre-ordering by the kilogram removes layers of middlemen between the orchard and your table."
            />
            <ul className="mt-8 space-y-5">
              {benefits.map((benefit) => {
                const Icon = benefit.icon;
                return (
                  <li key={benefit.title} className="flex gap-4">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-surface text-primary shadow-card">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span>
                      <span className="block font-title text-title-md font-semibold text-on-surface">
                        {benefit.title}
                      </span>
                      <span className="mt-1 block text-body-md text-on-surface-muted">
                        {benefit.description}
                      </span>
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
          <div className="leaf-mask overflow-hidden shadow-card-hover">
            <Image
              src="/images/design/mangoes-on-tree.webp"
              alt="Ripe mangoes hanging from a tree in warm sunlight"
              width={1200}
              height={896}
              className="aspect-[4/3] w-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="container py-section">
        <SectionHeading
          align="center"
          eyebrow="Testimonials"
          title="Loved by Households Across Bangladesh"
        />
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {testimonials.map((testimonial) => (
            <figure
              key={testimonial.name}
              className="rounded-md border border-border bg-surface p-6 shadow-card"
            >
              <blockquote className="text-body-md leading-relaxed text-on-surface">
                “{testimonial.quote}”
              </blockquote>
              <figcaption className="mt-4">
                <span className="block text-label-lg font-semibold text-primary-deep">
                  {testimonial.name}
                </span>
                <span className="text-label-md text-on-surface-muted">{testimonial.place}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* Final CTA */}
      <section className="container pb-section">
        <div className="bg-paper-grain rounded-lg bg-primary-deep px-6 py-14 text-center text-on-primary-deep sm:px-12">
          <h2 className="mx-auto max-w-2xl font-display text-display-lg-mobile font-semibold sm:text-display-lg">
            Reserve This Season’s Purest Harvest Today
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-body-lg text-on-primary-deep/85">
            Join households across Bangladesh supporting farmers with fair,
            transparent pre-orders.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button href="/batches" variant="accent" size="lg">
              Start Pre-ordering
            </Button>
            <SellYourHarvestButton variant="outline" size="lg" className="border-white/40 bg-transparent text-white hover:bg-white/10" />
          </div>
        </div>
      </section>
    </>
  );
}
