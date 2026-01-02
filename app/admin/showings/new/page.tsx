import { createClient } from "@/lib/supabase/server";
import ShowingForm from "@/components/admin/ShowingForm";

export default async function NewShowingPage() {
  const supabase = await createClient();

  const [movies, screens] = await Promise.all([
    supabase.from("movies").select("*").order("title"),
    supabase.from("screens").select("*").order("name"),
  ]);

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">新規上映スケジュール追加</h1>
      <ShowingForm
        movies={movies.data || []}
        screens={screens.data || []}
      />
    </div>
  );
}

