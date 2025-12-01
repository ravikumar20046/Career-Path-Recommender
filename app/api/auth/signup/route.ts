// import { NextResponse } from "next/server";
// import { PrismaClient } from "@prisma/client";
// import bcrypt from "bcrypt";

// const prisma = new PrismaClient();

// async function authorize(credentials: { email: any; password: string; }) {
//   const user = await prisma.user.findUnique({
//     where: { email: credentials?.email },
//   });

//   if (user && (await bcrypt.compare(credentials.password ?? '', user.password ?? ''))) {
//     return user;
//   }

//   return null;
// }

// export async function POST(req: Request) {
//   const { email, password } = await req.json();

//   // Check if the user already exists
//   const existingUser = await prisma.user.findUnique({
//     where: { email },
//   });

//   if (existingUser) {
//     return NextResponse.json(
//       { message: "User already exists" },
//       { status: 400 }
//     );
//   }

//   // Hash the password
//   const hashedPassword = await bcrypt.hash(password, 10);

//   // Create a new user
//   const user = await prisma.user.create({
//     data: {
//       email,
//       password: hashedPassword,
//     },
//   });

//   return NextResponse.json(user, { status: 201 });
// }
// pages/api/auth/signup.ts (or your equivalent file)
import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

export async function POST(req: Request) {
  const { email, password, role, name, phone, companyName } = await req.json();

  // Check if the user already exists
  const existingUser = await prisma.user.findUnique({
    where: { email },
  });

  if (existingUser) {
    return NextResponse.json(
      { message: "User already exists" },
      { status: 400 }
    );
  }

  // Hash the password
  const hashedPassword = await bcrypt.hash(password, 10);

  // Create a new user with conditional nested creation of a Profile or Recruiter
  const user = await prisma.user.create({
    data: {
      email,
      password: hashedPassword,
      role, // "candidate" or "recruiter"
      name,
      // If candidate, create a new profile. Note: adjust default fields as needed.
      ...(role === "candidate" && {
        profile: {
          create: {
            fullName: name,
            phone: phone || "",
            skills: [], // initialize with an empty array or provided skills
            gender: "other",
          },
        },
      }),
      // If recruiter, create a recruiter record.
      ...(role === "recruiter" && {
        recruiter: {
          create: {
            companyName: companyName || "",
            // Add any other recruiter-specific default fields here.
          },
        },
      }),
    },
  });

  return NextResponse.json(user, { status: 201 });
}
