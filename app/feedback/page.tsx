import { adminDb } from "@/lib/supabase-admin";
import AdminShell from "@/components/AdminShell";
import FeedbackClient from "../FeedbackClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Customer Reviews | Shreeyam Admin",
};

async function getFeedback() {
  const { data } = await adminDb.from("feedback").select("*").order("created_at", { ascending: false });
  return data || [];
}

export default async function FeedbackPage() {
  const feedback = await getFeedback();

  return (
    <AdminShell
      title="Customer reviews"
      subtitle="Real notes shown in the “Stories from home” section on the storefront."
    >
      <FeedbackClient initialFeedback={feedback} />
    </AdminShell>
  );
}
