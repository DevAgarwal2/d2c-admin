'use server';

import { cookies } from 'next/headers';
import { redirect } from "next/navigation";
import { adminDb } from "@/lib/supabase-admin";
import { mergeSiteContent, SITE_CONTENT_ID } from "@/lib/site-content";
import { getSiteContent, writeSiteContent } from "@/lib/site-data";

const ADMIN_EMAIL = process.env.EMAIL!;
const ADMIN_PASS = process.env.PASS!;

async function requireAdmin() {
  const cookieStore = await cookies();
  if (cookieStore.get("admin_auth")?.value !== "true") {
    throw new Error("Unauthorized");
  }
}

export async function login(formData: FormData) {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  if (email === ADMIN_EMAIL && password === ADMIN_PASS) {
    const cookieStore = await cookies();
    cookieStore.set("admin_auth", "true", { 
      httpOnly: true, 
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 // 1 day
    });
    redirect("/");
  } else {
    redirect("/login?error=invalid");
  }
}

export async function logout() {
  const cookieStore = await cookies();
  cookieStore.delete("admin_auth");
  redirect("/login");
}

export async function saveProduct(formData: FormData) {
  await requireAdmin();
  const id = formData.get("id") as string | null;
  const imageUrl = formData.get("image") as string;

  if (!imageUrl || imageUrl.trim() === "") {
    return { error: "missing_image" };
  }

  const imagesJson = formData.get("images") as string;
  const images = imagesJson ? JSON.parse(imagesJson) : [];

  const featuresJson = formData.get("features") as string;
  const features = featuresJson ? JSON.parse(featuresJson) : [];

  // Handle size variants (normalized so older rows without per-variant pricing save cleanly)
  const hasSizes = formData.get("has_sizes") === "on";
  const sizeVariantsJson = formData.get("size_variants") as string;
  const rawSizeVariants: {
    name?: string;
    size?: string;
    price?: number | string;
    original_price?: number | string;
    discount_price?: number | string;
    in_stock?: boolean;
    features?: string[];
  }[] = sizeVariantsJson ? JSON.parse(sizeVariantsJson) : [];

  const sizeVariants = rawSizeVariants.map((v) => {
    const price = Number(v.price) || 0;
    const originalPrice = Number(v.original_price) || 0;
    const discountPrice = Number(v.discount_price) || 0;
    const autoDiscountPercent =
      originalPrice > 0 && discountPrice > 0 && discountPrice < originalPrice
        ? Math.round(((originalPrice - discountPrice) / originalPrice) * 100)
        : 0;
    return {
      name: v.name ?? "",
      size: v.size ?? "",
      price,
      original_price: originalPrice,
      discount_price: discountPrice,
      discount_percent: autoDiscountPercent,
      in_stock: v.in_stock === true,
      features: Array.isArray(v.features) ? v.features : [],
    };
  });

  const onDiscount = formData.get("on_discount") === "on";
  const discountPrice = parseFloat(formData.get("discount_price") as string) || 0;
  const originalPriceForPercent = parseFloat(formData.get("originalPrice") as string) || 0;
  const autoDiscountPercent =
    onDiscount && originalPriceForPercent > 0 && discountPrice > 0 && discountPrice < originalPriceForPercent
      ? Math.round(((originalPriceForPercent - discountPrice) / originalPriceForPercent) * 100)
      : 0;

  const productData = {
    title: formData.get("title") as string,
    category_id: formData.get("category") as string,
    price: parseFloat(formData.get("price") as string) || 0,
    original_price: originalPriceForPercent,
    image_url: imageUrl,
    images: images,
    features: features,
    description: formData.get("description") as string,
    in_stock: hasSizes
      ? sizeVariants.some((v) => v.in_stock === true)
      : formData.get("in_stock") === "on",
    fast_delivery: formData.get("fast_delivery") === "on",
    rating: parseFloat(formData.get("rating") as string) || 5,
    reviews: parseInt(formData.get("reviews") as string) || 0,
    has_sizes: hasSizes,
    size_variants: hasSizes ? sizeVariants : [],
    on_discount: onDiscount,
    discount_price: onDiscount ? discountPrice : 0,
    discount_percent: autoDiscountPercent,
    delivery_charges_apply: formData.get("delivery_charges_apply") === "on",
    is_featured: formData.get("is_featured") === "on",
  };

  if (id) {
    await adminDb.from("products").update(productData).eq("id", id);
  } else {
    const newId = crypto.randomUUID();
    await adminDb.from("products").insert({ ...productData, id: newId });
  }

  return { success: true };
}

export async function deleteProduct(formData: FormData) {
  await requireAdmin();
  const id = formData.get("id") as string;
  
  if (!id) {
    throw new Error("Product ID is required");
  }
  
  await adminDb.from("products").delete().eq("id", id);
  
  // Return success - client handles redirect
  return { success: true };
}

async function updateCategoryImage(id: string, imageUrl: string) {
  const content = await getSiteContent();
  if (imageUrl && imageUrl.trim()) {
    content.categoryImages[id] = imageUrl.trim();
  } else {
    delete content.categoryImages[id];
  }
  await writeSiteContent(content);
}

