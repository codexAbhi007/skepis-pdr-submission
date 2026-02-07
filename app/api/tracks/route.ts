import { db } from "@/lib/db";
import { track } from "@/lib/db/schema";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const tracks = await db.select().from(track);
    return NextResponse.json(tracks);
  } catch (error) {
    console.error("Error fetching tracks:", error);
    return NextResponse.json(
      { error: "Failed to fetch tracks" },
      { status: 500 },
    );
  }
}
