# 🐱 Cat Chatbot — LINE Chatbot ดูแลแมว

LINE Chatbot สำหรับดูแลแมว ใช้ **n8n** (self-hosted) + **PostgreSQL** (Dokploy) + **OpenAI**

## ฟีเจอร์

- **ลงทะเบียนแมว** — เพิ่มแมวได้หลายตัว (ชื่อ, พันธุ์, วันเกิด)
- **นัดหมาย/วัคซีน** — ตั้งนัดหมายพร้อมแจ้งเตือนอัตโนมัติผ่าน LINE
- **ถาม AI สัตวแพทย์** — ปรึกษาอาการเบื้องต้นของแมวผ่าน OpenAI

## Tech Stack

| ส่วน | เทคโนโลยี |
|---|---|
| Workflow Engine | n8n (Docker) |
| Database | PostgreSQL (Dokploy) |
| Messaging | LINE Messaging API |
| AI | OpenAI API (gpt-4o-mini) |
| Hosting | VPS + Dokploy (reverse proxy + SSL) |

## โครงสร้างโปรเจกต์

```
cat_chatbot/
├── docker-compose.yml          # n8n Docker config (สำหรับ Dokploy)
├── supabase/
│   └── schema.sql              # SQL สร้างตาราง (PostgreSQL)
├── n8n-workflows/
│   ├── line-webhook-handler.json   # Webhook หลัก + routing
│   ├── cat-registration.json       # ลงทะเบียนแมว
│   ├── appointment-manager.json    # จัดการนัดหมาย
│   ├── reminder-cron.json          # แจ้งเตือนอัตโนมัติ (ทุก 1 ชม.)
│   └── ai-vet-chat.json           # ถาม AI สัตวแพทย์
├── .env.example                # ตัวอย่าง environment variables
└── README.md
```

---

## วิธี Setup

### 1. สร้าง LINE Messaging API Channel

