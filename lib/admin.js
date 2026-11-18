import { notFound, redirect } from "next/navigation";
import { createClient } from "./supabase/server";

// Garante que quem acessa é administrador; senão, mostra "página não encontrada"
export async function exigirAdmin() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) redirect("/login");

  const { data: ehAdmin } = await supabase.rpc("sou_admin");
  if (!ehAdmin) notFound();

  return supabase;
}
