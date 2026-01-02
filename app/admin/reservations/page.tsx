import { createClient } from "@/lib/supabase/server";
import ReservationList from "@/components/admin/ReservationList";
import { format } from "date-fns";
import { ja } from "date-fns/locale";

export default async function ReservationsPage() {
  const supabase = await createClient();

  const { data: reservations, error } = await supabase
    .from("reservations")
    .select(`
      *,
      showing:showings(
        *,
        movie:movies(*),
        screen:screens(*)
      )
    `)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching reservations:", error);
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">予約管理</h1>
      <ReservationList reservations={reservations || []} />
    </div>
  );
}

