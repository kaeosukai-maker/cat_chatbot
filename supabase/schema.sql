-- ============================================
-- Cat Chatbot - Supabase Database Schema
-- ============================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- ตาราง cats: เก็บข้อมูลแมวของผู้ใช้
-- ============================================
CREATE TABLE cats (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    line_user_id TEXT NOT NULL,
    name TEXT NOT NULL,
    breed TEXT NOT NULL,
    birthday DATE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index สำหรับค้นหาแมวตาม LINE user
CREATE INDEX idx_cats_line_user_id ON cats(line_user_id);

-- ============================================
-- ตาราง appointments: เก็บนัดหมาย/วัคซีน
-- ============================================
CREATE TABLE appointments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    cat_id UUID NOT NULL REFERENCES cats(id) ON DELETE CASCADE,
    line_user_id TEXT NOT NULL,
    title TEXT NOT NULL,
    appointment_date TIMESTAMPTZ NOT NULL,
    remind_before_hours INT DEFAULT 24,
    notified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index สำหรับค้นหานัดหมายที่ยังไม่แจ้งเตือน
CREATE INDEX idx_appointments_pending ON appointments(notified, appointment_date)
    WHERE notified = FALSE;

-- Index สำหรับค้นหานัดหมายตาม LINE user
CREATE INDEX idx_appointments_line_user_id ON appointments(line_user_id);

-- ============================================
-- ตาราง user_states: เก็บ state ของ conversation
-- ใช้สำหรับ multi-step flow (ลงทะเบียน, นัดหมาย)
-- ============================================
CREATE TABLE user_states (
    line_user_id TEXT PRIMARY KEY,
    current_state TEXT DEFAULT 'idle',
    state_data JSONB DEFAULT '{}',
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- Row Level Security (RLS)
-- ============================================
ALTER TABLE cats ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_states ENABLE ROW LEVEL SECURITY;

-- Policy: service_role สามารถทำได้ทุกอย่าง (n8n ใช้ service_role key)
CREATE POLICY "Service role full access on cats"
    ON cats FOR ALL
    USING (true)
    WITH CHECK (true);

CREATE POLICY "Service role full access on appointments"
    ON appointments FOR ALL
    USING (true)
    WITH CHECK (true);

CREATE POLICY "Service role full access on user_states"
    ON user_states FOR ALL
    USING (true)
    WITH CHECK (true);
