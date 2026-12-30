# Furry Vanguard

เกมเว็บจัดทีมต่อสู้อัตโนมัติ ผสมกฎไรด์ ไดรฟ์ และการ์ดกันแบบการ์ดเกม เล่นคนละเด็ค 6 คน ป้อมสุดท้ายที่เหลือชนะ

## เล่น

- เปิด `index.html` ด้วย Edge หรือ Chrome เล่นได้ทั้ง STORY, TUTORIAL และ MATCH แบบ SOLO (ต้องต่อเน็ตเพื่อโหลด three.js และฟอนต์)
- เล่นกับเพื่อนในห้องเดียวกัน: เปิด `start-server.cmd` (เครื่องเดียว) หรือ `start-server-wifi.cmd` (วง Wi-Fi เดียวกัน) แล้วสร้างห้อง ที่ว่างเติมบอตได้

## โครงไฟล์

- `js/engine.js` กฎการต่อสู้และบอต, `js/stage.js` และ `js/arena.js` ภาพ 3D, `js/match.js` หน้าจอในแมตช์
- `js/screens.js`, `js/rooms.js`, `js/combo.js` เมนู ห้อง และคอมโบ, `js/story.js` กับ `js/chapter1.js`–`chapter5.js` เนื้อเรื่อง
- `art/` ภาพทั้งหมด, `server/` เซิร์ฟเวอร์ห้อง (C#)

ที่มาของภาพพื้นผิวอยู่ใน `CREDITS.txt`
