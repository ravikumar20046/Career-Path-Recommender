// app/api/recruiter/dashboard/route.ts
import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function GET() {
  try {
    // Example: Count candidate profiles visible to recruiters
    const totalCandidates = await prisma.profile.count({
      where: { visibleToRecruiters: true },
    });

    // If you have an application process, you might count shortlisted candidates:
    // const shortlistedCandidates = await prisma.application.count({
      // where: { status: "shortlisted" },
    // });

    // Use static/dummy data for other metrics if you don't have corresponding data
    const metrics = {
      totalCandidates,
      shortlistedCandidates:22,
      interviewPipeline: 23, // example static value
      offerAcceptanceRate: "72%", // example static value
    };

    // Fetch top candidates – for example, the 3 most recently updated visible profiles
    const topCandidatesRaw = await prisma.profile.findMany({
      where: { visibleToRecruiters: true },
      take: 3,
      orderBy: { updatedAt: "desc" },
      select: {
        fullName: true,
        academicAchievements: true,
        skills: true,
      },
    });

    // Transform data into the format expected by the UI.
    const topCandidates = topCandidatesRaw.map((candidate) => ({
      name: candidate.fullName,
      position: candidate.academicAchievements || "N/A",
      matchScore: Math.floor(Math.random() * 20) + 80, // Dummy match score between 80-100
      keySkills: candidate.skills || [],
      aiInsight: "Candidate shows promising potential.",
    }));

    return NextResponse.json({ metrics, topCandidates });
  } catch (error) {
    console.error("Error in dashboard API", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
