import { profile } from "@/content/profile";

/** Résumé access: a real link once an approved PDF exists, otherwise a plain statement. */
export function Resume() {
  if (profile.resume) return <a className="btn" href={`${process.env.BASE_PATH ?? ""}${profile.resume}`}>View résumé</a>;
  return <p className="text-sm">Résumé PDF: not published yet.</p>;
}
