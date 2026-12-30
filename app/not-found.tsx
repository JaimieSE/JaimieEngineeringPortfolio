import Link from "next/link";

export default function NotFound() {
  return (
    <div className="shell py-24">
      <h1 className="page-title">This page does not exist</h1>
      <p className="mt-5 text-lg">The address may have changed. All project pages are listed under <Link className="link" href="/projects">Work</Link>.</p>
    </div>
  );
}
