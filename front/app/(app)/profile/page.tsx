import { redirect } from "next/navigation";

// L'ancienne page « Profil » faisait doublon avec les paramètres : tout est maintenant au même endroit.
export default function ProfileRedirect() {
  redirect("/settings");
}
