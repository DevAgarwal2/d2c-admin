"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Plus, Play, Edit, Trash2, Eye, EyeOff, Youtube, Instagram, ImageIcon } from "lucide-react";
import { toast } from "sonner";

type Video = {
  id: string;
  title: string;
  description: string | null;
  video_url: string;
  thumbnail_url: string | null;
  display_order: number;
  is_active: boolean;
  created_at: string;
};

export default function VideosClient({ initialVideos }: { initialVideos: Video[] }) {
  const [videos, setVideos] = useState(initialVideos);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this story?")) return;
    
    setDeletingId(id);
    try {
      const response = await fetch(`/api/videos/${id}`, {
        method: "DELETE",
      });
      
      if (response.ok) {
        setVideos(videos.filter((v) => v.id !== id));
        toast.success("Story deleted successfully");
      } else {
        toast.error("Failed to delete story");
      }
    } catch (error) {
      toast.error("An error occurred while deleting");
    } finally {
      setDeletingId(null);
    }
  };

  const handleToggleActive = async (id: string, currentStatus: boolean) => {
    try {
      const response = await fetch(`/api/videos/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_active: !currentStatus }),
      });
      
      if (response.ok) {
        setVideos(videos.map((v) => 
          v.id === id ? { ...v, is_active: !currentStatus } : v
        ));
        toast.success(currentStatus ? "Story hidden" : "Story is now visible");
      } else {
        toast.error("Failed to update story");
      }
    } catch (error) {
      toast.error("An error occurred");
    }
  };

  const getYouTubeThumbnail = (url: string) => {
    // Extract video ID from YouTube URL
    const match = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\s?]+)/);
    if (match) {
      return `https://img.youtube.com/vi/${match[1]}/mqdefault.jpg`;
    }
    return null;
  };

  const getVideoSource = (url: string) => {
    if (url.includes("youtube") || url.includes("youtu.be")) return "youtube";
    if (url.includes("instagram")) return "instagram";
    return "imagekit";
  };

  const getSourceIcon = (source: string) => {
    switch (source) {
      case "youtube":
        return <Youtube className="h-3 w-3" />;
      case "instagram":
        return <Instagram className="h-3 w-3" />;
      default:
        return <ImageIcon className="h-3 w-3" />;
    }
  };

  const getSourceLabel = (source: string) => {
    switch (source) {
      case "youtube":
        return "YouTube";
      case "instagram":
        return "Instagram";
      default:
        return "Direct";
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h2 className="font-display text-3xl leading-none">All reels</h2>
        <p className="mt-1.5 text-sm text-ink/60">
          {videos.length} {videos.length === 1 ? "video" : "videos"} — toggle visibility, edit details or remove.
        </p>
      </div>

      {videos.length === 0 ? (
        <div className="bg-cream-soft rounded-[2px] border border-ink/15  p-12 text-center">
          <div className="w-16 h-16 bg-sand/50 rounded-full flex items-center justify-center mx-auto mb-4">
            <Play className="h-8 w-8 text-ink/45" />
          </div>
          <h3 className="text-lg font-medium text-ink mb-2">No stories yet</h3>
          <p className="text-ink/60 text-sm mb-4">Add your first artisan story to showcase your craftsmanship.</p>
          <Button asChild>
            <Link href="/videos/new">
              <Plus className="h-4 w-4 mr-2" /> Add Video
            </Link>
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {videos.map((video, index) => {
            const thumbnail = video.thumbnail_url || getYouTubeThumbnail(video.video_url);
            const source = getVideoSource(video.video_url);
            
            return (
              <div 
                key={video.id} 
                className={`bg-cream-soft rounded-[2px] border  overflow-hidden transition-all ${
                  video.is_active ? 'border-ink/15' : 'border-ink/15 opacity-60'
                }`}
              >
                {/* Thumbnail */}
                <div className="relative aspect-video bg-sand/50 overflow-hidden group">
                  {thumbnail ? (
                    <img 
                      src={thumbnail} 
                      alt={video.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Play className="h-12 w-12 text-ink/25" />
                    </div>
                  )}
                  
                  {/* Play overlay */}
                  <a 
                    href={video.video_url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <div className="w-14 h-14 bg-cream-soft rounded-full flex items-center justify-center ">
                      <Play className="h-6 w-6 text-ink ml-1" />
                    </div>
                  </a>

                  {/* Source badge */}
                  <div className={`absolute top-2 left-2 flex items-center gap-1 text-cream text-xs px-2 py-1 rounded ${
                    source === 'youtube' ? 'bg-terracotta' : 
                    source === 'instagram' ? 'bg-gradient-to-r from-terracotta to-terracotta-deep' : 
                    'bg-stone-700'
                  }`}>
                    {getSourceIcon(source)}
                    <span>{getSourceLabel(source)}</span>
                  </div>

                  {/* Status badge */}
                  {!video.is_active && (
                    <div className="absolute top-2 right-2 bg-ink/80 text-cream text-xs px-2 py-1 rounded">
                      Hidden
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className="p-4">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <h3 className="font-semibold text-ink line-clamp-1">{video.title}</h3>
                    <span className="text-xs text-ink/45 font-mono shrink-0">#{index + 1}</span>
                  </div>
                  
                  {video.description && (
                    <p className="text-sm text-ink/60 line-clamp-2 mb-3">{video.description}</p>
                  )}

                  {/* Actions */}
                  <div className="flex items-center gap-2 pt-3 border-t border-ink/10">
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="h-8 px-2"
                      onClick={() => handleToggleActive(video.id, video.is_active)}
                    >
                      {video.is_active ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </Button>
                    
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="h-8 px-2"
                      asChild
                    >
                      <Link href={`/videos/${video.id}`}>
                        <Edit className="h-4 w-4" />
                      </Link>
                    </Button>

                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="h-8 px-2 text-terracotta hover:text-terracotta hover:bg-terracotta/10"
                      onClick={() => handleDelete(video.id)}
                      disabled={deletingId === video.id}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
