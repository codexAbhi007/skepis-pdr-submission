import { db } from "@/lib/db";
import { trackRequest, track } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";
import { getSession } from "@/lib/auth-server";
import { NextResponse } from "next/server";
import crypto from "crypto";

// Get user's track requests
export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const requests = await db
      .select({
        id: trackRequest.id,
        trackId: trackRequest.trackId,
        status: trackRequest.status,
        createdAt: trackRequest.createdAt,
        trackName: track.name,
        trackDescription: track.description,
        trackImage: track.image,
      })
      .from(trackRequest)
      .innerJoin(track, eq(trackRequest.trackId, track.id))
      .where(eq(trackRequest.userId, session.user.id));

    return NextResponse.json(requests);
  } catch (error) {
    console.error("Error fetching track requests:", error);
    return NextResponse.json(
      { error: "Failed to fetch track requests" },
      { status: 500 },
    );
  }
}

// Apply to join a track
export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { trackId } = await request.json();

    // Check if already requested
    const existing = await db
      .select()
      .from(trackRequest)
      .where(
        and(
          eq(trackRequest.userId, session.user.id),
          eq(trackRequest.trackId, trackId),
        ),
      );

    if (existing.length > 0) {
      return NextResponse.json(
        { error: "You have already applied for this track" },
        { status: 400 },
      );
    }

    const [newRequest] = await db
      .insert(trackRequest)
      .values({
        id: crypto.randomUUID(),
        userId: session.user.id,
        trackId,
        status: "pending",
      })
      .returning();

    return NextResponse.json(newRequest);
  } catch (error) {
    console.error("Error creating track request:", error);
    return NextResponse.json(
      { error: "Failed to create track request" },
      { status: 500 },
    );
  }
}
