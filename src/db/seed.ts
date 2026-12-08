import Database from 'better-sqlite3';
import dotenv from 'dotenv';

dotenv.config();

const dbPath = process.env.DB_PATH || './finance.db';
const db = new Database(dbPath);

db.exec(`
  DROP TABLE IF EXISTS loan_applications;
  DROP TABLE IF EXISTS branches;

  CREATE TABLE branches (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    region TEXT NOT NULL
  );

  CREATE TABLE loan_applications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    application_no TEXT NOT NULL UNIQUE,
    branch_id INTEGER NOT NULL,
    customer_name TEXT NOT NULL,
    asset_type TEXT NOT NULL,         -- 'Car', 'Motorcycle', 'Heavy Equipment'
    loan_amount REAL NOT NULL,
    credit_score INTEGER NOT NULL,    -- 300 - 850
    status TEXT NOT NULL,             -- 'APPROVED', 'REJECTED', 'PENDING'
    rejection_reason TEXT,
    created_at TEXT NOT NULL,         -- ISO Date YYYY-MM-DD
    FOREIGN KEY (branch_id) REFERENCES branches(id)
  );
`);

const insertBranch = db.prepare('INSERT INTO branches (code, name, region) VALUES (?, ?, ?)');
insertBranch.run('JKT-01', 'Jakarta Pusat', 'Jabodetabek');
insertBranch.run('BDG-01', 'Bandung', 'West Java');
insertBranch.run('SBY-01', 'Surabaya', 'East Java');

const insertApp = db.prepare(`
  INSERT INTO loan_applications
  (application_no, branch_id, customer_name, asset_type, loan_amount, credit_score, status, rejection_reason, created_at)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

const sampleData = [
  ['APP-2026-001', 1, 'Budi Santoso', 'Car', 250000000, 760, 'APPROVED', null, '2026-11-05'],
  ['APP-2026-002', 1, 'Siti Aminah', 'Motorcycle', 28000000, 520, 'REJECTED', 'SLIK Collectibility 3', '2026-11-10'],
  ['APP-2026-003', 2, 'Andi Wijaya', 'Car', 310000000, 790, 'APPROVED', null, '2026-11-14'],
  ['APP-2026-004', 2, 'Rina Kusuma', 'Car', 180000000, 580, 'REJECTED', 'Debt-to-Income Ratio Exceeded', '2026-11-18'],
  ['APP-2026-005', 3, 'PT Maju Jaya', 'Heavy Equipment', 1200000000, 810, 'APPROVED', null, '2026-11-22'],
  ['APP-2026-006', 3, 'Dedi Pratama', 'Motorcycle', 32000000, 640, 'PENDING', null, '2026-12-01'],
  ['APP-2026-007', 1, 'Hendra Gunawan', 'Car', 420000000, 490, 'REJECTED', 'Blacklist Pefindo', '2026-12-03']
];

for (const row of sampleData) {
  insertApp.run(...row);
}

console.log('Database seeded successfully at', dbPath);
db.close();