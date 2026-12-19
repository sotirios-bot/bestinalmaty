"use client";

import { CodeSignIn, type CodeSignInLabels } from "./CodeSignIn";

export function SignInPanel({ labels, next }: { labels: CodeSignInLabels; next: string }) {
  return (
    <CodeSignIn
      labels={labels}
      onDone={() => {
        const q = new URLSearchParams(window.location.search).get("next");
        window.location.href = q && q.startsWith("/") && !q.startsWith("//") ? q : next;
      }}
    />
  );
}
