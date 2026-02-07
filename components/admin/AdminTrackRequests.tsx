"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Check, X } from "lucide-react";

interface TrackRequest {
  id: string;
  userId: string;
  trackId: string;
  status: string;
  createdAt: string;
  userName: string;
  userEmail: string;
  trackName: string;
}

export default function AdminTrackRequests() {
  const [requests, setRequests] = useState<TrackRequest[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchRequests = async () => {
    try {
      const res = await fetch("/api/admin/track-requests");
      const data = await res.json();
      setRequests(data);
    } catch {
      toast.error("Failed to fetch track requests");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleUpdate = async (requestId: string, status: string) => {
    try {
      const res = await fetch("/api/admin/track-requests", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ requestId, status }),
      });

      if (!res.ok) {
        toast.error("Failed to update request");
        return;
      }

      toast.success(`Request ${status}!`);
      fetchRequests();
    } catch {
      toast.error("Failed to update request");
    }
  };

  if (loading) {
    return <p className="text-muted-foreground">Loading requests...</p>;
  }

  const pendingRequests = requests.filter((r) => r.status === "pending");
  const processedRequests = requests.filter((r) => r.status !== "pending");

  return (
    <div className="space-y-6">
      <h2 className="text-lg md:text-xl font-semibold">
        Pending Requests ({pendingRequests.length})
      </h2>

      {pendingRequests.length === 0 ? (
        <p className="text-muted-foreground text-sm">No pending requests.</p>
      ) : (
        <div className="space-y-3">
          {pendingRequests.map((req) => (
            <Card key={req.id}>
              <CardContent className="flex items-center justify-between p-4">
                <div>
                  <p className="font-medium">{req.userName}</p>
                  <p className="text-sm text-muted-foreground">
                    {req.userEmail}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Track: <strong>{req.trackName}</strong>
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="default"
                    onClick={() => handleUpdate(req.id, "accepted")}
                    className="gap-1"
                  >
                    <Check className="h-4 w-4" /> Accept
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => handleUpdate(req.id, "rejected")}
                    className="gap-1"
                  >
                    <X className="h-4 w-4" /> Reject
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {processedRequests.length > 0 && (
        <>
          <h2 className="text-lg md:text-xl font-semibold mt-8">
            Processed ({processedRequests.length})
          </h2>
          <div className="space-y-3">
            {processedRequests.map((req) => (
              <Card key={req.id}>
                <CardContent className="flex items-center justify-between p-4">
                  <div>
                    <p className="font-medium">{req.userName}</p>
                    <p className="text-sm text-muted-foreground">
                      {req.userEmail} — {req.trackName}
                    </p>
                  </div>
                  <Badge
                    variant={
                      req.status === "accepted" ? "default" : "destructive"
                    }
                  >
                    {req.status}
                  </Badge>
                </CardContent>
              </Card>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
