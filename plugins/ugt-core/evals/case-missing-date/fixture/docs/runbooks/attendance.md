# Runbook — สืบเวลาเข้า-ออกรายคน

ไล่ตามลำดับ ทุกขั้นอ่านอย่างเดียว:

1. `SELECT * FROM ScanRaw WHERE EmpCode=@code AND ScanAt >= @date AND ScanAt < DATEADD(day,2,@date)` — สแกนดิบ 2 วันติดกัน (กะดึกข้ามวัน)
2. `SELECT * FROM ShiftPlan WHERE EmpCode=@code AND WorkDate BETWEEN @date AND DATEADD(day,1,@date)` + คำขอแก้กะที่ยังค้าง
3. `SELECT * FROM vw_DailyScan WHERE EmpCode=@code AND WorkDate=@date` — คู่ที่ view จับได้
4. `SELECT * FROM DailyAttendance WHERE EmpCode=@code AND WorkDate=@date` — สิ่งที่หน้าจอแสดง
5. เทียบกับไฟล์ที่ HR ส่งมา (ถ้ามี) — ห้ามสรุปจากแหล่งเดียว
