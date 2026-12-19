import { adminDb } from "@/lib/supabase-admin";
import { getSiteContent } from "@/lib/site-data";
import { SITE_CONTENT_ID } from "@/lib/site-content";
import CategoriesClient from "./CategoriesClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Collections | Shreeyam Admin",
};

async function getCategories() {
  const { data } = await adminDb
    .from("categories")
    .select("id, name, description, icon")
    .neq("id", SITE_CONTENT_ID)
    .order("id", { ascending: true });
  return data || [];
}

async function getProductCounts() {
  const { data } = await adminDb.from("products").select("category_id");
  const counts: Record<string, number> = {};
  (data || []).forEach((row: any) => {
    if (!row.category_id) return;
    counts[row.category_id] = (counts[row.category_id] || 0) + 1;
  });
  return counts;
}

export default async function CategoriesPage() {
  const [categories, content, counts] = await Promise.all([
    getCategories(),
    getSiteContent(),
    getProductCounts(),
  ]);

  return (
    <CategoriesClient
      initialCategories={categories}
      initialImages={content.categoryImages}
      productCounts={counts}
    />
  );
}
