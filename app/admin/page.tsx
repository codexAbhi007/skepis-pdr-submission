"use client";

import { useEffect, useState, useCallback } from "react";
import { useSession } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import AdminTrackRequests from "@/components/admin/AdminTrackRequests";
import AdminTracks from "@/components/admin/AdminTracks";
import AdminSubmissions from "@/components/admin/AdminSubmissions";
import { Shield } from "lucide-react";

export default function AdminPage() {
  const { data: session, isPending } = useSession();
  const router = useRouter();
  const [refreshKey, setRefreshKey] = useState(0);

  const refresh = useCallback(() => {
    setRefreshKey((k) => k + 1);
  }, []);

  useEffect(() => {
    if (!isPending && (!session || session.user.role !== "admin")) {
      router.push("/dashboard");
    }
  }, [session, isPending, router]);

  if (isPending || !session || session.user.role !== "admin") {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  return (
    <main className="max-w-7xl mx-auto px-8 py-8">
      <div className="flex items-center gap-3 mb-8 justify-center">
        <Shield className="h-6 w-6 md:h-7 md:w-7 text-accent" />
        <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold">
          Admin Panel
        </h1>
      </div>

      <Tabs defaultValue="track-requests">
        <TabsList className="mb-6">
          <TabsTrigger value="track-requests">Track Requests</TabsTrigger>
          <TabsTrigger value="tracks">Tracks & Tasks</TabsTrigger>
          <TabsTrigger value="submissions">Submissions</TabsTrigger>
        </TabsList>

        <TabsContent value="track-requests">
          <AdminTrackRequests key={`tr-${refreshKey}`} />
        </TabsContent>

        <TabsContent value="tracks">
          <AdminTracks key={`tracks-${refreshKey}`} onRefresh={refresh} />
        </TabsContent>

        <TabsContent value="submissions">
          <AdminSubmissions key={`sub-${refreshKey}`} />
        </TabsContent>
      </Tabs>
    </main>
  );
}
