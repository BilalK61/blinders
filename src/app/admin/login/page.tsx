import type { Metadata } from "next";
import { Suspense } from "react";
import { Logo } from "@/components/Logo";
import { LoginForm } from "@/components/admin/LoginForm";
import { alertError, card } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Inloggen" };

export default function LoginPage({ searchParams }: PageProps<"/admin/login">) {
  return (
    <main className="flex flex-1 items-center justify-center px-5 py-16">
      <div className={`a-rise ${card} w-full max-w-sm p-6 sm:p-8`}>
        <span className="adark:hidden">
          <Logo className="h-10" textClassName="text-[7px]" />
        </span>
        <span className="hidden adark:block">
          <Logo variant="light" className="h-10" textClassName="text-[7px]" />
        </span>
        <h1 className="mt-8 text-2xl font-bold tracking-tight text-a-ink">Inloggen op het beheer</h1>
        <p className="mt-1 text-sm text-a-muted">Alleen voor medewerkers van Blinders.</p>
        <Suspense>
          <NoAccess searchParams={searchParams} />
        </Suspense>
        <LoginForm />
      </div>
    </main>
  );
}

async function NoAccess({ searchParams }: Pick<PageProps<"/admin/login">, "searchParams">) {
  const { fout } = await searchParams;
  if (fout !== "geen-toegang") return null;
  return (
    <p role="alert" className={`${alertError} mt-4`}>
      Dit account heeft geen toegang tot het beheer.
    </p>
  );
}
