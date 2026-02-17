# 🐱 Cat Chatbot — ประวัติการพัฒนา

**วันที่**: 17 กุมภาพันธ์ 2569 (2026)

---

## 1. เริ่มต้นโปรเจกต์

**ความต้องการ**: สร้าง LINE Chatbot ดูแลแมว มี 3 ฟีเจอร์หลัก
1. ลงทะเบียนแมวได้มากกว่า 1 ตัว (ชื่อ, พันธุ์, วันเกิด)
2. แจ้งเตือนการฉีดวัคซีน/นัดหมาย
3. ถาม AI เรื่องโรคเบื้องต้นจากอาการแมว

## 2. เลือก Tech Stack

**ตัวเลือกที่พิจารณา**:
- Node.js + Express + SQLite + OpenAI
- Python + FastAPI
- Python + Flask

**ผลลัพธ์**: เลือก **n8n + Supabase + OpenAI** เพราะลดการเขียนโค้ด + deploy บน VPS ที่มี Dokploy อยู่แล้ว

| ส่วน | เทคโนโลยี |
|---|---|
| Workflow Engine | n8n (Docker, self-hosted) |
| Database | Supabase (cloud PostgreSQL) |
| Messaging | LINE Messaging API |
| AI | OpenAI API (gpt-4o-mini) |
| Hosting | VPS + Dokploy (Traefik reverse proxy + SSL) |

## 3. สร้างไฟล์โปรเจกต์

สร้างไฟล์ทั้งหมด:

```
cat_chatbot/
├── docker-compose.yml          # n8n Docker config
├── supabase/
│   └── schema.sql              # SQL สร้างตาราง (cats, appointments, user_states)
├── n8n-workflows/
│   ├── line-webhook-handler.json   # Webhook หลัก + routing ข้อความ
│   ├── cat-registration.json       # ลงทะเบียนแมว (ชื่อ → พันธุ์ → วันเกิด)
│   ├── appointment-manager.json    # จัดการนัดหมาย/วัคซีน
│   ├── reminder-cron.json          # แจ้งเตือนอัตโนมัติทุก 1 ชม.
│   └── ai-vet-chat.json           # ถาม AI สัตวแพทย์ (OpenAI)
├── nginx/
│   └── n8n.conf                # Nginx config (ไม่ได้ใช้ เพราะใช้ Dokploy แทน)
├── .env.example
└── README.md
```

## 4. Database Schema

สร้าง 3 ตาราง:
- **cats** — เก็บข้อมูลแมว (id, line_user_id, name, breed, birthday)
- **appointments** — เก็บนัดหมาย/วัคซีน (cat_id, title, appointment_date, remind_before_hours, notified)
- **user_states** — เก็บ state ของ conversation สำหรับ multi-step flow

## 5. n8n Workflows (5 ตัว)

1. **LINE Webhook Handler** — รับ webhook จาก LINE, parse event, route ข้อความไปยัง flow ที่ถูกต้อง
2. **Cat Registration** — ลงทะเบียนแมวแบบ multi-step (ถามชื่อ → พันธุ์ → วันเกิด → บันทึก)
3. **Appointment Manager** — ตั้งนัดหมาย (เลือกแมว → รายละเอียด → วันเวลา → เตือนล่วงหน้ากี่ชม.)
4. **Reminder Cron** — ทำงานทุก 1 ชม. ตรวจนัดหมายที่ใกล้ถึงเวลา → ส่ง LINE Push Message
5. **AI Vet Chat** — ส่งอาการไป OpenAI (gpt-4o-mini) พร้อม system prompt สัตวแพทย์แมว

## 6. Deploy บน VPS ผ่าน Dokploy

### ปัญหาที่เจอระหว่าง deploy:

#### 6.1 ไฟล์ไม่อยู่บน VPS
- **ปัญหา**: รัน `cp nginx/n8n.conf` บน VPS แต่ไฟล์อยู่บนเครื่อง Windows
- **แก้ไข**: ใช้ `scp` upload จาก Windows ขึ้น VPS

#### 6.2 Port 80 ถูกใช้งาน
- **ปัญหา**: Nginx/Certbot ไม่สามารถ bind port 80 ได้
- **สาเหตุ**: VPS ใช้ **Dokploy** อยู่แล้ว ซึ่งใช้ Traefik จัดการ port 80/443
- **แก้ไข**: เปลี่ยนจาก manual Nginx+SSL เป็น deploy ผ่าน Dokploy แทน

#### 6.3 Traefik 404 page not found
- **ปัญหา**: เข้า `n8n.kaeosuk.cloud` แล้วขึ้น 404
- **สาเหตุ 1**: DNS ยังไม่ propagate → เพิ่ม A Record `n8n` → `72.61.165.244`
- **สาเหตุ 2**: n8n container crash loop เพราะ encryption key ไม่ตรง

