import { Suspense } from "react";
import Image from "next/image";
import type { Metadata } from "next";

import { RegisterForm } from "@/components/features/auth/auth-forms";

export const metadata: Metadata = {
  title: "Create Account — KrishiHaat",
  description: "Create your KrishiHaat buyer or farmer-operator account.",
};

export default function RegisterPage() {
  return (
    <section className="container grid items-center gap-10 py-12 lg:grid-cols-2 lg:py-16">
      <div className="mx-auto w-full max-w-md lg:mx-0">
        <p className="text-label-lg font-semibold uppercase tracking-wide text-accent">
          Join KrishiHaat
        </p>
        <h1 className="mt-2 font-display text-display-lg-mobile font-semibold text-on-surface sm:text-headline-lg">
          Create your account
        </h1>
        <p className="mt-3 text-body-md text-on-surface-muted">
          Pre-order seasonal harvests directly from verified farmer groups —
          or register your farm group to start selling.
        </p>
        <div className="mt-8">
          <Suspense fallback={null}>
            <RegisterForm />
          </Suspense>
        </div>
      </div>
      <div className="leaf-mask hidden overflow-hidden shadow-card-hover lg:block">
        <Image
          src="/images/design/rice-paddy-sunrise.webp"
          alt="Sunrise over green rice paddies in Bangladesh"
          width={896}
          height={1200}
          className="aspect-[3/4] max-h-[640px] w-full object-cover"
        />
      </div>
    </section>
  );
}
