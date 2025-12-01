import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// POST request handler for creating a profile
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      fullName,
      email,
      phone,
      gender,
      academicAchievements,
      internships,
      extracurricular,
      certifications,
      professionalInterests,
      languages,
      skills,
      linkedinUrl, // <-- add linkedinUrl here
    } = body;

    // Check if the user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
      include: { profile: true },
    });

    let profile;

    if (existingUser && existingUser.profile) {
      // Update the profile including linkedinUrl
      profile = await prisma.profile.update({
        where: { userId: existingUser.id },
        data: {
          fullName,
          phone,
          gender,
          academicAchievements,
          internships,
          extracurricular,
          certifications,
          professionalInterests,
          languages,
          skills,
          linkedinUrl, // <-- update linkedinUrl here
        },
      });
      console.log("Profile updated for user:", email);
    } else if (existingUser) {
      // Create a new profile for an existing user
      profile = await prisma.profile.create({
        data: {
          fullName,
          phone,
          gender,
          academicAchievements,
          internships,
          extracurricular,
          certifications,
          professionalInterests,
          languages,
          skills,
          linkedinUrl, // <-- set linkedinUrl here
          user: {
            connect: { id: existingUser.id },
          },
        },
      });
      console.log("Profile created for existing user:", email);
    } else {
      // Create both a new user and a profile including linkedinUrl
      profile = await prisma.profile.create({
        data: {
          fullName,
          phone,
          gender,
          academicAchievements,
          internships,
          extracurricular,
          certifications,
          professionalInterests,
          languages,
          skills,
          linkedinUrl, // <-- set linkedinUrl here
          user: {
            create: {
              email: email,
              name: fullName,
            },
          },
        },
      });
      console.log("Profile and user created for new user:", email);
    }

    return NextResponse.json(profile, { status: 200 });
  } catch (error) {
    console.error("Failed to save or update profile:", error);
    return NextResponse.json(
      { error: "Failed to save or update profile" },
      { status: 500 }
    );
  }
}

// GET request handler for fetching a profile
export async function GET(req: NextRequest) {
  try {
    // Extract email from the query parameters
    const { searchParams } = new URL(req.url);
    const email = searchParams.get("email");

    if (!email) {
      return NextResponse.json(
        { message: "Invalid email parameter" },
        { status: 400 }
      );
    }

    // Fetch the user and include the profile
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

    // Return the profile in the response
    return NextResponse.json({ profile: user.profile }, { status: 200 });
  } catch (error) {
    console.error("Error fetching profile:", error);
    return NextResponse.json(
      { message: "Error fetching profile" },
      { status: 500 }
    );
  }
}

// import type { NextApiRequest, NextApiResponse } from "next";

// export default function handler(req: NextApiRequest, res: NextApiResponse) {
//   console.log("Received request to /api/profile");
//   if (req.method === "POST") {
//     res.status(200).json({ message: "Success, the route is reachable!" });
//   } else {
//     res.status(405).json({ error: "Method  Allowed" });
//   }
// }
