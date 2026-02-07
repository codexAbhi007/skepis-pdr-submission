import { db } from "@/lib/db";
import { trackRequest, user, track } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { getSession } from "@/lib/auth-server";
import { NextResponse } from "next/server";

// Get all track requests (admin only)
export async function GET() {
  try {
    const session = await getSession();
    if (!session || session.user.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const requests = await db
      .select({
        id: trackRequest.id,
        userId: trackRequest.userId,
        trackId: trackRequest.trackId,
        status: trackRequest.status,
        createdAt: trackRequest.createdAt,
        userName: user.name,
        userEmail: user.email,
        trackName: track.name,
      })
      .from(trackRequest)
      .innerJoin(user, eq(trackRequest.userId, user.id))
      .innerJoin(track, eq(trackRequest.trackId, track.id));

    return NextResponse.json(requests);
  } catch (error) {
    console.error("Error fetching track requests:", error);
    return NextResponse.json(
      { error: "Failed to fetch track requests" },
      { status: 500 },
    );
  }
}

// Update track request status (admin only)
export async function PATCH(request: Request) {
  try {
    const session = await getSession();
    if (!session || session.user.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { requestId, status } = await request.json();

    const [updated] = await db
      .update(trackRequest)
      .set({ status, updatedAt: new Date() })
      .where(eq(trackRequest.id, requestId))
      .returning();

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Error updating track request:", error);
    return NextResponse.json(
      { error: "Failed to update track request" },
      { status: 500 },
    );
  }
}
