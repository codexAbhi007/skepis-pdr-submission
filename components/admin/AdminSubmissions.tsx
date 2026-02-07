"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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
import { Check, X, ExternalLink } from "lucide-react";

interface Submission {
  id: string;
  userId: string;
  taskId: string;
  githubLink: string;
  kaggleLink: string | null;
  websiteLink: string | null;
  status: string;
  adminNote: string | null;
  createdAt: string;
  userName: string;
  userEmail: string;
  taskTitle: string;
  trackName: string;
}

export default function AdminSubmissions() {
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);
  const [reviewDialogId, setReviewDialogId] = useState<string | null>(null);

  const fetchSubmissions = async () => {
    try {
      const res = await fetch("/api/admin/submissions");
      const data = await res.json();
      setSubmissions(data);
    } catch {
      toast.error("Failed to fetch submissions");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubmissions();
  }, []);

  if (loading) {
    return <p className="text-muted-foreground">Loading submissions...</p>;
  }

  const pendingSubs = submissions.filter((s) => s.status === "under_review");
  const processedSubs = submissions.filter((s) => s.status !== "under_review");

  return (
    <div className="space-y-6">
      <h2 className="text-lg md:text-xl font-semibold">
        Pending Submissions ({pendingSubs.length})
      </h2>

      {pendingSubs.length === 0 ? (
        <p className="text-muted-foreground text-sm">No pending submissions.</p>
      ) : (
        <div className="space-y-3">
          {pendingSubs.map((sub) => (
            <SubmissionCard
              key={sub.id}
              submission={sub}
              onReview={() => setReviewDialogId(sub.id)}
            />
          ))}
        </div>
      )}

      {processedSubs.length > 0 && (
        <>
          <h2 className="text-lg md:text-xl font-semibold mt-8">
            Processed ({processedSubs.length})
          </h2>
          <div className="space-y-3">
            {processedSubs.map((sub) => (
              <SubmissionCard
                key={sub.id}
                submission={sub}
                onReview={() => setReviewDialogId(sub.id)}
              />
            ))}
          </div>
        </>
      )}

      {/* Review dialog */}
      {reviewDialogId && (
        <ReviewDialog
          submission={submissions.find((s) => s.id === reviewDialogId)!}
          onClose={() => setReviewDialogId(null)}
          onUpdated={fetchSubmissions}
        />
      )}
    </div>
  );
}

// ── Submission Card ─────────────────────────────────────────────────────────

function SubmissionCard({
  submission,
  onReview,
}: {
  submission: Submission;
  onReview: () => void;
}) {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <p className="font-medium">{submission.userName}</p>
            <p className="text-sm text-muted-foreground">
              {submission.userEmail}
            </p>
            <p className="text-sm text-muted-foreground">
              <strong>{submission.trackName}</strong> → {submission.taskTitle}
            </p>
            <div className="flex gap-3 mt-2">
              <a
                href={submission.githubLink}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-accent hover:underline flex items-center gap-1"
              >
                <ExternalLink className="h-3 w-3" />
                GitHub
              </a>
              {submission.kaggleLink && (
                <a
                  href={submission.kaggleLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-accent hover:underline flex items-center gap-1"
                >
                  <ExternalLink className="h-3 w-3" />
                  Kaggle
                </a>
              )}
              {submission.websiteLink && (
                <a
                  href={submission.websiteLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-accent hover:underline flex items-center gap-1"
                >
                  <ExternalLink className="h-3 w-3" />
                  Website
                </a>
              )}
            </div>
            {submission.adminNote && (
              <p className="text-xs text-muted-foreground mt-2 italic">
                Note: {submission.adminNote}
              </p>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Badge
              variant={
                submission.status === "accepted"
                  ? "default"
                  : submission.status === "rejected"
                    ? "destructive"
                    : "secondary"
              }
            >
              {submission.status.replace("_", " ")}
            </Badge>
            <Button size="sm" variant="outline" onClick={onReview}>
              Review
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// ── Review Dialog ───────────────────────────────────────────────────────────

function ReviewDialog({
  submission,
  onClose,
  onUpdated,
}: {
  submission: Submission;
  onClose: () => void;
  onUpdated: () => void;
}) {
  const [adminNote, setAdminNote] = useState(submission.adminNote || "");
  const [submitting, setSubmitting] = useState(false);

  const handleReview = async (status: "accepted" | "rejected") => {
    setSubmitting(true);
    try {
      const res = await fetch("/api/admin/submissions", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          submissionId: submission.id,
          status,
          adminNote: adminNote || null,
        }),
      });

      if (!res.ok) {
        toast.error("Failed to update submission");
        return;
      }

      toast.success(`Submission ${status}!`);
      onClose();
      onUpdated();
    } catch {
      toast.error("Failed to update");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Review Submission</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <p className="font-medium">{submission.userName}</p>
            <p className="text-sm text-muted-foreground">
              {submission.trackName} → {submission.taskTitle}
            </p>
          </div>

          <div className="space-y-2">
            <Label>Links</Label>
            <div className="space-y-1 text-sm">
              <a
                href={submission.githubLink}
                target="_blank"
                rel="noopener noreferrer"
                className="text-accent hover:underline block"
              >
                GitHub: {submission.githubLink}
              </a>
              {submission.kaggleLink && (
                <a
                  href={submission.kaggleLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-accent hover:underline block"
                >
                  Kaggle: {submission.kaggleLink}
                </a>
              )}
              {submission.websiteLink && (
                <a
                  href={submission.websiteLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-accent hover:underline block"
                >
                  Website: {submission.websiteLink}
                </a>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label>Admin Note (optional)</Label>
            <Textarea
              value={adminNote}
              onChange={(e) => setAdminNote(e.target.value)}
              placeholder="Add a note for the student..."
              rows={3}
            />
          </div>

          <div className="flex gap-2">
            <Button
              className="flex-1 gap-1"
              onClick={() => handleReview("accepted")}
              disabled={submitting}
            >
              <Check className="h-4 w-4" /> Accept
            </Button>
            <Button
              className="flex-1 gap-1"
              variant="destructive"
              onClick={() => handleReview("rejected")}
              disabled={submitting}
            >
              <X className="h-4 w-4" /> Reject
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
