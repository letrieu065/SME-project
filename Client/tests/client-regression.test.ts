import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { getCurrentPeriodKey } from '../src/utils/period';

describe('Frontend period helpers', () => {
  it('formats the selected date as YYYY-MM for payroll APIs', () => {
    assert.equal(getCurrentPeriodKey(new Date(2026, 11, 19)), '2026-12');
    assert.equal(getCurrentPeriodKey(new Date(2027, 0, 1)), '2027-01');
  });
});
