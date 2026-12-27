import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth/profile";

export default async function NpcsPage() {
  await requireRole("mestre");
  redirect("/mestre/personagens?tipo=npc");
}
