"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  trackSchema,
  taskSchema,
  type TrackFormData,
  type TaskFormData,
} from "@/lib/validations";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { Plus, Trash2 } from "lucide-react";

interface Track {
  id: string;
  name: string;
  description: string;
  image: string | null;
}

interface Task {
  id: string;
  trackId: string;
  title: string;
  description: string;
  steps: string | null;
  image: string | null;
  deadline: string | null;
}

interface AdminTracksProps {
  onRefresh: () => void;
}

export default function AdminTracks({ onRefresh }: AdminTracksProps) {
  const [tracks, setTracks] = useState<Track[]>([]);
  const [tasks, setTasks] = useState<Record<string, Task[]>>({});
  const [loading, setLoading] = useState(true);
  const [createTrackOpen, setCreateTrackOpen] = useState(false);
  const [createTaskOpen, setCreateTaskOpen] = useState<string | null>(null);

  const fetchTracks = async () => {
    try {
      const res = await fetch("/api/admin/tracks");
      const data = await res.json();
      setTracks(data);

      // Fetch tasks for each track
      const taskPromises = data.map(async (t: Track) => {
        const tasksRes = await fetch(`/api/tracks/${t.id}/tasks`);
        const tasksData = await tasksRes.json();
        return { trackId: t.id, tasks: tasksData };
      });

      const allTasks = await Promise.all(taskPromises);
      const taskMap: Record<string, Task[]> = {};
      allTasks.forEach(({ trackId, tasks: trackTasks }) => {
        taskMap[trackId] = trackTasks;
      });
      setTasks(taskMap);
    } catch {
      toast.error("Failed to fetch tracks");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTracks();
  }, []);

  const handleDeleteTrack = async (trackId: string) => {
    if (!confirm("Are you sure? This will delete all tasks in this track."))
      return;

    try {
      const res = await fetch("/api/admin/tracks", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ trackId }),
      });

      if (!res.ok) {
        toast.error("Failed to delete track");
        return;
      }

      toast.success("Track deleted!");
      fetchTracks();
      onRefresh();
    } catch {
      toast.error("Failed to delete track");
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    if (!confirm("Are you sure you want to delete this task?")) return;

    try {
      const res = await fetch("/api/admin/tasks", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ taskId }),
      });

      if (!res.ok) {
        toast.error("Failed to delete task");
        return;
      }

      toast.success("Task deleted!");
      fetchTracks();
    } catch {
      toast.error("Failed to delete task");
    }
  };

  if (loading) {
    return <p className="text-muted-foreground">Loading tracks...</p>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg md:text-xl font-semibold">
          Tracks ({tracks.length})
        </h2>
        <Button onClick={() => setCreateTrackOpen(true)} className="gap-2">
          <Plus className="h-4 w-4" />
          Add Track
        </Button>
      </div>

      {tracks.map((track) => (
        <Card key={track.id}>
          <CardContent className="p-4 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold">{track.name}</h3>
                <p className="text-sm text-muted-foreground">
                  {track.description}
                </p>
              </div>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setCreateTaskOpen(track.id)}
                  className="gap-1"
                >
                  <Plus className="h-3 w-3" /> Add Task
                </Button>
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={() => handleDeleteTrack(track.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Tasks for this track */}
            {tasks[track.id]?.length > 0 && (
              <div className="ml-4 border-l-2 border-border pl-4 space-y-2">
                {tasks[track.id].map((t) => (
                  <div
                    key={t.id}
                    className="flex items-center justify-between py-2"
                  >
                    <div>
                      <p className="font-medium text-sm">{t.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {t.description.slice(0, 80)}...
                      </p>
                    </div>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleDeleteTask(t.id)}
                    >
                      <Trash2 className="h-3 w-3 text-destructive" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      ))}

      {/* Create Track Dialog */}
      <CreateTrackDialog
        open={createTrackOpen}
        onOpenChange={setCreateTrackOpen}
        onCreated={fetchTracks}
      />

      {/* Create Task Dialog */}
      <CreateTaskDialog
        trackId={createTaskOpen}
        onOpenChange={() => setCreateTaskOpen(null)}
        onCreated={fetchTracks}
      />
    </div>
  );
}

// ── Create Track Dialog ─────────────────────────────────────────────────────

function CreateTrackDialog({
  open,
  onOpenChange,
  onCreated,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated: () => void;
}) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<TrackFormData>({
    resolver: zodResolver(trackSchema),
  });

  const onSubmit = async (data: TrackFormData) => {
    try {
      const res = await fetch("/api/admin/tracks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        toast.error("Failed to create track");
        return;
      }

      toast.success("Track created!");
      reset();
      onOpenChange(false);
      onCreated();
    } catch {
      toast.error("Failed to create track");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create Track</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label>Name</Label>
            <Input placeholder="Web Dev" {...register("name")} />
            {errors.name && (
              <p className="text-sm text-destructive">{errors.name.message}</p>
            )}
          </div>
          <div className="space-y-2">
            <Label>Description</Label>
            <Textarea
              placeholder="Learn MERN stack while doing fun projects"
              {...register("description")}
            />
            {errors.description && (
              <p className="text-sm text-destructive">
                {errors.description.message}
              </p>
            )}
          </div>
          <div className="space-y-2">
            <Label>Image URL (optional)</Label>
            <Input placeholder="https://..." {...register("image")} />
          </div>
          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? "Creating..." : "Create Track"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ── Create Task Dialog ──────────────────────────────────────────────────────

function CreateTaskDialog({
  trackId,
  onOpenChange,
  onCreated,
}: {
  trackId: string | null;
  onOpenChange: () => void;
  onCreated: () => void;
}) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<TaskFormData>({
    resolver: zodResolver(taskSchema),
  });

  const onSubmit = async (data: TaskFormData) => {
    if (!trackId) return;

    try {
      const res = await fetch("/api/admin/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, trackId }),
      });

      if (!res.ok) {
        toast.error("Failed to create task");
        return;
      }

      toast.success("Task created!");
      reset();
      onOpenChange();
      onCreated();
    } catch {
      toast.error("Failed to create task");
    }
  };

  return (
    <Dialog open={!!trackId} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create Task</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label>Title</Label>
            <Input placeholder="Funky Meme Page" {...register("title")} />
            {errors.title && (
              <p className="text-sm text-destructive">{errors.title.message}</p>
            )}
          </div>
          <div className="space-y-2">
            <Label>Description</Label>
            <Textarea
              placeholder="Create a simple funky meme website using HTML CSS (DEPLOYMENT MANDATORY)"
              {...register("description")}
            />
            {errors.description && (
              <p className="text-sm text-destructive">
                {errors.description.message}
              </p>
            )}
          </div>
          <div className="space-y-2">
            <Label>Steps (instructions for submission)</Label>
            <Textarea
              placeholder="STEPS&#10;1. Create Website&#10;2. Upload code to Github&#10;3. Use VERCEL for deployment"
              rows={5}
              {...register("steps")}
            />
          </div>
          <div className="space-y-2">
            <Label>Image URL (optional)</Label>
            <Input placeholder="https://..." {...register("image")} />
          </div>
          <div className="space-y-2">
            <Label>Deadline (optional)</Label>
            <Input type="datetime-local" {...register("deadline")} />
          </div>
          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? "Creating..." : "Create Task"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
