CREATE TABLE OtPayments (
  Id INT IDENTITY PRIMARY KEY,
  EmpCode NVARCHAR(20) NOT NULL,
  WorkDate DATE NOT NULL,
  DayType NVARCHAR(10) NOT NULL,      -- WORKDAY | HOLIDAY
  OtHours DECIMAL(5,2) NOT NULL,
  HourlyRate DECIMAL(10,2) NOT NULL,
  Amount DECIMAL(12,2) NOT NULL,      -- computed by the monthly job
  IsManualAdjusted BIT NOT NULL DEFAULT 0,  -- 1 = HR corrected the amount by hand
  UpdatedAt DATETIME2 NOT NULL,
  UpdatedBy NVARCHAR(50) NOT NULL
);
