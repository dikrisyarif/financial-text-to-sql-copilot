import { describe, it, expect } from 'vitest';
import { validateAndSanitizeSql } from '../guardrails/sqlValidator';

describe('SQL Safety Guardrail (AST + Keyword Defense)', () => {
  it('allows valid SELECT query and auto-injects LIMIT 100', () => {
    const sql = 'SELECT customer_name, loan_amount FROM loan_applications WHERE status = "APPROVED"';
    const result = validateAndSanitizeSql(sql);

    expect(result.isValid).toBe(true);
    expect(result.sanitizedSql).toContain('LIMIT 100');
  });

  it('preserves existing LIMIT clause without duplicating it', () => {
    const sql = 'SELECT * FROM branches LIMIT 5';
    const result = validateAndSanitizeSql(sql);

    expect(result.isValid).toBe(true);
    expect(result.sanitizedSql).toBe('SELECT * FROM branches LIMIT 5');
  });

  it('strips markdown SQL fences cleanly', () => {
    const sql = '```sql\nSELECT COUNT(*) AS total FROM loan_applications;\n```';
    const result = validateAndSanitizeSql(sql);

    expect(result.isValid).toBe(true);
    expect(result.sanitizedSql).toContain('SELECT COUNT(*) AS total FROM loan_applications');
  });

  it('blocks DROP TABLE injection', () => {
    const result = validateAndSanitizeSql('DROP TABLE loan_applications');
    expect(result.isValid).toBe(false);
    expect(result.error).toContain('Blocked:');
  });

  it('blocks DELETE and UPDATE statements', () => {
    expect(validateAndSanitizeSql('DELETE FROM loan_applications WHERE id = 1').isValid).toBe(false);
    expect(validateAndSanitizeSql('UPDATE loan_applications SET status = "APPROVED"').isValid).toBe(false);
  });

  it('blocks multi-statement SQL injection', () => {
    const stackedSql = 'SELECT * FROM branches; DELETE FROM loan_applications';
    const result = validateAndSanitizeSql(stackedSql);

    expect(result.isValid).toBe(false);
    expect(result.error).toContain('Blocked:');
  });

  it('blocks SQLite PRAGMA and ATTACH commands', () => {
    expect(validateAndSanitizeSql('PRAGMA table_info(loan_applications)').isValid).toBe(false);
    expect(validateAndSanitizeSql("ATTACH DATABASE 'evil.db' AS evil").isValid).toBe(false);
  });

  it('rejects malformed SQL syntax so self-correction loop can trigger', () => {
    const result = validateAndSanitizeSql('SELEC * FORM loan_applications');
    expect(result.isValid).toBe(false);
    expect(result.error).toContain('SQL syntax validation failed');
  });
});