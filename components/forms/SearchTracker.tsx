"use client";

import { useEffect } from "react";
import { track } from "@/lib/analytics/events";

export function SearchTracker({ term }: { term: string }) {
  useEffect(() => track({ event: "search", search_term: term.slice(0, 100) }), [term]);
  return null;
}
