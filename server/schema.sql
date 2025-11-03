CREATE DATABASE IF NOT EXISTS chak_claims_form;
USE chak_claims_form;

DROP TABLE IF EXISTS claims;

CREATE TABLE claims (
  id INT AUTO_INCREMENT PRIMARY KEY,
  claim_number VARCHAR(64) NOT NULL UNIQUE,

  -- Header fields (paper top)
  claimant_name VARCHAR(255),
  date_from DATE,
  date_to DATE,
  address TEXT,
  workshop VARCHAR(255),
  mobile_no VARCHAR(100),

  -- Expenses captured as JSON to match paper layout
  -- structure example:
  -- {
  --   "travel": { "kms": 120, "rate": 50, "subtotal": 6000 },
  --   "meeting_cost": 2000,
  --   "night_out_allowance": 1500
  -- }
  expenses JSON,

  -- grand total (computed on backend)
  total DECIMAL(12,2) DEFAULT 0,

  -- Files: receipts and other attachments stored as JSON arrays of stored filenames
  -- e.g. { "receipts": ["claim-1-1634.jpg", ...] }
  files JSON,

  -- Certification (received/checked/approved) saved as JSON:
  -- {
  --   "received": { "name": "X", "date": "2025-09-01", "signature_file": "..." },
  --   "checked":  { "name": "Y", "date": "...", "signature_file": "..." },
  --   "approved": { "name": "Z", "date": "...", "signature_file": "..." }
  -- }
  certifications JSON,

  -- status, created/updated
  status ENUM('submitted','processed') DEFAULT 'submitted',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
