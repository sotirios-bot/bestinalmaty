import type { Metadata } from "next";
import { SignInPanel } from "@/components/forms/SignInPanel";
import { card } from "@/components/ui/styles";
import { getHref } from "@/lib/city/links";
import { getT } from "@/lib/city/server";
import { signInLabels } from "@/lib/ui/labels";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("nav.signIn"), robots: { index: false } };
}

export default async function SignInPage() {
  const [t, href] = await Promise.all([getT(), getHref()]);
  return (
    <div className="mx-auto max-w-lg px-4 py-14">
      <div className={`${card} p-6 sm:p-8`}>
        <h1 className="text-3xl">{t("auth.ownerTitle")}</h1>
        <p className="mt-2 text-navy-300">{t("auth.ownerLead")}</p>
        <div className="mt-6">
          <SignInPanel labels={signInLabels(t)} next={href("/dashboard")} />
        </div>
      </div>
    </div>
  );
}
