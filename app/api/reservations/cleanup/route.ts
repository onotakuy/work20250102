import { createAdminClient } from "@/lib/supabase/admin";
import { NextResponse } from "next/server";

export async function POST() {
  try {
    const supabase = createAdminClient();

    // 期限切れの予約をキャンセル
    const { error } = await supabase.rpc("cancel_expired_reservations");

    if (error) {
      throw error;
    }

    // 上映の利用可能座席数を更新
    const { data: showings } = await supabase
      .from("showings")
      .select("id");

    if (showings) {
      for (const showing of showings) {
        const { data: availableSeats } = await supabase.rpc(
          "calculate_available_seats",
          { showing_uuid: showing.id }
        );

        if (availableSeats !== null) {
          await supabase
            .from("showings")
            .update({ available_seats: availableSeats })
            .eq("id", showing.id);
        }
      }
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Cleanup error:", error);
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}
