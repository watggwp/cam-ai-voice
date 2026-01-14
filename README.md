# 📷 Camera → 🤖 AI → 🔊 Voice  
## Web Application for AI-powered Place Recognition & Voice Guide

โครงการนี้เป็น **เว็บแอปพลิเคชันต้นแบบ (Prototype)**  
ที่ใช้ **กล้องของอุปกรณ์ + AI Vision** เพื่อวิเคราะห์ภาพสถานที่จริง  
และ **อธิบายสถานที่ออกมาเป็นเสียงภาษาไทยทันที**

ผู้ใช้ไม่ต้องพิมพ์ ไม่ต้องเลือกเมนู  
เพียงแค่ **เปิดเว็บ → หันกล้อง → กดสแกน → ฟังเสียง**

เหมาะสำหรับแนวคิด:
- Tourism AI
- Smart City
- Interactive Learning
- AI Guide / AR-like Experience

---

## 🎯 แนวคิดหลัก (Core Concept)

> **“ภาพที่กล้องเห็น = สิ่งที่ AI อธิบาย”**

- ผู้ใช้ **ไม่ต้องเลือกสถานที่**
- AI วิเคราะห์จาก
  - ภาพจากกล้องจริง
  - บริบทตำแหน่ง (GPS)
- ระบบอธิบายผลลัพธ์เป็น **เสียงพูด (Voice-first UI)**

---

## ✨ คุณสมบัติหลัก (Features)

- 📸 เปิดกล้องผ่านเว็บเบราว์เซอร์
- 🧠 วิเคราะห์ภาพด้วย AI Vision (Google Gemini)
- 🔊 พูดอธิบายผลลัพธ์เป็นเสียงภาษาไทย
- 📍 ใช้ตำแหน่ง GPS เพื่อเพิ่มบริบท
- 🎨 UI ทันสมัย มี Animation และลูกเล่น
- 🌐 ใช้งานผ่านเว็บ ไม่ต้องติดตั้งแอป

---

## 🛠 เทคโนโลยีที่ใช้ (Tech Stack)

### Frontend
- Next.js (App Router)
- React
- TypeScript
- Tailwind CSS
- Web Speech API (Text-to-Speech)
- Camera API
- Geolocation API

### Backend
- Next.js API Route (Node.js)
- Google Gemini Vision API

---

## 📂 โครงสร้างโปรเจกต์

```
cam-ai-voice/
├─ app/
│ ├─ api/
│ │ └─ identify/
│ │    └─ route.ts
│ ├─ globals.css
│ └─ page.tsx
├─ next.config.js
├─ .env.local
├─ package.json
└─ README.md
```

---

## ⚙️ การติดตั้ง (Installation)

### 1) ติดตั้ง Node.js
แนะนำ **Node.js v18 ขึ้นไป**

```bash
node -v
```

### 2) สร้างโปรเจกต์ Next.js
```bash
npx create-next-app@latest cam-ai-voice
cd cam-ai-voice
```

### 3) ติดตั้ง Gemini SDK
```bash
npm install @google/generative-ai
```

### 4) ตั้งค่า API Key
สร้างไฟล์ `.env.local`

```env
GEMINI_API_KEY=YOUR_GEMINI_API_KEY
```

### 5) รันโปรเจกต์
```bash
npm run dev
```

เปิดเว็บ: http://localhost:3000

---

## ▶️ วิธีการใช้งาน (How to Use)

1. เปิดเว็บผ่านมือถือหรือคอมพิวเตอร์
2. อนุญาตการเข้าถึง กล้อง และ ตำแหน่ง
3. หันกล้องไปยังสถานที่
4. กด **สแกนสถานที่**
5. ระบบจะพูดอธิบายออกเสียงภาษาไทยทันที

---

## 🧪 สถานะโครงการ

- ✅ Prototype ใช้งานได้จริง
- ✅ รองรับมือถือ
- ✅ เหมาะสำหรับการเรียน / การประกวด

---

## 👨‍💻 ผู้พัฒนา

โครงการต้นแบบเพื่อการศึกษา  
ภายใต้แนวคิด **AI + Tourism + Interactive Experience**
