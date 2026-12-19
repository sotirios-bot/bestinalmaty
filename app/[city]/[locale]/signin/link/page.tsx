import type { Metadata } from "next";
import { Suspense } from "react";
import { FinishLink } from "@/components/forms/FinishLink";
import { card } from "@/components/ui/styles";
import { getHref } from "@/lib/city/links";
import { getT } from "@/lib/city/server";
import { bundle, signInLabels } from "@/lib/ui/labels";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("auth.linkTitle"), robots: { index: false } };
}

/** Where the emailed sign-in link lands. One click confirms (so mail scanners can't use the link up). */
export default async function SignInLinkPage() {
  const [t, href] = await Promise.all([getT(), getHref()]);
  return (
    <div className="mx-auto max-w-lg px-4 py-14">
      <div className={`${card} p-6 sm:p-8`}>
        <h1 className="text-3xl">{t("auth.linkTitle")}</h1>
        <div className="mt-6">
          <Suspense fallback={<p>{t("common.loading")}</p>}>
            <FinishLink labels={bundle(t, "auth")} signIn={signInLabels(t)} claimPrefix={href("/claim/")} dashboardHref={href("/dashboard")} genericError={t("common.error")} />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
