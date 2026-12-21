import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { getCurrentPeriodKey } from '../src/utils/period';
import { canSwitchWorkspace, getManagementHomeRoute } from '../src/types/auth';

describe('Frontend period helpers', () => {
  it('formats the selected date as YYYY-MM for payroll APIs', () => {
    assert.equal(getCurrentPeriodKey(new Date(2026, 11, 19)), '2026-12');
    assert.equal(getCurrentPeriodKey(new Date(2027, 0, 1)), '2027-01');
  });
});

describe('Frontend role workspace permissions', () => {
  it('cho phép ACCOUNTANT chuyển sang không gian cá nhân và quay lại tiền lương', () => {
    assert.equal(canSwitchWorkspace('ACCOUNTANT'), true);
    assert.equal(getManagementHomeRoute('ACCOUNTANT'), '/payroll');
  });

  it('không mở quyền chuyển workspace cho EMPLOYEE thuần túy', () => {
    assert.equal(canSwitchWorkspace('EMPLOYEE'), false);
  });
});
