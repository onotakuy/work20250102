import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import ScreenForm from "@/components/admin/ScreenForm";

export default async function EditScreenPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: screen, error } = await supabase
    .from("screens")
    .select("*")
    .eq("id", id)
    .single();

  if (error || !screen) {
    notFound();
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">スクリーン編集</h1>
      <ScreenForm screen={screen} />
    </div>
  );
}

