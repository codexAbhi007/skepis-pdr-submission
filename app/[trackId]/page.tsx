"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";
import TaskCard from "@/components/track/TaskCard";
import { Badge } from "@/components/ui/badge";
import Image from "next/image";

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
  image: string | null;
  deadline: string | null;
}

export default function TrackDetailPage() {
  const { trackId } = useParams<{ trackId: string }>();
  const { data: session, isPending } = useSession();
  const router = useRouter();
  const [track, setTrack] = useState<Track | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isPending && !session) {
      router.push("/");
    }
  }, [session, isPending, router]);

  useEffect(() => {
    if (!trackId) return;

    const fetchData = async () => {
      try {
        const [tracksRes, tasksRes] = await Promise.all([
          fetch("/api/tracks"),
          fetch(`/api/tracks/${trackId}/tasks`),
        ]);

        const allTracks = await tracksRes.json();
        const foundTrack = allTracks.find((t: Track) => t.id === trackId);
        setTrack(foundTrack || null);

        const tasksData = await tasksRes.json();
        setTasks(tasksData);
      } catch {
        console.error("Failed to fetch track data");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [trackId]);

  if (isPending || loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  if (!track) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <p className="text-muted-foreground">Track not found.</p>
      </div>
    );
  }

  return (
    <main className="max-w-7xl mx-auto px-8 py-8">
      {/* Track header */}
      <div className="flex flex-col md:flex-row gap-8 mb-12">
        <div className="relative w-full md:w-[400px] h-56 bg-gradient-to-br from-blue-600/20 to-purple-600/20 rounded-xl overflow-hidden flex-shrink-0">
          {track.image ? (
            <Image
              src={track.image}
              alt={track.name}
              fill
              className="object-cover"
              sizes="400px"
            />
          ) : (
            <div className="flex items-center justify-center h-full">
              <span className="text-4xl font-bold text-muted-foreground/20">
                {track.name}
              </span>
            </div>
          )}
        </div>
        <div className="flex flex-col justify-center">
          <Badge className="w-fit mb-2">{track.name}</Badge>
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold">
            {track.name}
          </h1>
          <p className="text-muted-foreground mt-2 text-base md:text-lg">
            {track.description}
          </p>
        </div>
      </div>

      {/* Tasks */}
      <h2 className="text-xl md:text-2xl font-semibold mb-6">Your tasks</h2>

      {tasks.length === 0 ? (
        <div className="text-center text-muted-foreground py-12 border border-dashed border-border rounded-lg">
          No tasks assigned yet. Check back later!
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {tasks.map((task) => (
            <TaskCard
              key={task.id}
              id={task.id}
              trackId={trackId}
              title={task.title}
              description={task.description}
              image={task.image}
              deadline={task.deadline}
            />
          ))}
        </div>
      )}
    </main>
  );
}
