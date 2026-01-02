import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import ScreenList from "@/components/admin/ScreenList";

export default async function ScreensPage() {
  const supabase = await createClient();

  const { data: screens, error } = await supabase
    .from("screens")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching screens:", error);
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-900">スクリーン管理</h1>
        <Link
          href="/admin/screens/new"
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          新規追加
        </Link>
      </div>

      <ScreenList screens={screens || []} />
    </div>
  );
}

