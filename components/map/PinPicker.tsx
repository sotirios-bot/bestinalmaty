"use client";

import dynamic from "next/dynamic";
import type { PinPickerProps } from "./PinPickerInner";

export const PinPicker = dynamic<PinPickerProps>(() => import("./PinPickerInner"), { ssr: false, loading: () => <div className="h-80 w-full animate-pulse rounded-[var(--radius-card)] bg-grey" /> });
