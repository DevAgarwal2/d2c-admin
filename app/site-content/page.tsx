import Link from "next/link";
import { adminDb } from "@/lib/supabase-admin";
import { getSiteContent } from "@/lib/site-data";
import { SITE_CONTENT_ID } from "@/lib/site-content";
import AdminShell from "@/components/AdminShell";
import { Button } from "@/components/ui/button";
import { ExternalLink } from "lucide-react";
import SiteContentClient from "./SiteContentClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Site Content | Shreeyam Admin",
};

async function getProducts() {
  const { data } = await adminDb
    .from("products")
    .select("id, title, image_url")
    .neq("id", SITE_CONTENT_ID)
    .order("title", { ascending: true });
  return data || [];
}

export default async function SiteContentPage() {
  const [content, products] = await Promise.all([getSiteContent(), getProducts()]);

  return (
    <AdminShell
      title="Site Content"
      subtitle="Edit the words, images and contact details shown on the storefront. Changes go live as soon as you save."
      actions={
        <Button variant="outline" size="sm" asChild>
          <a href={process.env.NEXT_PUBLIC_STOREFRONT_URL || "https://www.shreeyamhandicraft.com"} target="_blank" rel="noopener noreferrer">
            <ExternalLink className="h-4 w-4" />
            View storefront
          </a>
        </Button>
      }
    >
      <SiteContentClient initialContent={content} products={products} />
      <div className="mt-6 text-sm text-ink/60">
        Looking for product listings, collections or reels?{" "}
        <Link href="/" className="font-semibold text-terracotta underline underline-offset-4">
          Manage products
        </Link>{" "}
        ·{" "}
        <Link href="/categories" className="font-semibold text-terracotta underline underline-offset-4">
          Manage collections
        </Link>
      </div>
    </AdminShell>
  );
}
