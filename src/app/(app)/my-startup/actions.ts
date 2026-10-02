"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { buildMilestones } from "@/lib/matching";

async function requireFounder(startupId: string) {
  const user = await getCurrentUser();
  if (!user) throw new Error("Not signed in");
  const startup = await prisma.startup.findUnique({ where: { id: startupId } });
  if (!startup || startup.founderId !== user.id) {
    throw new Error("Not authorized");
  }
  return startup;
}

export async function updateStartupDetails(formData: FormData) {
  const startupId = String(formData.get("startupId"));
  await requireFounder(startupId);

  await prisma.startup.update({
    where: { id: startupId },
    data: {
      name: String(formData.get("name") ?? "").trim(),
      tagline: String(formData.get("tagline") ?? "") || null,
      problem: String(formData.get("problem") ?? "") || null,
      solution: String(formData.get("solution") ?? "") || null,
      targetUsers: String(formData.get("targetUsers") ?? "") || null,
      category: String(formData.get("category") ?? "") || null,
      status: String(formData.get("status") ?? "building"),
    },
  });

  revalidatePath("/my-startup");
  revalidatePath(`/startups/${startupId}`);
}

export async function regenerateRoadmap(startupId: string, stage: string) {
  await requireFounder(startupId);

  await prisma.milestone.deleteMany({ where: { startupId } });
  await prisma.startup.update({
    where: { id: startupId },
    data: {
      stage,
      milestones: { create: buildMilestones(stage) },
    },
  });
  await recomputeProgress(startupId);

  revalidatePath("/my-startup");
  revalidatePath(`/startups/${startupId}`);
}

export async function setMilestoneStatus(
  startupId: string,
  milestoneId: string,
  status: "completed" | "current" | "upcoming"
) {
  await requireFounder(startupId);

  await prisma.milestone.update({
    where: { id: milestoneId },
    data: { status },
  });
  await recomputeProgress(startupId);

  revalidatePath("/my-startup");
  revalidatePath(`/startups/${startupId}`);
}

async function recomputeProgress(startupId: string) {
  const milestones = await prisma.milestone.findMany({ where: { startupId } });
  const completed = milestones.filter((m) => m.status === "completed").length;
  const progress = milestones.length
    ? Math.round((completed / milestones.length) * 100)
    : 0;
  await prisma.startup.update({ where: { id: startupId }, data: { progress } });
}

export async function toggleRequiredSkill(startupId: string, skillId: string) {
  await requireFounder(startupId);

  const existing = await prisma.startupRequiredSkill.findUnique({
    where: { startupId_skillId: { startupId, skillId } },
  });

  if (existing) {
    await prisma.startupRequiredSkill.delete({
      where: { startupId_skillId: { startupId, skillId } },
    });
  } else {
    await prisma.startupRequiredSkill.create({ data: { startupId, skillId } });
  }

  revalidatePath("/my-startup");
  revalidatePath(`/startups/${startupId}`);
}
