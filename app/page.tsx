import Link from "next/link";
import { Plus } from "lucide-react";
import { adminDb } from "@/lib/supabase-admin";
import { SITE_CONTENT_ID } from "@/lib/site-content";
import AdminShell from "@/components/AdminShell";
import { Button } from "@/components/ui/button";
import DashboardClient from "./DashboardClient";

export const dynamic = "force-dynamic";

async function getProducts() {
  const { data } = await adminDb
    .from("products")
    .select("id, title, category_id, price, original_price, in_stock, image_url, is_featured, on_discount, discount_price, has_sizes")
    .order("title", { ascending: true });
  return data || [];
}

async function getCategories() {
  const { data } = await adminDb
    .from("categories")
    .select("id, name")
    .neq("id", SITE_CONTENT_ID)
    .order("name", { ascending: true });
  return data || [];
}

export default async function DashboardPage() {
  const [products, categories] = await Promise.all([getProducts(), getCategories()]);

  return (
    <AdminShell
      title="Products"
      subtitle={`Your live catalog — ${products.length} pieces. Edit prices, stock, photos and details; changes appear on the storefront instantly.`}
      actions={
        <Button size="sm" asChild>
          <Link href="/products/new">
            <Plus className="h-4 w-4" />
            Add product
          </Link>
        </Button>
      }
    >
      <DashboardClient initialProducts={products} categories={categories} />
    </AdminShell>
  );
}
