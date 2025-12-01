// app/api/recruiter/profiles/route.ts
import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const department = searchParams.get("department") || undefined;
    const skills = searchParams.get("skills") || undefined;

    // Build a dynamic where clause. (Assumes your Profile model has a 'department' field
    // and that 'skills' is stored as a string array; adjust according to your schema.)
    let where: any = { visibleToRecruiters: true };
    if (department) where.department = department;
    if (skills) {
      // For simplicity, assume comma-separated skills and use "hasSome" filter.
      const skillsArray = skills.split(",").map((s) => s.trim());
      where.skills = { hasSome: skillsArray };
    }

    const profiles = await prisma.profile.findMany({
      where,
      select: {
        id: true,
        fullName: true,
        user: true,
        academicAchievements: true,
        internships: true,
        extracurricular: true,
        certifications: true,
        linkedinUrl: true,
        professionalInterests: true,
        languages: true,
        gender: true,
        phone: true,
        department: true,
        skills: true,
      },
    });

    return NextResponse.json({ profiles });
  } catch (error) {
    console.error("Error fetching recruiter profiles", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