export async function saveCategory(formData: FormData) {
  await requireAdmin();
  const name = (formData.get("name") as string) || "";
  const description = (formData.get("description") as string) || "";
  const imageUrl = (formData.get("image") as string) || "";

  if (!name || name.trim() === "") {
    return { error: "missing_name" };
  }

  const id = name.toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

  const { data: existingCategory } = await adminDb
    .from("categories")
    .select("id")
    .eq("id", id)
    .single();

  if (existingCategory || id === SITE_CONTENT_ID) {
    return { error: "duplicate_id" };
  }

  const { error } = await adminDb.from("categories").insert({
    id,
    name: name.trim(),
    description: description.trim(),
    icon: "",
  });

  if (error) {
    return { error: error.message };
  }

  if (imageUrl.trim()) await updateCategoryImage(id, imageUrl);
  return { success: true, id };
}

export async function updateCategoryDetails(formData: FormData) {
  await requireAdmin();
  const id = formData.get("id") as string;
  const name = (formData.get("name") as string) || "";
  const description = (formData.get("description") as string) || "";
  const imageUrl = (formData.get("image") as string) || "";

  if (!id) return { error: "missing_id" };
  if (!name || name.trim() === "") return { error: "missing_name" };

  const { error } = await adminDb
    .from("categories")
    .update({ name: name.trim(), description: description.trim() })
    .eq("id", id);

  if (error) return { error: error.message };

  await updateCategoryImage(id, imageUrl);
  return { success: true };
}

export async function deleteCategory(formData: FormData) {
  await requireAdmin();
  const id = formData.get("id") as string;

  if (!id) {
    throw new Error("Category ID is required");
  }

  await adminDb.from("categories").delete().eq("id", id);
  await updateCategoryImage(id, "");

  return { success: true };
}

export async function updateCategoryName(formData: FormData) {
  await requireAdmin();
  const id = formData.get("id") as string;
  const name = formData.get("name") as string;

  if (!id) {
    return { error: "Category ID is required" };
  }

  if (!name || name.trim() === "") {
    return { error: "missing_name" };
  }

  await adminDb.from("categories").update({ name: name.trim() }).eq("id", id);

  return { success: true };
}

export async function saveSiteContent(contentJson: string) {
  await requireAdmin();
  if (!contentJson) return { error: "missing_content" };
  try {
    const parsed = JSON.parse(contentJson);
    const content = mergeSiteContent(parsed);
    await writeSiteContent(content);
    return { success: true };
  } catch (error: any) {
    console.error("saveSiteContent error:", error);
    return { error: error?.message || "Unable to save content" };
  }
}

export async function saveFeedback(formData: FormData) {
  await requireAdmin();
  try {
    const id = formData.get("id") as string | null;
    const customerName = formData.get("customer_name") as string;
    const title = formData.get("title") as string;
    const description = formData.get("description") as string;
    const location = formData.get("location") as string;
    const stars = parseInt(formData.get("stars") as string) || 5;
    const imageUrl = formData.get("image") as string;

    console.log("Saving feedback:", { customerName, title, description, location, stars, imageUrl, id });

    if (!customerName || !title) {
      console.log("Missing required fields");
      return { error: "missing_fields" };
    }

    const feedbackData = {
      customer_name: customerName.trim(),
      title: title.trim(),
      description: description ? description.trim() : null,
      location: location ? location.trim() : null,
      stars,
      image_url: imageUrl && imageUrl.trim() ? imageUrl.trim() : null,
    };

    if (id) {
      console.log("Updating existing feedback:", id);
      const { error } = await adminDb.from("feedback").update(feedbackData).eq("id", id);
      if (error) {
        console.error("Update error:", error);
        return { error: error.message };
      }
    } else {
      const newId = 'feedback_' + crypto.randomUUID();
      console.log("Inserting new feedback:", newId);
      const { error } = await adminDb.from("feedback").insert({ ...feedbackData, id: newId });
      if (error) {
        console.error("Insert error:", error);
        return { error: error.message };
      }
    }

    console.log("Feedback saved successfully");
    return { success: true };
  } catch (err: any) {
    console.error("Save feedback error:", err);
    return { error: err.message || "Unknown error" };
  }
}

export async function deleteFeedback(formData: FormData) {
  await requireAdmin();
  const id = formData.get("id") as string;

  if (!id) {
    throw new Error("Feedback ID is required");
  }

  await adminDb.from("feedback").delete().eq("id", id);

  return { success: true };
}

export async function toggleFeatured(formData: FormData) {
  await requireAdmin();
  const id = formData.get("id") as string;
  const currentFeatured = formData.get("current_featured") === "true";

  if (!id) {
    return { error: "Product ID is required" };
  }

  if (!currentFeatured) {
    const { count } = await adminDb
      .from("products")
      .select("id", { count: "exact", head: true })
      .eq("is_featured", true);
    if ((count ?? 0) >= 12) {
      return { error: "You can feature up to 12 products. Unfeature one first." };
    }
  }

  const { error } = await adminDb
    .from("products")
    .update({ is_featured: !currentFeatured })
    .eq("id", id);

  if (error) {
    return { error: error.message };
  }

  return { success: true };
}

export async function reorderFeatured(formData: FormData) {
  await requireAdmin();
  const orderJson = formData.get("order") as string;
  if (!orderJson) {
    return { error: "Order payload is required" };
  }

  let order: { id: string; order: number }[];
  try {
    order = JSON.parse(orderJson);
  } catch {
    return { error: "Invalid order payload" };
  }

  for (const item of order) {
    await adminDb
      .from("products")
      .update({ featured_order: item.order })
      .eq("id", item.id);
  }

  return { success: true };
}
