import Image from "next/image";

import { Button } from "@/components/ui/button";

export default function NotFoundPage() {
  return (
    <section className="container grid items-center gap-10 py-14 lg:grid-cols-2">
      <div className="max-w-lg">
        <p className="text-label-lg font-semibold uppercase tracking-wide text-accent">404</p>
        <h1 className="mt-2 font-display text-display-lg-mobile font-semibold text-on-surface sm:text-display-lg">
          This field is empty
        </h1>
        <p className="mt-4 text-body-lg text-on-surface-muted">
          The page you are looking for has not sprouted here — it may have
          moved, sold out, or never been planted.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button href="/" size="lg">
            Back to Home
          </Button>
          <Button href="/batches" variant="outline" size="lg">
            Browse Harvests
          </Button>
        </div>
      </div>
      <div className="overflow-hidden rounded-md shadow-card">
        <Image
          src="/images/design/scarecrow-illustration.webp"
          alt="Illustration of a scarecrow keeping watch over a harvested field"
          width={1200}
          height={896}
          className="aspect-[4/3] w-full object-cover"
        />
      </div>
    </section>
  );
}
