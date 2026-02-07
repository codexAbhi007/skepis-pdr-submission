"use client";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle, Clock, XCircle } from "lucide-react";

interface SubmissionStatusProps {
  status: string;
  adminNote?: string | null;
}

const statusConfig = {
  under_review: {
    label: "Under review",
    description: "Your submission is under review",
    icon: Clock,
    variant: "secondary" as const,
  },
  accepted: {
    label: "Accepted",
    description: "Your submission has been accepted",
    icon: CheckCircle,
    variant: "default" as const,
  },
  rejected: {
    label: "Rejected",
    description: "Your submission was not accepted",
    icon: XCircle,
    variant: "destructive" as const,
  },
};

export default function SubmissionStatus({
  status,
  adminNote,
}: SubmissionStatusProps) {
  const config =
    statusConfig[status as keyof typeof statusConfig] ||
    statusConfig.under_review;
  const Icon = config.icon;

  return (
    <Card className="mt-6">
      <CardContent className="p-6">
        <div className="flex items-center gap-3 mb-2">
          <Icon className="h-5 w-5" />
          <span className="font-semibold">{config.label}</span>
          <Badge variant={config.variant}>{config.label}</Badge>
        </div>
        <p className="text-muted-foreground text-sm">{config.description}</p>
        {adminNote && (
          <div className="mt-4 p-3 bg-muted rounded-lg">
            <p className="text-sm font-medium mb-1">Admin Note:</p>
            <p className="text-sm text-muted-foreground">{adminNote}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
