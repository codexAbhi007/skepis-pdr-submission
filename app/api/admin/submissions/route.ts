import { db } from "@/lib/db";
import { submission, user, task, track } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { getSession } from "@/lib/auth-server";
import { NextResponse } from "next/server";

// Get all submissions (admin only)
export async function GET() {
  try {
    const session = await getSession();
    if (!session || session.user.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const submissions = await db
      .select({
        id: submission.id,
        userId: submission.userId,
        taskId: submission.taskId,
        githubLink: submission.githubLink,
        kaggleLink: submission.kaggleLink,
        websiteLink: submission.websiteLink,
        status: submission.status,
        adminNote: submission.adminNote,
        createdAt: submission.createdAt,
        userName: user.name,
        userEmail: user.email,
        taskTitle: task.title,
        trackName: track.name,
      })
      .from(submission)
      .innerJoin(user, eq(submission.userId, user.id))
      .innerJoin(task, eq(submission.taskId, task.id))
      .innerJoin(track, eq(task.trackId, track.id));

    return NextResponse.json(submissions);
  } catch (error) {
    console.error("Error fetching submissions:", error);
    return NextResponse.json(
      { error: "Failed to fetch submissions" },
      { status: 500 },
    );
  }
}

// Update submission status (admin only)
export async function PATCH(request: Request) {
  try {
    const session = await getSession();
    if (!session || session.user.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { submissionId, status, adminNote } = await request.json();

    const [updated] = await db
      .update(submission)
      .set({ status, adminNote: adminNote || null, updatedAt: new Date() })
      .where(eq(submission.id, submissionId))
      .returning();

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Error updating submission:", error);
    return NextResponse.json(
      { error: "Failed to update submission" },
      { status: 500 },
    );
  }
}
