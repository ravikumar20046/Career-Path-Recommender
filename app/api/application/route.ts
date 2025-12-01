// app/api/application/route.ts
import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function POST(req: Request) {
  try {
    const { candidateId, jobId, matchScore } = await req.json();
    const application = await prisma.application.create({
      data: {
        candidateId,
        jobId,
        matchScore, // You can generate a match score using an algorithm
      },
    });
    return NextResponse.json(application, { status: 201 });
  } catch (error) {
    console.error("Error creating application:", error);
    return NextResponse.json(
      { error: "Failed to create application" },
      { status: 500 }
    );
  }
}
