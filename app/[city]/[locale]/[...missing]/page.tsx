import { notFound } from "next/navigation";

/** Any unmatched path inside a city renders the branded not-found page. */
export default function CatchAll() {
  notFound();
}
