import { db } from "@/lib/db";
import { submission, task } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";
import { getSession } from "@/lib/auth-server";
import { NextResponse } from "next/server";
import crypto from "crypto";

// Get user's submissions
export async function GET(request: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const taskId = searchParams.get("taskId");

    if (taskId) {
      const submissions = await db
        .select()
        .from(submission)
        .where(
          and(
            eq(submission.userId, session.user.id),
            eq(submission.taskId, taskId),
          ),
        );
      return NextResponse.json(submissions);
    }

    const submissions = await db
      .select({
        id: submission.id,
        taskId: submission.taskId,
        githubLink: submission.githubLink,
        kaggleLink: submission.kaggleLink,
        websiteLink: submission.websiteLink,
        status: submission.status,
        adminNote: submission.adminNote,
        createdAt: submission.createdAt,
        taskTitle: task.title,
      })
      .from(submission)
      .innerJoin(task, eq(submission.taskId, task.id))
      .where(eq(submission.userId, session.user.id));

    return NextResponse.json(submissions);
  } catch (error) {
    console.error("Error fetching submissions:", error);
    return NextResponse.json(
      { error: "Failed to fetch submissions" },
      { status: 500 },
    );
  }
}

// Create a submission
export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { taskId, githubLink, kaggleLink, websiteLink } =
      await request.json();

    // Check if already submitted
    const existing = await db
      .select()
      .from(submission)
      .where(
        and(
          eq(submission.userId, session.user.id),
          eq(submission.taskId, taskId),
        ),
      );

    if (existing.length > 0) {
      return NextResponse.json(
        { error: "You have already submitted this task" },
        { status: 400 },
      );
    }

    const [newSubmission] = await db
      .insert(submission)
      .values({
        id: crypto.randomUUID(),
        userId: session.user.id,
        taskId,
        githubLink,
        kaggleLink: kaggleLink || null,
        websiteLink: websiteLink || null,
        status: "under_review",
      })
      .returning();

    return NextResponse.json(newSubmission);
  } catch (error) {
    console.error("Error creating submission:", error);
    return NextResponse.json(
      { error: "Failed to create submission" },
      { status: 500 },
    );
  }
}
