import { adminDb } from "@/lib/supabase-admin";
import AdminShell from "@/components/AdminShell";
import CuratedFavoritesClient from "./CuratedFavoritesClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Curated Favourites | Shreeyam Admin",
};

async function getProducts() {
  const { data } = await adminDb
    .from("products")
    .select("id, title, category_id, price, in_stock, image_url, is_featured, featured_order")
    .order("title", { ascending: true });
  return data || [];
}

export default async function CuratedFavoritesPage() {
  const products = await getProducts();

  return (
    <AdminShell
      title="Curated favourites"
      subtitle="Pick and order up to 12 products for the homepage “Curated favourites” grid. The first 8 are shown on the homepage; all featured pieces power the curated sort on the shop page."
    >
      <CuratedFavoritesClient initialProducts={products} />
    </AdminShell>
  );
}
