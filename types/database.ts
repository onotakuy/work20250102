export type Movie = {
  id: string
  title: string
  description: string | null
  image_url: string | null
  duration: number
  created_at: string
  updated_at: string
}

export type Screen = {
  id: string
  name: string
  total_seats: number
  seat_layout: {
    rows: number
    cols: number
    seat_map?: string[][] // 座席マップ（例: [["A1", "A2"], ["B1", "B2"]]）
  }
  created_at: string
  updated_at: string
}

export type Showing = {
  id: string
  movie_id: string
  screen_id: string
  showing_date: string
  showing_time: string
  price: number
  available_seats: number
  created_at: string
  updated_at: string
}

export type Reservation = {
  id: string
  showing_id: string
  seat_numbers: string[]
  total_price: number
  status: 'pending' | 'confirmed' | 'cancelled'
  expires_at: string | null
  created_at: string
  updated_at: string
}

export type ReservationSeat = {
  id: string
  reservation_id: string
  seat_number: string
  created_at: string
}

export type ShowingWithDetails = Showing & {
  movie: Movie
  screen: Screen
}

export type ReservationWithDetails = Reservation & {
  showing: ShowingWithDetails
}