1. ไปที่ [LINE Developers Console](https://developers.line.biz/)
2. สร้าง Provider → สร้าง **Messaging API Channel**
3. จดบันทึก:
   - **Channel Secret** (ใน Basic settings)
   - **Channel Access Token** (ใน Messaging API tab → Issue)
4. ปิด Auto-reply messages (ใน LINE Official Account Manager)

### 2. สร้าง PostgreSQL Database ใน Dokploy

1. เข้า Dokploy Dashboard → ไปที่ Project `cat-chatbot-n8n`
2. กด **Add Database** → เลือก **PostgreSQL**
3. ตั้งค่า:
   - **Name**: `cat-chatbot-db`
   - **Database Name**: `cat_chatbot`
   - **Database User**: `postgres`
   - **Database Password**: ตั้งรหัสผ่าน
4. กด **Create**
5. เข้า database ผ่าน terminal:
   ```bash
   docker exec -it <postgres-container-name> psql -U postgres -d cat_chatbot
   ```
6. Copy เนื้อหาจากไฟล์ `supabase/schema.sql` ไป paste รันใน psql

### 3. สร้าง OpenAI API Key

1. ไปที่ [OpenAI Platform](https://platform.openai.com/)
2. สร้าง API Key ใหม่
3. เติมเงิน (gpt-4o-mini ราคาถูกมาก ~$0.15/1M input tokens)

### 4. Deploy n8n ผ่าน Dokploy

#### 4.1 ตั้งค่า Domain

ชี้ subdomain `n8n.kaeosuk.cloud` มาที่ IP ของ VPS (`72.61.165.244`) ด้วย A Record

#### 4.2 สร้าง Project ใน Dokploy

1. เข้า Dokploy Dashboard
2. กด **Create Project** → ตั้งชื่อ `cat-chatbot-n8n`
3. ใน Project → กด **Add Service** → เลือก **Compose**
4. เลือก **Source: Raw** (paste docker-compose.yml)
5. Copy เนื้อหาจากไฟล์ `docker-compose.yml` ไป paste

#### 4.3 ตั้ง Environment Variables

ใน Dokploy → Service → **Environment** tab → เพิ่ม:

```
N8N_HOST=n8n.kaeosuk.cloud
N8N_BASIC_AUTH_USER=admin
N8N_BASIC_AUTH_PASSWORD=ตั้ง_password_ที่แข็งแรง
N8N_ENCRYPTION_KEY=ตั้ง_random_key_ยาวๆ
LINE_CHANNEL_SECRET=ค่าจาก_LINE_Developers
LINE_CHANNEL_ACCESS_TOKEN=ค่าจาก_LINE_Developers
DB_POSTGRESDB_HOST=ชื่อ_container_ของ_PostgreSQL
DB_POSTGRESDB_PORT=5432
DB_POSTGRESDB_DATABASE=cat_chatbot
DB_POSTGRESDB_USER=postgres
DB_POSTGRESDB_PASSWORD=รหัสผ่าน_DB
OPENAI_API_KEY=ค่าจาก_OpenAI
```

#### 4.4 ตั้ง Domain ใน Dokploy

1. ไปที่ Service → **Domains** tab
2. กด **Add Domain**
3. ใส่ `n8n.kaeosuk.cloud`
4. Container Port: `5678`
5. เปิด **HTTPS** (Dokploy จะจัดการ SSL ให้อัตโนมัติ)
6. กด **Save**

#### 4.5 Deploy

กด **Deploy** ใน Dokploy → รอจน status เป็น **Running**

เข้า n8n ที่ `https://n8n.kaeosuk.cloud`

### 5. Import Workflows เข้า n8n

1. เข้า n8n UI → **Credentials** → สร้าง **Postgres** credential:
   - **Host**: ชื่อ container ของ PostgreSQL (ดูจาก Dokploy)
   - **Port**: `5432`
   - **Database**: `cat_chatbot`
   - **User**: `postgres`
   - **Password**: รหัสผ่าน DB
   - ตั้งชื่อ credential: `Dokploy PostgreSQL`

2. Import workflows:
   - ไปที่ **Workflows** → **Import from File**
   - Import ทีละไฟล์จากโฟลเดอร์ `n8n-workflows/`:
     1. `line-webhook-handler.json` (import ก่อน — เป็นตัวหลัก)
     2. `cat-registration.json`
     3. `appointment-manager.json`
     4. `reminder-cron.json`
     5. `ai-vet-chat.json`

3. **แก้ Postgres credential** ในแต่ละ workflow:
   - เปิดแต่ละ workflow → คลิกที่ Postgres node → เลือก credential `Dokploy PostgreSQL`

4. **Activate** ทุก workflow

### 6. ตั้ง LINE Webhook URL

1. กลับไปที่ LINE Developers Console
2. ไปที่ **Messaging API** tab
3. ตั้ง **Webhook URL**: `https://n8n.kaeosuk.cloud/webhook/line`
4. เปิด **Use webhook**
5. กด **Verify** เพื่อทดสอบ

---

## คำสั่งที่ใช้ได้ใน LINE

| คำสั่ง | หน้าที่ |
|---|---|
| `เมนู` / `menu` | แสดงเมนูหลัก |
| `ลงทะเบียนแมว` / `เพิ่มแมว` | เริ่มลงทะเบียนแมวตัวใหม่ |
| `แมวของฉัน` / `ดูแมว` | ดูรายชื่อแมวที่ลงทะเบียน |
| `นัดหมาย` / `วัคซีน` | ตั้งนัดหมายใหม่ |
| `ดูนัด` / `ตารางนัด` | ดูนัดหมายที่กำลังจะมาถึง |
| `ถามหมอ` + อาการ | ปรึกษา AI สัตวแพทย์ |
| `ยกเลิก` | ยกเลิกขั้นตอนปัจจุบัน |

## หมายเหตุ

- **Reminder Cron** ทำงานทุก 1 ชั่วโมง ตรวจสอบนัดหมายที่ใกล้ถึงเวลา
- **AI** ใช้ `gpt-4o-mini` เพื่อประหยัดค่าใช้จ่าย — ตอบเฉพาะคำถามเกี่ยวกับแมว
- วันเกิดแมวรองรับทั้งปี ค.ศ. และ พ.ศ. (ถ้า > 2500 จะแปลงเป็น ค.ศ. อัตโนมัติ)
- ข้อมูลทั้งหมดเก็บใน PostgreSQL บน VPS — ไม่สูญหายแม้ restart n8n

## Troubleshooting

- **Webhook ไม่ทำงาน**: ตรวจสอบว่า Domain ใน Dokploy ตั้งถูกต้อง และ HTTPS เปิดอยู่
- **n8n ไม่เริ่ม**: ดู logs ใน Dokploy → Service → Logs tab
- **AI ไม่ตอบ**: ตรวจสอบ OpenAI API Key และยอดเงินคงเหลือ
- **แจ้งเตือนไม่ส่ง**: ตรวจสอบว่า Reminder Cron workflow ถูก activate แล้ว
