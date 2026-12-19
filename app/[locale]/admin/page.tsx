import { redirect } from "next/navigation";
import { getHref } from "@/lib/city/links";

export default async function AdminHome() {
  const href = await getHref();
  redirect(href("/admin/review"));
}
