import { prisma } from "@/lib/prisma";
import { matchSkills } from "@/lib/matching";

export type Notification = {
  startupId: string;
  startupName: string;
  matchedSkills: string[];
};

export async function getSkillMatchNotifications(userId: string): Promise<Notification[]> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { skills: { include: { skill: true } } },
  });
  if (!user || user.skills.length === 0) return [];

  const userSkillNames = user.skills.map((s) => s.skill.name);

  const candidateStartups = await prisma.startup.findMany({
    where: {
      founderId: { not: userId },
      requiredSkills: { some: { skill: { name: { in: userSkillNames } } } },
      teamMembers: { none: { userId } },
    },
    include: { requiredSkills: { include: { skill: true } } },
  });

  const notifications = candidateStartups
    .map((s) => {
      const match = matchSkills(
        s.requiredSkills.map((r) => r.skill.name),
        userSkillNames
      );
      return {
        startupId: s.id,
        startupName: s.name,
        matchedSkills: match.matchedSkillNames,
      };
    })
    .filter((n) => n.matchedSkills.length > 0)
    .sort((a, b) => b.matchedSkills.length - a.matchedSkills.length)
    .slice(0, 5);

  return notifications;
}
