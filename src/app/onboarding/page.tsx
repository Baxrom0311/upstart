import { prisma } from "@/lib/prisma";
import OnboardingWizard from "@/components/OnboardingWizard";

export default async function OnboardingPage() {
  const skills = await prisma.skill.findMany({ orderBy: { category: "asc" } });

  return (
    <div className="min-h-screen bg-neutral-50 px-4 py-10">
      <OnboardingWizard skills={skills.map((s) => ({ id: s.id, name: s.name, category: s.category ?? "Other" }))} />
    </div>
  );
}
