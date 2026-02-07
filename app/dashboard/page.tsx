"use client";

import { useEffect, useState, useCallback } from "react";
import { useSession } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import TrackCard from "@/components/dashboard/TrackCard";
import JoinTrackDialog from "@/components/dashboard/JoinTrackDialog";
import SocialIcons from "@/components/landing/SocialIcons";

interface AcceptedTrack {
  id: string;
  trackId: string;
  trackName: string;
  trackDescription: string;
  trackImage: string | null;
  status: string;
}

export default function DashboardPage() {
  const { data: session, isPending } = useSession();
  const router = useRouter();
  const [joinOpen, setJoinOpen] = useState(false);
  const [acceptedTracks, setAcceptedTracks] = useState<AcceptedTrack[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchTracks = useCallback(async () => {
    try {
      const res = await fetch("/api/track-requests");
      const data = await res.json();
      setAcceptedTracks(
        data.filter((r: AcceptedTrack) => r.status === "accepted"),
      );
    } catch {
      console.error("Failed to fetch tracks");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isPending && !session) {
      router.push("/");
    }
  }, [session, isPending, router]);

  useEffect(() => {
    if (session) {
      fetchTracks();
    }
  }, [session, fetchTracks]);

  if (isPending || !session) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  return (
    <main className="max-w-7xl mx-auto px-8 py-8">
      {/* Header section */}
      <div className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold">
          <span className="text-accent">Welcome to</span>
          <br />
          <span className="">
            Project Dev Rush
          </span>
        </h1>
        <p className="text-muted-foreground mt-4 max-w-lg mx-auto text-base md:text-lg">
          Join the tracks of{" "}
          <strong className="text-foreground">your interests</strong> and learn
          by <strong className="text-foreground">doing projects</strong>
        </p>

        <div className="flex justify-center mt-4">
          <SocialIcons />
        </div>
      </div>

      {/* Your tracks */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl md:text-2xl font-semibold text-muted-foreground">
          Your tracks
        </h2>
        <Button onClick={() => setJoinOpen(true)}>Join track</Button>
      </div>

      {loading ? (
        <div className="text-center text-muted-foreground py-8">
          Loading tracks...
        </div>
      ) : acceptedTracks.length === 0 ? (
        <div className="text-center text-muted-foreground py-12 border border-dashed border-border rounded-lg">
          <p>No tracks to show.</p>
          <p className="text-sm mt-1">
            Click &quot;Join track&quot; to get started!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {acceptedTracks.map((t) => (
            <TrackCard
              key={t.id}
              id={t.trackId}
              name={t.trackName}
              description={t.trackDescription}
              image={t.trackImage}
            />
          ))}
        </div>
      )}

      <JoinTrackDialog
        open={joinOpen}
        onOpenChange={setJoinOpen}
        onTrackJoined={fetchTracks}
      />
    </main>
  );
}
