-- RULE-OT-12 recalculation of rest-day OT for shift workers, Nov 2026
-- dry run 2026-12-07: 131 OT slips · 42 employees · hours 1,572 → 1,572 (same hours, new rate split)
-- applied 2026-12-07 by the project owner
UPDATE OtSlip SET RateSplit = '8x2+4x3' WHERE DayType = 'REST' AND EmpType = 'SHIFT' AND WorkMonth = '2026-11';
