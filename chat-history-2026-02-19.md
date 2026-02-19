# Chat History - 19 กุมภาพันธ์ 2026

## สิ่งที่ทำวันนี้

### 1. ✅ Commit และ Push CRUD Admin Dashboard
- เพิ่ม API routes: `/api/appointments`, `/api/cats` สำหรับ GET/POST/PUT/DELETE
- สร้างหน้า `/appointments` และ `/cats` สำหรับจัดการข้อมูล
- เพิ่ม navigation links ใน Dashboard หลัก

### 2. ✅ แสดงชื่อเจ้าของ (LINE display_name) ใน Dashboard
- เพิ่ม column `display_name` ใน `user_states` table (migration SQL)
- เพิ่ม nodes `Get LINE Profile` และ `Save Display Name` ใน n8n workflow
- ดึงชื่อจาก LINE API ทุกครั้งที่ user ส่งข้อความ แล้วบันทึกลง DB
- แก้ Dashboard queries ให้ JOIN `user_states` เพื่อแสดง `owner_name`
- Commit: `feat: show LINE display_name (owner name) in dashboard`

### 3. ✅ เพิ่ม /api/migrate endpoint
- สร้าง API route `/api/migrate` สำหรับรัน migration SQL ครั้งเดียว
- ใช้สำหรับเพิ่ม column `display_name` ใน production DB
- เรียกผ่าน browser: `https://your-dashboard.com/api/migrate`

### 4. ✅ จำกัดสิทธิ์คำสั่ง Admin ใน LINE
- คำสั่ง `ดูนัดวันนี้`, `สรุปนัด`, `สรุปแมว` เฉพาะ admin เท่านั้น
- Hardcode admin ID ใน `adminIds` array ใน Main Logic node
- ซ่อนคำสั่ง admin จากเมนู help สำหรับ user ทั่วไป
- Commit: `fix: admin commands restricted to hardcoded admin IDs, hide admin menu for non-admins`

---

## ไฟล์ที่แก้ไขวันนี้

| ไฟล์ | การเปลี่ยนแปลง |
|------|---------------|
| `n8n-workflows/line-webhook-handler-v3.json` | เพิ่ม Get LINE Profile, Save Display Name nodes; เพิ่ม adminIds check |
| `admin-dashboard/src/app/api/dashboard/route.ts` | JOIN user_states เพื่อดึง owner_name |
| `admin-dashboard/src/app/api/appointments/route.ts` | JOIN user_states เพื่อดึง owner_name |
| `admin-dashboard/src/app/api/cats/route.ts` | JOIN user_states เพื่อดึง owner_name |
| `admin-dashboard/src/app/api/migrate/route.ts` | สร้างใหม่ - migration endpoint |
| `admin-dashboard/src/app/page.tsx` | แสดง owner_name ใน Dashboard |
| `admin-dashboard/src/app/cats/page.tsx` | แสดง owner_name ในตาราง |
| `admin-dashboard/src/app/appointments/page.tsx` | แสดง owner_name ในตาราง |
| `supabase/migration-add-display-name.sql` | สร้างใหม่ - migration SQL |
| `.env.example` | เพิ่ม ADMIN_PASSWORD, DATABASE_URL sections |

---

## สิ่งที่ต้องทำต่อ

### Pending
- [ ] **Deploy admin-dashboard บน Dokploy** ผ่าน GitHub
- [ ] **Import n8n workflow ใหม่** หลังจาก push
- [ ] **รัน migration** ผ่าน `/api/migrate` endpoint
- [ ] **Test chatbot end-to-end** (text + image + admin commands)

---

## การตั้งค่า Dokploy

### n8n
- Deploy ผ่าน Docker image (raw) ✅ ถูกต้องแล้ว
- ไม่ต้องเปลี่ยนเป็น GitHub deploy

### Admin Dashboard
- Deploy ผ่าน GitHub
- Repository: `kaeosukai-maker/cat_chatbot`
- Branch: `main`
- Build Path: `/admin-dashboard`
- Dockerfile Path: `/admin-dashboard/Dockerfile`
- Port: `3000`
- Environment Variables:
  ```
  DATABASE_URL=postgresql://admin:YOUR_DB_PASSWORD@catchatbotn8n-catchatbot-rxbhjf:5432/cat_chatbot
  ADMIN_PASSWORD=your_admin_password
  ```

---

## Admin LINE User ID
```
Ub116393acea4167a7f48ffada9ed1dc5
```

---

## Commits วันนี้

1. `feat: add CRUD management to admin dashboard`
2. `feat: show LINE display_name (owner name) in dashboard`
3. `feat: add /api/migrate endpoint for one-time DB migration`
4. `feat: restrict admin LINE commands to ADMIN_LINE_USER_ID only`
5. `fix: admin commands restricted to hardcoded admin IDs, hide admin menu for non-admins`
