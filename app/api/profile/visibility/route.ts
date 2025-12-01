// app/api/profile/visibility/route.ts
import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function POST(req: NextRequest) {
  try {
    const { email, visible } = await req.json();

    // Find the user and update the profile
    const user = await prisma.user.findUnique({
      where: { email },
      include: { profile: true },
    });

    if (!user || !user.profile) {
      return NextResponse.json(
        { message: "Profile not found" },
        { status: 404 }
      );
    }

    const updatedProfile = await prisma.profile.update({
      where: { userId: user.id },
      data: { visibleToRecruiters: visible },
    });

    return NextResponse.json({ profile: updatedProfile }, { status: 200 });
  } catch (error) {
    console.error("Error updating visibility:", error);
    return NextResponse.json(
      { message: "Error updating visibility" },
      { status: 500 }
    );
  }
}
