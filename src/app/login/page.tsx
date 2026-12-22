import { Suspense } from "react";
import Image from "next/image";
import type { Metadata } from "next";

import { LoginForm } from "@/components/features/auth/auth-forms";

export const metadata: Metadata = {
  title: "Sign In — KrishiHaat",
  description: "Sign in to your KrishiHaat account.",
};

export default function LoginPage() {
  return (
    <section className="container grid items-center gap-10 py-12 lg:grid-cols-2 lg:py-16">
      <div className="mx-auto w-full max-w-md lg:mx-0">
        <p className="text-label-lg font-semibold uppercase tracking-wide text-accent">Welcome back</p>
        <h1 className="mt-2 font-display text-display-lg-mobile font-semibold text-on-surface sm:text-headline-lg">
          Sign in to KrishiHaat
        </h1>
        <p className="mt-3 text-body-md text-on-surface-muted">
          Access your pre-orders, payment history and operator dashboard.
        </p>
        <div className="mt-8">
          <Suspense fallback={null}>
            <LoginForm />
          </Suspense>
        </div>
      </div>
      <div className="leaf-mask hidden overflow-hidden shadow-card-hover lg:block">
        <Image
          src="/images/design/rice-paddy-sunrise.webp"
          alt="Sunrise over green rice paddies in Bangladesh"
          width={896}
          height={1200}
          priority
          className="aspect-[3/4] max-h-[640px] w-full object-cover"
        />
      </div>
    </section>
  );
}
