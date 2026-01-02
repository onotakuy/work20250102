import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import ShowingForm from "@/components/admin/ShowingForm";

export default async function EditShowingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const [showing, movies, screens] = await Promise.all([
    supabase.from("showings").select("*").eq("id", id).single(),
    supabase.from("movies").select("*").order("title"),
    supabase.from("screens").select("*").order("name"),
  ]);

  if (showing.error || !showing.data) {
    notFound();
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">上映スケジュール編集</h1>
      <ShowingForm
        showing={showing.data}
        movies={movies.data || []}
        screens={screens.data || []}
      />
    </div>
  );
}

