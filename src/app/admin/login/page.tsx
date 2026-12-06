import type { Metadata } from "next";
import { Suspense } from "react";
import { Logo } from "@/components/Logo";
import { LoginForm } from "@/components/admin/LoginForm";

export const metadata: Metadata = { title: "Inloggen" };

export default function LoginPage({ searchParams }: PageProps<"/admin/login">) {
  return (
    <main className="flex flex-1 items-center justify-center px-5 py-16">
      <div className="w-full max-w-sm rounded-lg border border-line bg-paper p-7 sm:p-8">
        <Logo className="h-10" textClassName="text-[7px]" />
        <h1 className="mt-8 font-display text-2xl font-bold tracking-tight">Inloggen op het beheer</h1>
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
    <p role="alert" className="mt-4 text-sm text-error">
      Dit account heeft geen toegang tot het beheer.
    </p>
  );
}
