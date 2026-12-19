import { io } from "next/cache";
import { CodeSignIn } from "@/components/forms/CodeSignIn";
import { card } from "@/components/ui/styles";
import { adminSession, ownerSession } from "@/lib/auth/guards";
import { getHref } from "@/lib/city/links";
import { getT } from "@/lib/city/server";
import { signInLabels } from "@/lib/ui/labels";

/** Admin pages: the same email-link sign-in as everyone; only emails on ADMIN_EMAILS get in. */
export async function AdminGate({ children }: { children: React.ReactNode }) {
  // Admin pages are always per request (session, dates, live data).
  await io();
  if (await adminSession()) return <>{children}</>;
  const [signedIn, t, href] = await Promise.all([ownerSession(), getT(), getHref()]);
  return (
    <div className="mx-auto max-w-lg px-4 py-14">
      <div className={`${card} p-6 sm:p-8`}>
        <h1 className="text-3xl">Admin sign-in</h1>
        {signedIn ? (
          <p className="mt-3">{signedIn.person.email} is not on the admin list (ADMIN_EMAILS).</p>
        ) : (
          <>
            <p className="mt-2 text-navy-300">We&apos;ll email you a sign-in link. Only addresses on the admin list can open admin pages.</p>
            <div className="mt-6">
              <CodeSignIn labels={signInLabels(t)} next={href("/admin/review")} />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
