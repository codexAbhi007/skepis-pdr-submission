"use client";

import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";

interface Track {
  id: string;
  name: string;
  description: string;
}

interface JoinTrackDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onTrackJoined: () => void;
}

export default function JoinTrackDialog({
  open,
  onOpenChange,
  onTrackJoined,
}: JoinTrackDialogProps) {
  const [tracks, setTracks] = useState<Track[]>([]);
  const [applying, setApplying] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      fetch("/api/tracks")
        .then((res) => res.json())
        .then(setTracks)
        .catch(() => toast.error("Failed to fetch tracks"));
    }
  }, [open]);

  const handleApply = async (trackId: string) => {
    setApplying(trackId);
    try {
      const res = await fetch("/api/track-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ trackId }),
      });

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error || "Failed to apply");
        return;
      }

      toast.success("Application submitted! Waiting for admin approval.");
      onTrackJoined();
      onOpenChange(false);
    } catch {
      toast.error("Failed to apply for track");
    } finally {
      setApplying(null);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Join a Track</DialogTitle>
          <DialogDescription>
            Please choose a track to join from the available options.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-1">
          {tracks.map((track, i) => (
            <div key={track.id}>
              <div className="flex items-center justify-between py-3">
                <span className="font-medium">{track.name}</span>
                <Button
                  size="sm"
                  onClick={() => handleApply(track.id)}
                  disabled={applying === track.id}
                >
                  {applying === track.id ? "Applying..." : "Apply"}
                </Button>
              </div>
              {i < tracks.length - 1 && <Separator />}
            </div>
          ))}

          {tracks.length === 0 && (
            <p className="text-center text-muted-foreground py-4">
              No tracks available at the moment.
            </p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
