import { adminDb } from "./supabase-admin";
import { mergeSiteContent, SITE_CONTENT_ID, type SiteContent } from "./site-content";

/** Read the storefront content JSON stored in the reserved categories row. */
export async function getSiteContent(): Promise<SiteContent> {
  const { data, error } = await adminDb
    .from("categories")
    .select("description")
    .eq("id", SITE_CONTENT_ID)
    .maybeSingle();

  if (error) {
    console.error("Unable to load site content:", error.message);
    return mergeSiteContent(null);
  }

  if (!data?.description) return mergeSiteContent(null);
  try {
    return mergeSiteContent(JSON.parse(data.description));
  } catch (parseError) {
    console.error("Invalid saved site content JSON:", parseError);
    return mergeSiteContent(null);
  }
}

/** Persist the storefront content JSON. */
export async function writeSiteContent(content: SiteContent) {
  const { error } = await adminDb.from("categories").upsert(
    {
      id: SITE_CONTENT_ID,
      name: "Site Content",
      description: JSON.stringify(content),
      icon: "",
    },
    { onConflict: "id" }
  );

  if (error) throw new Error(error.message);
}
