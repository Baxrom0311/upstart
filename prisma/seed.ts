import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { buildMilestones } from "../src/lib/matching";

const adapter = new PrismaBetterSqlite3({ url: "file:./dev.db" });
const prisma = new PrismaClient({ adapter });

async function main() {
  await prisma.teamMember.deleteMany();
  await prisma.milestone.deleteMany();
  await prisma.startupRequiredSkill.deleteMany();
  await prisma.userSkill.deleteMany();
  await prisma.startup.deleteMany();
  await prisma.skill.deleteMany();
  await prisma.user.deleteMany();

  const skillNames: { name: string; category: string }[] = [
    { name: "Python", category: "Programming" },
    { name: "React", category: "Programming" },
    { name: "C++", category: "Programming" },
    { name: "Backend Development", category: "Programming" },
    { name: "UI/UX Design", category: "Design" },
    { name: "Product Management", category: "Product" },
    { name: "Marketing", category: "Marketing" },
    { name: "Business Development", category: "Business" },
    { name: "AI/ML", category: "AI" },
    { name: "Data Analysis", category: "Data" },
    { name: "Project Management", category: "Management" },
  ];

  const skills: Record<string, { id: string }> = {};
  for (const s of skillNames) {
    skills[s.name] = await prisma.skill.create({ data: s });
  }

  type SeedUser = {
    name: string;
    nickname: string;
    bio: string;
    direction: string;
    experienceLevel: string;
    interests: string;
    availability: "open_to_join" | "open_to_collaboration" | "not_available";
    role?: "participant" | "moderator";
    skillNames: string[];
  };

  const users: SeedUser[] = [
    {
      name: "Sardor Aliyev",
      nickname: "sardor.dev",
      bio: "Backend engineer who loves clean APIs and cron jobs that never fail.",
      direction: "Backend Development",
      experienceLevel: "Advanced",
      interests: "Distributed systems, chess, coffee",
      availability: "open_to_join",
      skillNames: ["Python", "Backend Development"],
    },
    {
      name: "Madina Yusupova",
      nickname: "madina.ux",
      bio: "Product designer turning messy ideas into usable flows.",
      direction: "Design",
      experienceLevel: "Intermediate",
      interests: "Design systems, typography, running",
      availability: "not_available",
      skillNames: ["UI/UX Design", "Product Management"],
    },
    {
      name: "Jasur Tashkentov",
      nickname: "jasur.ai",
      bio: "Building EcoTrack — obsessed with sensors and clean data.",
      direction: "AI / Machine Learning",
      experienceLevel: "Advanced",
      interests: "Climate tech, hiking, model evals",
      availability: "not_available",
      skillNames: ["AI/ML", "Data Analysis", "Python"],
    },
    {
      name: "Dilnoza Karimova",
      nickname: "dilnoza.k",
      bio: "Marketing generalist, early-stage growth experiments.",
      direction: "Marketing",
      experienceLevel: "Beginner",
      interests: "Content, community building",
      availability: "open_to_join",
      skillNames: ["Marketing", "Business Development"],
    },
    {
      name: "Otabek Nematov",
      nickname: "otabek.react",
      bio: "Frontend dev, pixel-perfect or it didn't ship.",
      direction: "Frontend Development",
      experienceLevel: "Intermediate",
      interests: "React, gaming, cycling",
      availability: "open_to_join",
      skillNames: ["React", "UI/UX Design"],
    },
    {
      name: "Zarina Ismoilova",
      nickname: "zarina.pm",
      bio: "Product manager for StudyBuddy, talks to users every week.",
      direction: "Product",
      experienceLevel: "Advanced",
      interests: "EdTech, behavioral design",
      availability: "open_to_collaboration",
      skillNames: ["Product Management", "Business Development"],
    },
    {
      name: "Aziz Rustamov",
      nickname: "aziz.cpp",
      bio: "Systems programmer, now shipping QuickCart's logistics engine.",
      direction: "Backend / Systems",
      experienceLevel: "Advanced",
      interests: "Performance, logistics, football",
      availability: "not_available",
      skillNames: ["C++", "Backend Development"],
    },
    {
      name: "Feruza Xolmatova",
      nickname: "feruza.data",
      bio: "Data analyst who finds the one chart that changes the roadmap.",
      direction: "Data",
      experienceLevel: "Intermediate",
      interests: "Data viz, statistics, tea",
      availability: "open_to_join",
      skillNames: ["Data Analysis", "AI/ML"],
    },
    {
      name: "Bekzod Umarov",
      nickname: "bekzod.biz",
      bio: "Business development, closes partnerships for QuickCart.",
      direction: "Business",
      experienceLevel: "Beginner",
      interests: "Sales, negotiation, startups",
      availability: "open_to_collaboration",
      skillNames: ["Business Development", "Marketing"],
    },
    {
      name: "Nilufar Sodiqova",
      nickname: "nilufar.design",
      bio: "Solo founder of FitPath, looking for a technical co-founder.",
      direction: "Design / Product",
      experienceLevel: "Intermediate",
      interests: "Fitness, HealthTech, illustration",
      availability: "not_available",
      skillNames: ["UI/UX Design", "Product Management"],
    },
    {
      name: "School 21 Staff",
      nickname: "moderator",
      bio: "Platform moderator account.",
      direction: "Operations",
      experienceLevel: "N/A",
      interests: "",
      availability: "not_available",
      role: "moderator",
      skillNames: [],
    },
  ];

  const createdUsers: Record<string, { id: string }> = {};
  for (const u of users) {
    const created = await prisma.user.create({
      data: {
        name: u.name,
        nickname: u.nickname,
        bio: u.bio,
        direction: u.direction,
        experienceLevel: u.experienceLevel,
        interests: u.interests,
        availability: u.availability,
        role: u.role ?? "participant",
        skills: {
          create: u.skillNames.map((name) => ({ skillId: skills[name].id })),
        },
      },
    });
    createdUsers[u.nickname] = created;
  }

  type SeedStartup = {
    name: string;
    tagline: string;
    description: string;
    problem: string;
    solution: string;
    targetUsers: string;
    category: string;
    stage: string;
    status: string;
    progress: number;
    founderNickname: string;
    teamNicknames: string[];
    requiredSkillNames: string[];
  };

  const startups: SeedStartup[] = [
    {
      name: "EcoTrack",
      tagline: "AI-powered environmental monitoring for campus and city.",
      description:
        "Low-cost sensor network plus AI models that flag air and water quality issues in real time.",
      problem: "Local environmental data is scattered, delayed, and hard to act on.",
      solution: "Cheap sensors feeding a live dashboard with AI-generated alerts.",
      targetUsers: "City sustainability teams, campus facility managers",
      category: "Sustainability / AI",
      stage: "mvp",
      status: "looking_for_cofounders",
      progress: 65,
      founderNickname: "jasur.ai",
      teamNicknames: ["feruza.data"],
      requiredSkillNames: ["React", "UI/UX Design", "Marketing"],
    },
    {
      name: "StudyBuddy",
      tagline: "Find the right peer tutor in minutes, not weeks.",
      description: "A matching platform connecting students who need help with peers who can teach it.",
      problem: "Students struggle to find reliable, affordable peer tutors for specific topics.",
      solution: "Smart matching by subject, availability, and learning style.",
      targetUsers: "University and bootcamp students",
      category: "EdTech",
      stage: "validation",
      status: "validating",
      progress: 35,
      founderNickname: "zarina.pm",
      teamNicknames: [],
      requiredSkillNames: ["Backend Development", "Python"],
    },
    {
      name: "QuickCart",
      tagline: "Hyperlocal delivery for the shops on your street.",
      description: "A delivery network built specifically for small neighborhood shops, not big retail.",
      problem: "Small local shops can't compete with big delivery apps' logistics.",
      solution: "A lightweight delivery network shops can join in a day.",
      targetUsers: "Small shop owners and their neighborhood customers",
      category: "E-commerce / Logistics",
      stage: "first_users",
      status: "growing",
      progress: 55,
      founderNickname: "aziz.cpp",
      teamNicknames: ["bekzod.biz"],
      requiredSkillNames: ["Marketing", "Business Development"],
    },
    {
      name: "FitPath",
      tagline: "An AI fitness coach that actually adapts to you.",
      description: "Personalized workout and nutrition plans that adjust week to week based on real progress.",
      problem: "Generic fitness apps don't adapt when life gets in the way.",
      solution: "An AI coach that re-plans your week based on what you actually did.",
      targetUsers: "Busy young professionals starting a fitness habit",
      category: "HealthTech",
      stage: "idea",
      status: "looking_for_cofounders",
      progress: 10,
      founderNickname: "nilufar.design",
      teamNicknames: [],
      requiredSkillNames: ["AI/ML", "Backend Development", "React"],
    },
    {
      name: "CampusJobs",
      tagline: "The freelance marketplace built for students.",
      description: "A trusted marketplace where students hire other students for small paid gigs.",
      problem: "Students with free time and skills have no easy way to find paid campus gigs.",
      solution: "A lightweight, verified marketplace scoped to one campus at a time.",
      targetUsers: "University students, both hirers and freelancers",
      category: "Marketplace",
      stage: "growth",
      status: "growing",
      progress: 80,
      founderNickname: "madina.ux",
      teamNicknames: ["dilnoza.k", "otabek.react"],
      requiredSkillNames: ["Marketing"],
    },
  ];

  for (const s of startups) {
    const founder = createdUsers[s.founderNickname];
    const startup = await prisma.startup.create({
      data: {
        name: s.name,
        tagline: s.tagline,
        description: s.description,
        problem: s.problem,
        solution: s.solution,
        targetUsers: s.targetUsers,
        category: s.category,
        stage: s.stage,
        status: s.status,
        progress: s.progress,
        founderId: founder.id,
        requiredSkills: {
          create: s.requiredSkillNames.map((name) => ({ skillId: skills[name].id })),
        },
        milestones: {
          create: buildMilestones(s.stage),
        },
      },
    });

    await prisma.teamMember.create({
      data: { startupId: startup.id, userId: founder.id, role: "Founder" },
    });
    for (const nickname of s.teamNicknames) {
      await prisma.teamMember.create({
        data: { startupId: startup.id, userId: createdUsers[nickname].id, role: "Member" },
      });
    }
  }

  console.log("Seed complete:", users.length, "users,", startups.length, "startups");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
