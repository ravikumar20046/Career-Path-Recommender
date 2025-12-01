import { NextRequest, NextResponse } from "next/server";

// In-memory storage (this will reset if the server restarts)
let linkedInData: any = null;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    linkedInData = body; // Store LinkedIn data in memory

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    console.error("Failed to process LinkedIn data:", error);
    return NextResponse.json(
      { error: "Failed to process data" },
      { status: 500 }
    );
  }
}

export async function GET() {
  // Return the stored LinkedIn data
  if (linkedInData) {
    return NextResponse.json(linkedInData, { status: 200 });
  } else {
    return NextResponse.json(
      { error: "No LinkedIn data available" },
      { status: 404 }
    );
  }
}
