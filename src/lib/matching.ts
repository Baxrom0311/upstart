export type MatchResult = {
  matchedSkillNames: string[];
  matchedCount: number;
  requiredCount: number;
};

export function matchSkills(
  requiredSkillNames: string[],
  userSkillNames: string[]
): MatchResult {
  const userSet = new Set(userSkillNames);
  const matchedSkillNames = requiredSkillNames.filter((s) => userSet.has(s));
  return {
    matchedSkillNames,
    matchedCount: matchedSkillNames.length,
    requiredCount: requiredSkillNames.length,
  };
}

export const STAGES = [
  "idea",
  "problem",
  "validation",
  "mvp",
  "first_users",
  "growth",
] as const;

export const STAGE_LABELS: Record<string, string> = {
  idea: "Idea",
  problem: "Problem",
  validation: "Validation",
  mvp: "MVP",
  first_users: "First Users",
  growth: "Growth",
  funding: "Funding / Pitch",
};

export function buildMilestones(currentStage: string) {
  const idx = STAGES.indexOf(currentStage as (typeof STAGES)[number]);
  const titles: Record<string, string> = {
    idea: "Idea validated",
    problem: "Problem confirmed with users",
    validation: "First interviews completed",
    mvp: "MVP built",
    first_users: "10 users onboarded",
    growth: "Growth loop working",
  };
  return STAGES.map((stage, i) => ({
    title: titles[stage],
    status: i < idx ? "completed" : i === idx ? "current" : "upcoming",
    order: i,
  }));
}

export const STATUS_LABELS: Record<string, string> = {
  looking_for_cofounders: "Looking for co-founders",
  building: "Building",
  validating: "Validating",
  growing: "Growing",
  open_to_collaboration: "Open to collaboration",
};

export const AVAILABILITY_LABELS: Record<string, string> = {
  open_to_join: "Open to join a startup",
  open_to_collaboration: "Open to collaboration",
  not_available: "Not available",
};
