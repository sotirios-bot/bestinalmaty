import type { Metadata } from "next";
import { MessageForm } from "@/components/forms/MessageForm";
import { card, container } from "@/components/ui/styles";
import { getHref } from "@/lib/city/links";
import { getT } from "@/lib/city/server";
import { messageFormLabels } from "@/lib/ui/form-labels";
import { bundle } from "@/lib/ui/labels";

export async function generateMetadata(): Promise<Metadata> {
  const [t, href] = await Promise.all([getT(), getHref()]);
  return { title: t("forms.collaborateTitle"), description: t("forms.collaborateLead"), alternates: { canonical: href("/collaborate") } };
}

export default async function CollaboratePage() {
  const [t, href] = await Promise.all([getT(), getHref()]);
  return (
    <div className={`${container} grid gap-10 py-12 lg:grid-cols-2`}>
      <div>
        <h1 className="text-5xl">{t("forms.collaborateTitle")}</h1>
        <p className="mt-4 text-lg">{t("forms.collaborateLead")}</p>
      </div>
      <div className={`${card} p-6 sm:p-8`}>
        <MessageForm kind="collaborate" labels={messageFormLabels(t)} topics={bundle(t, "forms.kinds")} privacyHref={href("/privacy")} />
      </div>
    </div>
  );
}
