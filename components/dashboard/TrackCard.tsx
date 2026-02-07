"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import Link from "next/link";

interface TrackCardProps {
  id: string;
  name: string;
  description: string;
  image?: string | null;
}

export default function TrackCard({
  id,
  name,
  description,
  image,
}: TrackCardProps) {
  return (
    <Card className="w-full max-w-[360px] bg-card overflow-hidden">
      <CardContent className="p-0">
        <div className="relative h-48 bg-gradient-to-br from-blue-600/20 to-purple-600/20">
          {image ? (
            <Image
              src={image}
              alt={name}
              fill
              className="object-cover"
              sizes="360px"
            />
          ) : (
            <div className="flex items-center justify-center h-full">
              <span className="text-4xl font-bold text-muted-foreground/30">
                {name}
              </span>
            </div>
          )}
        </div>

        <div className="p-4 space-y-3">
          <h3 className="font-semibold text-lg md:text-xl">{name}</h3>
          <p className="text-sm md:text-base text-muted-foreground line-clamp-2">
            {description}
          </p>

          <Link href={`/${id}`}>
            <Button className="w-full bg-purple-600 hover:bg-purple-700 mt-2">
              Visit track
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
