import Link from "next/link";
import { Plus } from "lucide-react";
import { adminDb } from "@/lib/supabase-admin";
import AdminShell from "@/components/AdminShell";
import { Button } from "@/components/ui/button";
import VideosClient from "./VideosClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Reels & Videos | Shreeyam Admin",
};

async function getVideos() {
  const { data } = await adminDb.from("videos").select("*").order("display_order", { ascending: true });
  return data || [];
}

export default async function VideosPage() {
  const videos = await getVideos();

  return (
    <AdminShell
      title="Reels & videos"
      subtitle="Instagram reels and short films shown on the homepage and the Craft in motion page."
      actions={
        <Button size="sm" asChild>
          <Link href="/videos/new">
            <Plus className="h-4 w-4" /> Add video
          </Link>
        </Button>
      }
    >
      <VideosClient initialVideos={videos} />
    </AdminShell>
  );
}
