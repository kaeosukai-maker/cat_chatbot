-- ============================================
-- Cat Chatbot - PostgreSQL Database Schema
-- (ใช้กับ Dokploy PostgreSQL)
-- ============================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- ตาราง cats: เก็บข้อมูลแมวของผู้ใช้
-- ============================================
CREATE TABLE IF NOT EXISTS cats (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    line_user_id TEXT NOT NULL,
    name TEXT NOT NULL,
    breed TEXT NOT NULL,
    birthday DATE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index สำหรับค้นหาแมวตาม LINE user
CREATE INDEX IF NOT EXISTS idx_cats_line_user_id ON cats(line_user_id);

-- ============================================
-- ตาราง appointments: เก็บนัดหมาย/วัคซีน
-- ============================================
CREATE TABLE IF NOT EXISTS appointments (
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
CREATE INDEX IF NOT EXISTS idx_appointments_pending ON appointments(notified, appointment_date)
    WHERE notified = FALSE;

-- Index สำหรับค้นหานัดหมายตาม LINE user
CREATE INDEX IF NOT EXISTS idx_appointments_line_user_id ON appointments(line_user_id);

-- ============================================
-- ตาราง user_states: เก็บ state ของ conversation
-- ใช้สำหรับ multi-step flow (ลงทะเบียน, นัดหมาย)
-- ============================================
CREATE TABLE IF NOT EXISTS user_states (
    line_user_id TEXT PRIMARY KEY,
    current_state TEXT DEFAULT 'idle',
    state_data JSONB DEFAULT '{}',
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
