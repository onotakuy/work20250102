import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import ShowingList from "@/components/admin/ShowingList";
import { format } from "date-fns";
import { ja } from "date-fns/locale";

export default async function ShowingsPage() {
  const supabase = await createClient();

  const { data: showings, error } = await supabase
    .from("showings")
    .select(`
      *,
      movie:movies(*),
      screen:screens(*)
    `)
    .order("showing_date", { ascending: true })
    .order("showing_time", { ascending: true });

  if (error) {
    console.error("Error fetching showings:", error);
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-900">上映スケジュール管理</h1>
        <Link
          href="/admin/showings/new"
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          新規追加
        </Link>
      </div>

      <ShowingList showings={showings || []} />
    </div>
  );
}

