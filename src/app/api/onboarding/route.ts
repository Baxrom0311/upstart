import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { setCurrentUser } from "@/lib/session";
import { buildMilestones } from "@/lib/matching";

export async function POST(req: NextRequest) {
  const body = await req.json();

  const {
    name,
    nickname,
    bio,
    direction,
    experienceLevel,
    interests,
    skillNames,
    availability,
    startup,
  } = body ?? {};

  if (
    typeof name !== "string" ||
    !name.trim() ||
    typeof nickname !== "string" ||
    !nickname.trim() ||
    !startup ||
    typeof startup.name !== "string" ||
    !startup.name.trim()
  ) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  const existing = await prisma.user.findUnique({ where: { nickname } });
  if (existing) {
    return NextResponse.json(
      { error: "That nickname is already taken. Try another one." },
      { status: 409 }
    );
  }

  const skills = await prisma.skill.findMany({
    where: { name: { in: Array.isArray(skillNames) ? skillNames : [] } },
  });

  const user = await prisma.user.create({
    data: {
      name: name.trim(),
      nickname: nickname.trim(),
      bio: bio || null,
      direction: direction || null,
      experienceLevel: experienceLevel || null,
      interests: interests || null,
      availability: availability || "not_available",
      skills: {
        create: skills.map((s) => ({ skillId: s.id })),
      },
    },
  });

  const createdStartup = await prisma.startup.create({
    data: {
      name: startup.name.trim(),
      tagline: startup.tagline || null,
      problem: startup.problem || null,
      solution: startup.solution || null,
      targetUsers: startup.targetUsers || null,
      category: startup.category || null,
      stage: startup.stage || "idea",
      status: startup.status || "building",
      progress: 0,
      founderId: user.id,
      milestones: {
        create: buildMilestones(startup.stage || "idea"),
      },
    },
  });

  await prisma.teamMember.create({
    data: { startupId: createdStartup.id, userId: user.id, role: "Founder" },
  });

  await setCurrentUser(user.id);

  return NextResponse.json({ ok: true, redirectTo: "/dashboard" });
}
