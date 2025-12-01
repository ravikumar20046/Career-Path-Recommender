// app/api/job/route.ts
import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const recruiterId = Number(searchParams.get("recruiterId"));
    const jobs = await prisma.job.findMany({
      where: { recruiterId: 1 },
      orderBy: { postedAt: "desc" },
    });
    console.log("Jobs fetched:", jobs);
    return NextResponse.json({ jobs });
  } catch (error) {
    console.error("Error fetching jobs:", error);
    return NextResponse.json(
      { error: "Failed to fetch jobs" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const { title, description, department, location, recruiterId } =
      await req.json();
    const job = await prisma.job.create({
      data: {
        title,
        description,
        department,
        location,
        recruiterId: 1,
      },
    });
    return NextResponse.json(job, { status: 201 });
  } catch (error) {
    console.error("Error creating job posting:", error);
    return NextResponse.json(
      { error: "Failed to create job posting" },
      { status: 500 }
    );
  }
}
