# Financial Text-to-SQL Copilot

A production-oriented, read-only **Text-to-SQL AI Copilot** for multifinance analytics built with **Node.js, TypeScript, Express, SQLite, and Gemini API**.

Designed with **defense-in-depth SQL guardrails**, **automated self-correction**, and **observability metadata** (token usage, retry count, and latency tracking) to safely translate natural language business questions into executable SQL queries.

## Architecture & Key Features

- **Dynamic Schema Injection:** Automatically introspects live SQLite table DDLs (`branches`, `loan_applications`) and injects them into the LLM context to prevent column hallucinations.
- **3-Layer SQL Safety Guardrails:**
  1. **LLM Policy Gate:** Rejects data-modification and prompt-injection attempts before SQL execution.
  2. **AST & Keyword Validator (`node-sql-parser`):** Enforces single-statement `SELECT`-only queries, blocks `DROP/DELETE/UPDATE/ALTER/PRAGMA`, and auto-injects a `LIMIT 100` cap.
  3. **Read-Only Database Connection:** Opens SQLite strictly in `{ readonly: true }` mode.
- **Self-Correction Loop:** Captures SQL syntax or runtime errors and feeds them back to the LLM (up to 3 retries) to repair the query automatically.
- **Observability:** Returns structured JSON containing the executed SQL, raw result rows, localized business summary, `attempts`, `latencyMs`, and `totalTokens`.
- **Automated Security Tests & CI:** Deterministic Vitest suite covering SQL injection and guardrail rules via GitHub Actions.

## Quick Start

```bash
git clone [https://github.com/dikrisyarif/financial-text-to-sql-copilot.git](https://github.com/dikrisyarif/financial-text-to-sql-copilot.git)
cd financial-text-to-sql-copilot

npm install
cp .env.example .env   # Add your GEMINI_API_KEY
npm run seed           # Initialize sample multifinance SQLite DB
npm run dev            # Start API at http://localhost:3000