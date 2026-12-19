"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Plus, Search, Star, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Product = {
  id: string;
  title: string;
  category_id: string;
  price: number;
  original_price?: number | null;
  in_stock: boolean;
  image_url: string;
  is_featured?: boolean;
  on_discount?: boolean;
  discount_price?: number | null;
  has_sizes?: boolean;
  categories?: { name?: string | null } | null;
};

type Category = { id: string; name: string };

const selectClass =
  "h-10 rounded-[2px] border border-ink/20 bg-cream-soft px-3 text-sm text-ink focus-visible:border-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brass/35";

export default function DashboardClient({
  initialProducts,
  categories,
}: {
  initialProducts: Product[];
  categories: Category[];
}) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<"all" | "in" | "out">("all");
  const [category, setCategory] = useState("all");

  const stats = useMemo(() => {
    const total = initialProducts.length;
    const inStock = initialProducts.filter((p) => p.in_stock).length;
    const featured = initialProducts.filter((p) => p.is_featured).length;
    return { total, inStock, outOfStock: total - inStock, featured };
  }, [initialProducts]);

  const products = useMemo(() => {
    const q = search.trim().toLowerCase();
    return initialProducts.filter((product) => {
      if (q && !product.title.toLowerCase().includes(q)) return false;
      if (status === "in" && !product.in_stock) return false;
      if (status === "out" && product.in_stock) return false;
      if (category !== "all" && product.category_id !== category) return false;
      return true;
    });
  }, [initialProducts, search, status, category]);

  const categoryName = (product: Product) =>
    product.categories?.name?.trim() || categories.find((c) => c.id === product.category_id)?.name || product.category_id;

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-2 gap-px border border-ink/15 bg-ink/10 lg:grid-cols-4">
        {[
          { label: "Total pieces", value: stats.total },
          { label: "In stock", value: stats.inStock },
          { label: "Out of stock", value: stats.outOfStock },
          { label: "On homepage", value: stats.featured },
        ].map((stat) => (
          <div key={stat.label} className="bg-cream-soft px-4 py-4 sm:px-5 sm:py-5">
            <p className="font-display text-[2.1rem] leading-none text-ink sm:text-[2.5rem]">{stat.value}</p>
            <p className="mt-1 text-[0.68rem] font-bold uppercase tracking-[0.15em] text-ink/55">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 border border-ink/15 bg-cream-soft p-4 lg:flex-row lg:items-center">
        <div className="relative min-w-0 flex-1">
          <label htmlFor="admin-product-search" className="sr-only">Search products</label>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/40" />
          <Input
            id="admin-product-search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by product name…"
            className="pl-9 pr-9"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="absolute right-2 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center text-ink/45 hover:text-terracotta"
              aria-label="Clear search"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <label htmlFor="admin-status" className="sr-only">Stock status</label>
          <select
            id="admin-status"
            value={status}
            onChange={(event) => setStatus(event.target.value as "all" | "in" | "out")}
            className={selectClass}
          >
            <option value="all">All stock</option>
            <option value="in">In stock</option>
            <option value="out">Out of stock</option>
          </select>
          <label htmlFor="admin-category" className="sr-only">Collection</label>
          <select
            id="admin-category"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            className={selectClass}
          >
            <option value="all">All collections</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <p className="text-xs font-medium text-ink/55 lg:ml-2 lg:shrink-0" role="status" aria-live="polite">
          Showing {products.length} of {initialProducts.length}
        </p>
      </div>

      {products.length === 0 ? (
        <div className="border border-dashed border-ink/25 bg-cream-soft px-6 py-14 text-center">
          <h2 className="font-display text-3xl leading-none">No products match</h2>
          <p className="mx-auto mt-2 max-w-sm text-sm text-ink/60">
            Try a different search or clear the filters to see the full catalog.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setSearch("");
                setStatus("all");
                setCategory("all");
              }}
            >
              Clear filters
            </Button>
            <Button size="sm" asChild>
              <Link href="/products/new">
                <Plus className="h-4 w-4" /> Add product
              </Link>
            </Button>
          </div>
        </div>
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden overflow-hidden border border-ink/15 bg-cream-soft md:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-ink/10 bg-sand/35">
                <tr className="text-[0.62rem] font-bold uppercase tracking-[0.14em] text-ink/55">
                  <th className="px-4 py-3 font-bold">Product</th>
                  <th className="px-4 py-3 font-bold">Collection</th>
                  <th className="px-4 py-3 font-bold">Price</th>
                  <th className="px-4 py-3 font-bold">Stock</th>
                  <th className="px-4 py-3 text-right font-bold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/10">
                {products.map((product) => (
                  <tr key={product.id} className="align-middle transition-colors hover:bg-sand/25">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="relative h-12 w-12 shrink-0 overflow-hidden border border-ink/10 bg-sand/50">
                          {product.image_url ? (
                            <Image src={product.image_url} alt="" fill sizes="48px" className="object-cover" />
                          ) : (
                            <div className="flex h-full items-center justify-center text-[10px] text-ink/40">No img</div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-ink">{product.title}</p>
                          <p className="flex items-center gap-2 text-xs text-ink/45">
                            {product.is_featured && (
                              <span className="inline-flex items-center gap-1 text-brass-deep">
                                <Star className="h-3 w-3 fill-current" /> Homepage
                              </span>
                            )}
                            {product.has_sizes && <span>Multiple sizes</span>}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-ink/65">{categoryName(product)}</td>
                    <td className="px-4 py-3">
                      <span className="font-semibold text-ink">
                        ₹{Number(product.price || 0).toLocaleString("en-IN")}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center px-2 py-1 text-[0.64rem] font-bold uppercase tracking-[0.1em] ${
                          product.in_stock
                            ? "bg-forest/10 text-forest"
                            : "bg-terracotta/10 text-terracotta"
                        }`}
                      >
                        {product.in_stock ? "In stock" : "Out of stock"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Button variant="outline" size="sm" asChild>
                        <Link href={`/products/${product.id}`}>Edit</Link>
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="space-y-3 md:hidden">
            {products.map((product) => (
              <div key={product.id} className="border border-ink/15 bg-cream-soft p-3">
                <div className="flex items-start gap-3">
                  <div className="relative h-16 w-14 shrink-0 overflow-hidden border border-ink/10 bg-sand/50">
                    {product.image_url ? (
                      <Image src={product.image_url} alt="" fill sizes="64px" className="object-cover" />
                    ) : (
                      <div className="flex h-full items-center justify-center text-[10px] text-ink/40">No img</div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold leading-snug text-ink">{product.title}</p>
                    <p className="mt-0.5 text-xs text-ink/55">{categoryName(product)}</p>
                    <p className="mt-1 text-sm font-bold text-ink">
                      ₹{Number(product.price || 0).toLocaleString("en-IN")}
                    </p>
                  </div>
                </div>
                <div className="mt-3 flex items-center justify-between gap-2 border-t border-ink/10 pt-3">
                  <span
                    className={`inline-flex items-center px-2 py-1 text-[0.62rem] font-bold uppercase tracking-[0.1em] ${
                      product.in_stock
                        ? "bg-forest/10 text-forest"
                        : "bg-terracotta/10 text-terracotta"
                    }`}
                  >
                    {product.in_stock ? "In stock" : "Out of stock"}
                  </span>
                  <Button variant="outline" size="sm" asChild>
                    <Link href={`/products/${product.id}`}>Edit product</Link>
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
