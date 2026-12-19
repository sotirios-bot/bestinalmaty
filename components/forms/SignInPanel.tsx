"use client";

import { CodeSignIn, type CodeSignInLabels } from "./CodeSignIn";

/** /signin and the dashboard: the link lands on ?next= (same-site only) or the dashboard. */
export function SignInPanel({ labels, next }: { labels: CodeSignInLabels; next: string }) {
  return <CodeSignIn labels={labels} next={next} preferQueryNext />;
}
