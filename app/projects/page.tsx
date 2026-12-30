import type { Metadata } from "next";
import { Archive } from "@/components/project/archive";

export const metadata: Metadata = { title: "Work", description: "Robotics, automation, mechatronics and software projects by Jaimie Ngu, with roles and status stated for each." };

export default function Projects() {
  return (
    <div className="shell py-10 lg:py-14">
      <h1 className="page-title">Work</h1>
      <p className="mt-4 mb-7 max-w-[60ch] text-lg">Every project states what I did, what teammates did and what is still unverified.</p>
      <Archive />
    </div>
  );
}