#### 6.4 Mismatching Encryption Keys
- **ปัญหา**: n8n error `Mismatching encryption keys` → container restart loop
- **สาเหตุ**: n8n สร้าง encryption key ของตัวเองไว้ใน volume ตอน deploy ครั้งแรก พอตั้ง `N8N_ENCRYPTION_KEY` env var ทีหลังจึงไม่ตรง
- **แก้ไข**: ลบ volume เก่า (`docker volume rm`) แล้ว deploy ใหม่

### การตั้งค่าสุดท้ายที่ใช้งานได้:

**docker-compose.yml:**
```yaml
services:
  n8n:
    image: n8nio/n8n:latest
    restart: always
    expose:
      - "5678"
    environment:
      - N8N_HOST=${N8N_HOST:-n8n.kaeosuk.cloud}
      - N8N_PORT=5678
      - N8N_PROTOCOL=https
      - WEBHOOK_URL=https://${N8N_HOST:-n8n.kaeosuk.cloud}/
      - N8N_BASIC_AUTH_ACTIVE=true
      - N8N_BASIC_AUTH_USER=${N8N_BASIC_AUTH_USER:-admin}
      - N8N_BASIC_AUTH_PASSWORD=${N8N_BASIC_AUTH_PASSWORD}
      - GENERIC_TIMEZONE=Asia/Bangkok
      - TZ=Asia/Bangkok
      - N8N_ENCRYPTION_KEY=${N8N_ENCRYPTION_KEY}
      - LINE_CHANNEL_SECRET=${LINE_CHANNEL_SECRET}
      - LINE_CHANNEL_ACCESS_TOKEN=${LINE_CHANNEL_ACCESS_TOKEN}
      - SUPABASE_URL=${SUPABASE_URL}
      - SUPABASE_SERVICE_ROLE_KEY=${SUPABASE_SERVICE_ROLE_KEY}
      - OPENAI_API_KEY=${OPENAI_API_KEY}
    volumes:
      - n8n_data:/home/node/.n8n

volumes:
  n8n_data:
    driver: local
```

**Dokploy Domain Settings:**
- Host: `n8n.kaeosuk.cloud`
- Path: `/`
- Container Port: `5678`
- HTTPS: เปิด (Let's Encrypt)

**DNS:**
- A Record: `n8n` → `72.61.165.244`

**Environment Variables:**
- `N8N_HOST=n8n.kaeosuk.cloud`
- `N8N_BASIC_AUTH_USER=admin`
- `N8N_BASIC_AUTH_PASSWORD=@Mynet032`
- `N8N_ENCRYPTION_KEY=cat-chatbot-n8n-2026-secret-key`
- LINE, Supabase, OpenAI keys → ยังไม่ได้ตั้ง

## 7. เปรียบเทียบ Tech Stack

### Node.js + Express vs n8n + Supabase

| เกณฑ์ | Node.js + Express | n8n + Supabase |
|---|---|---|
| **เหมาะกับ** | Developer ที่เขียนโค้ดเป็น | คนที่อยากได้ผลเร็ว ไม่อยากเขียนโค้ดมาก |
| **ความยืดหยุ่น** | สูงมาก ปรับแต่งได้ 100% | จำกัดตาม n8n nodes |
| **ความเร็วพัฒนา** | ช้ากว่า ต้องเขียนเอง | เร็วกว่า drag & drop |
| **Requests/sec** | ~500-2,000+ | ~10-50 |
| **Concurrent users** | ~5,000-10,000+ | ~100-500 |
| **ค่าใช้จ่ายระยะยาว** | ต่ำกว่า (self-hosted ทั้งหมด) | อาจสูงกว่า (Supabase paid plan) |

### Traffic ที่ n8n + Supabase รองรับได้

สมมติ user 1 คนส่ง 5 ข้อความ/วัน:
- **50-200 คน** (250-1,000 msg/วัน) → ✅ สบายมาก
- **200-1,000 คน** (1,000-5,000 msg/วัน) → ⚠️ ต้องดู VPS spec
- **1,000+ คน** (5,000+ msg/วัน) → ❌ ควรย้ายไป Node.js + Express

**สรุป**: สำหรับโปรเจกต์นี้ (ขนาดเล็ก-กลาง ไม่เกิน 500-1,000 คน) n8n + Supabase เพียงพอ

## 8. สถานะปัจจุบัน

✅ n8n deploy สำเร็จ เข้าได้ที่ `https://n8n.kaeosuk.cloud`

### ยังต้องทำ:
- [ ] สร้าง Supabase project + รัน schema.sql
- [ ] สร้าง LINE Messaging API Channel + ใส่ keys
- [ ] สร้าง OpenAI API Key + ใส่ key
- [ ] อัปเดต env vars ใน Dokploy ด้วยค่าจริง
- [ ] Import 5 workflows เข้า n8n
- [ ] ตั้ง LINE Webhook URL → `https://n8n.kaeosuk.cloud/webhook/line`
- [ ] ทดสอบทุก flow
