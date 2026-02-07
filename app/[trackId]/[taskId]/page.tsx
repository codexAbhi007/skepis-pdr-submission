"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";
import { Badge } from "@/components/ui/badge";
import SubmissionForm from "@/components/submission/SubmissionForm";
import SubmissionStatus from "@/components/submission/SubmissionStatus";
import Image from "next/image";
import { Clock } from "lucide-react";

interface Task {
  id: string;
  trackId: string;
  title: string;
  description: string;
  steps: string | null;
  image: string | null;
  deadline: string | null;
}

interface Track {
  id: string;
  name: string;
}

interface Submission {
  id: string;
  status: string;
  adminNote: string | null;
  githubLink: string;
  kaggleLink: string | null;
  websiteLink: string | null;
}

function getTimeRemaining(deadline: string) {
  const diff = new Date(deadline).getTime() - Date.now();
  if (diff <= 0) return "Expired";
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  return `${days}d ${hours}h ${mins}m`;
}

export default function TaskSubmissionPage() {
  const { trackId, taskId } = useParams<{ trackId: string; taskId: string }>();
  const { data: session, isPending } = useSession();
  const router = useRouter();
  const [task, setTask] = useState<Task | null>(null);
  const [track, setTrack] = useState<Track | null>(null);
  const [submission, setSubmission] = useState<Submission | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchSubmission = useCallback(async () => {
    try {
      const res = await fetch(`/api/submissions?taskId=${taskId}`);
      const data = await res.json();
      if (data.length > 0) {
        setSubmission(data[0]);
      }
    } catch {
      console.error("Failed to fetch submission");
    }
  }, [taskId]);

  useEffect(() => {
    if (!isPending && !session) {
      router.push("/");
    }
  }, [session, isPending, router]);

  useEffect(() => {
    if (!trackId || !taskId) return;

    const fetchData = async () => {
      try {
        const [taskRes, tracksRes] = await Promise.all([
          fetch(`/api/tracks/${trackId}/tasks/${taskId}`),
          fetch("/api/tracks"),
        ]);

        const taskData = await taskRes.json();
        setTask(taskData);

        const allTracks = await tracksRes.json();
        const foundTrack = allTracks.find((t: Track) => t.id === trackId);
        setTrack(foundTrack || null);

        await fetchSubmission();
      } catch {
        console.error("Failed to fetch task data");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [trackId, taskId, fetchSubmission]);

  if (isPending || loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  if (!task) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <p className="text-muted-foreground">Task not found.</p>
      </div>
    );
  }

  return (
    <main className="max-w-4xl mx-auto px-8 py-8">
      {/* Task header */}
      <div className="flex flex-col md:flex-row gap-8 mb-8">
        <div className="relative w-full md:w-[400px] h-56 bg-gradient-to-br from-slate-700/40 to-slate-900/60 rounded-xl overflow-hidden flex-shrink-0">
          {task.image ? (
            <Image
              src={task.image}
              alt={task.title}
              fill
              className="object-cover"
              sizes="400px"
            />
          ) : (
            <div className="flex items-center justify-center h-full">
              <span className="text-3xl font-bold text-muted-foreground/20">
                {task.title}
              </span>
            </div>
          )}
          {task.deadline && (
            <Badge
              variant="secondary"
              className="absolute bottom-3 right-3 gap-1"
            >
              <Clock className="h-3 w-3" />
              {getTimeRemaining(task.deadline)}
            </Badge>
          )}
        </div>

        <div className="flex flex-col justify-center">
          {track && <Badge className="w-fit mb-2">{track.name}</Badge>}
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold">
            {task.title}
          </h1>
          <p className="text-muted-foreground mt-2 text-base md:text-lg">
            {task.description}
          </p>
        </div>
      </div>

      {/* Steps */}
      {task.steps && (
        <div className="mb-8 p-6 bg-card border border-border rounded-lg">
          <h2 className="font-semibold mb-3 text-sm md:text-base uppercase tracking-wide text-muted-foreground">
            Steps
          </h2>
          <pre className="whitespace-pre-wrap font-mono text-sm md:text-base leading-relaxed">
            {task.steps}
          </pre>
        </div>
      )}

      {/* Submission form or status */}
      {submission ? (
        <SubmissionStatus
          status={submission.status}
          adminNote={submission.adminNote}
        />
      ) : (
        <SubmissionForm taskId={taskId} onSubmitted={() => fetchSubmission()} />
      )}
    </main>
  );
}
