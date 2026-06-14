-- QR Code History Table
CREATE TABLE qr_codes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  type TEXT NOT NULL CHECK (type IN ('text', 'url', 'email', 'phone', 'wifi', 'vcard')),
  content TEXT NOT NULL,
  qr_value TEXT NOT NULL,
  fg_color TEXT DEFAULT '#000000',
  bg_color TEXT DEFAULT '#ffffff',
  size INTEGER DEFAULT 256,
  logo_url TEXT,
  gradient_enabled BOOLEAN DEFAULT FALSE,
  gradient_start TEXT,
  gradient_end TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  scan_count INTEGER DEFAULT 0,
  is_favorite BOOLEAN DEFAULT FALSE
);

-- Enable RLS
ALTER TABLE qr_codes ENABLE ROW LEVEL SECURITY;

-- Policies for public access (since no auth required)
CREATE POLICY "select_qr_codes" ON qr_codes FOR SELECT
  USING (true);
CREATE POLICY "insert_qr_codes" ON qr_codes FOR INSERT
  WITH CHECK (true);
CREATE POLICY "update_qr_codes" ON qr_codes FOR UPDATE
  USING (true) WITH CHECK (true);
CREATE POLICY "delete_qr_codes" ON qr_codes FOR DELETE
  USING (true);

-- Index for faster queries
CREATE INDEX idx_qr_codes_created_at ON qr_codes(created_at DESC);
CREATE INDEX idx_qr_codes_type ON qr_codes(type);

-- Trigger to update updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_qr_codes_updated_at
    BEFORE UPDATE ON qr_codes
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();