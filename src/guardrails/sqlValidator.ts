import { Parser } from "node-sql-parser";

const parser = new Parser();

export interface ValidationResult {
  isValid: boolean;
  sanitizedSql?: string;
  error?: string;
}

const FORBIDDEN_KEYWORDS =
  /\b(DROP|DELETE|UPDATE|INSERT|ALTER|ATTACH|DETACH|PRAGMA|REPLACE|CREATE|TRUNCATE)\b/i;

export function validateAndSanitizeSql(
  rawSql: string,
  maxLimit = 100,
): ValidationResult {
  const cleaned = rawSql
    .replace(/```sql/gi, "")
    .replace(/```/g, "")
    .trim()
    .replace(/;+$/, "");

  if (!cleaned) {
    return { isValid: false, error: "SQL query is empty." };
  }

  // Layer 1: Quick keyword block
  if (FORBIDDEN_KEYWORDS.test(cleaned)) {
    return {
      isValid: false,
      error: "Blocked: Only read-only SELECT queries are permitted.",
    };
  }

  // Layer 2: AST Parsing (block multi-statement & non-SELECT)
  try {
    const ast = parser.astify(cleaned, { database: "SQLite" });
    const statements = Array.isArray(ast) ? ast : [ast];

    if (statements.length !== 1) {
      return {
        isValid: false,
        error: "Blocked: Multiple SQL statements are not allowed.",
      };
    }

    const firstStatement = statements[0];
    if (!firstStatement || firstStatement.type !== "select") {
      return {
        isValid: false,
        error: `Blocked: Statement type '${firstStatement?.type ?? "unknown"}' is forbidden.`,
      };
    }

    // Layer 3: Enforce row LIMIT if missing
    const hasLimit = /\bLIMIT\s+\d+/i.test(cleaned);
    const sanitizedSql = hasLimit ? cleaned : `${cleaned} LIMIT ${maxLimit}`;

    return { isValid: true, sanitizedSql };
  } catch (err: any) {
    return {
      isValid: false,
      error: `SQL syntax validation failed: ${err.message}`,
    };
  }
}
