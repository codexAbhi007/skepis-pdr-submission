import { db } from "@/lib/db";
import { track, task } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { getSession } from "@/lib/auth-server";
import { NextResponse } from "next/server";
import crypto from "crypto";

// Get all tracks (admin)
export async function GET() {
  try {
    const session = await getSession();
    if (!session || session.user.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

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

// Create a new track (admin only)
export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session || session.user.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { name, description, image } = await request.json();

    const [newTrack] = await db
      .insert(track)
      .values({
        id: crypto.randomUUID(),
        name,
        description,
        image: image || null,
      })
      .returning();

    return NextResponse.json(newTrack);
  } catch (error) {
    console.error("Error creating track:", error);
    return NextResponse.json(
      { error: "Failed to create track" },
      { status: 500 },
    );
  }
}

// Delete a track (admin only)
export async function DELETE(request: Request) {
  try {
    const session = await getSession();
    if (!session || session.user.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { trackId } = await request.json();

    // Delete associated tasks first
    await db.delete(task).where(eq(task.trackId, trackId));
    await db.delete(track).where(eq(track.id, trackId));

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting track:", error);
    return NextResponse.json(
      { error: "Failed to delete track" },
      { status: 500 },
    );
  }
}
