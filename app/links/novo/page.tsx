import { redirect } from "next/navigation";

export default function NovoLinkRedirectPage() {
  redirect("/links/new");
}