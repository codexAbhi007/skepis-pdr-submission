"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Image from "next/image";
import Link from "next/link";
import { Clock } from "lucide-react";

interface TaskCardProps {
  id: string;
  trackId: string;
  title: string;
  description: string;
  image?: string | null;
  deadline?: string | null;
}

function getTimeRemaining(deadline: string) {
  const diff = new Date(deadline).getTime() - Date.now();
  if (diff <= 0) return "Expired";
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  return `${days}d ${hours}h ${mins}m`;
}

export default function TaskCard({
  id,
  trackId,
  title,
  description,
  image,
  deadline,
}: TaskCardProps) {
  return (
    <Card className="w-full max-w-[360px] bg-card overflow-hidden">
      <CardContent className="p-0">
        <div className="relative h-44 bg-gradient-to-br from-slate-700/40 to-slate-900/60">
          {image ? (
            <Image
              src={image}
              alt={title}
              fill
              className="object-cover"
              sizes="360px"
            />
          ) : (
            <div className="flex items-center justify-center h-full">
              <span className="text-3xl text-muted-foreground/20 font-bold">
                {title}
              </span>
            </div>
          )}
          {deadline && (
            <Badge
              variant="secondary"
              className="absolute bottom-3 right-3 gap-1"
            >
              <Clock className="h-3 w-3" />
              {getTimeRemaining(deadline)}
            </Badge>
          )}
        </div>

        <div className="p-4 space-y-3">
          <h3 className="font-semibold text-lg md:text-xl">{title}</h3>
          <p className="text-sm md:text-base text-muted-foreground line-clamp-2">
            {description}
          </p>

          <Link href={`/${trackId}/${id}`}>
            <Button className="w-full bg-purple-600 hover:bg-purple-700 mt-2">
              View task
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
