-- 映画情報テーブル
CREATE TABLE movies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  image_url TEXT,
  duration INTEGER NOT NULL, -- 上映時間（分）
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- スクリーン情報テーブル
CREATE TABLE screens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  total_seats INTEGER NOT NULL,
  seat_layout JSONB NOT NULL, -- 座席レイアウト情報（行数、列数など）
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 上映スケジュールテーブル
CREATE TABLE showings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  movie_id UUID NOT NULL REFERENCES movies(id) ON DELETE CASCADE,
  screen_id UUID NOT NULL REFERENCES screens(id) ON DELETE CASCADE,
  showing_date DATE NOT NULL,
  showing_time TIME NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  available_seats INTEGER NOT NULL, -- 利用可能な座席数
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(screen_id, showing_date, showing_time)
);

-- 予約テーブル
CREATE TABLE reservations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  showing_id UUID NOT NULL REFERENCES showings(id) ON DELETE CASCADE,
  seat_numbers TEXT[] NOT NULL, -- 予約座席番号の配列
  total_price DECIMAL(10, 2) NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending', -- pending, confirmed, cancelled
  expires_at TIMESTAMP WITH TIME ZONE, -- 予約保持期限（30分後）
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 予約座席詳細テーブル（正規化のため）
CREATE TABLE reservation_seats (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reservation_id UUID NOT NULL REFERENCES reservations(id) ON DELETE CASCADE,
  seat_number TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(reservation_id, seat_number)
);

-- インデックス
CREATE INDEX idx_showings_movie_id ON showings(movie_id);
CREATE INDEX idx_showings_screen_id ON showings(screen_id);
CREATE INDEX idx_showings_date ON showings(showing_date);
CREATE INDEX idx_reservations_showing_id ON reservations(showing_id);
CREATE INDEX idx_reservations_status ON reservations(status);
CREATE INDEX idx_reservations_expires_at ON reservations(expires_at);
CREATE INDEX idx_reservation_seats_reservation_id ON reservation_seats(reservation_id);
CREATE INDEX idx_reservation_seats_seat_number ON reservation_seats(seat_number);

-- 更新日時を自動更新する関数
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 更新日時トリガー
CREATE TRIGGER update_movies_updated_at BEFORE UPDATE ON movies
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_screens_updated_at BEFORE UPDATE ON screens
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_showings_updated_at BEFORE UPDATE ON showings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_reservations_updated_at BEFORE UPDATE ON reservations
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- 予約保持期限切れの予約を自動的にキャンセルする関数
CREATE OR REPLACE FUNCTION cancel_expired_reservations()
RETURNS void AS $$
BEGIN
  UPDATE reservations
  SET status = 'cancelled', updated_at = NOW()
  WHERE status = 'pending'
    AND expires_at IS NOT NULL
    AND expires_at < NOW();
END;
$$ LANGUAGE plpgsql;

-- 上映の利用可能座席数を計算する関数
CREATE OR REPLACE FUNCTION calculate_available_seats(showing_uuid UUID)
RETURNS INTEGER AS $$
DECLARE
  total_seats INTEGER;
  reserved_seats INTEGER;
BEGIN
  -- スクリーンの総座席数を取得
  SELECT s.total_seats INTO total_seats
  FROM showings sh
  JOIN screens s ON sh.screen_id = s.id
  WHERE sh.id = showing_uuid;
  
  -- 予約済み座席数を取得（confirmed状態のみ）
  SELECT COUNT(DISTINCT rs.seat_number) INTO reserved_seats
  FROM reservations r
  JOIN reservation_seats rs ON r.id = rs.reservation_id
  WHERE r.showing_id = showing_uuid
    AND r.status = 'confirmed';
  
  RETURN COALESCE(total_seats, 0) - COALESCE(reserved_seats, 0);
END;
$$ LANGUAGE plpgsql;

