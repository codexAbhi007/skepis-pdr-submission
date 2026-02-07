import { db } from "@/lib/db";
import { task } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { getSession } from "@/lib/auth-server";
import { NextResponse } from "next/server";
import crypto from "crypto";

// Create a new task (admin only)
export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session || session.user.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { trackId, title, description, steps, image, deadline } =
      await request.json();

    const [newTask] = await db
      .insert(task)
      .values({
        id: crypto.randomUUID(),
        trackId,
        title,
        description,
        steps: steps || null,
        image: image || null,
        deadline: deadline ? new Date(deadline) : null,
      })
      .returning();

    return NextResponse.json(newTask);
  } catch (error) {
    console.error("Error creating task:", error);
    return NextResponse.json(
      { error: "Failed to create task" },
      { status: 500 },
    );
  }
}

// Delete a task (admin only)
export async function DELETE(request: Request) {
  try {
    const session = await getSession();
    if (!session || session.user.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { taskId } = await request.json();

    await db.delete(task).where(eq(task.id, taskId));

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting task:", error);
    return NextResponse.json(
      { error: "Failed to delete task" },
      { status: 500 },
    );
  }
}
