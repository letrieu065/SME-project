import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { mapRequestTypeToServer } from '../src/services/requestMapping';

describe('BUG-008 - request type mapping', () => {
  it('maps supported values and rejects unsupported values', () => {
    assert.equal(mapRequestTypeToServer('leave', 'Nghỉ phép năm'), 'NGHI_PHEP_NAM');
    assert.equal(mapRequestTypeToServer('overtime'), 'LAM_THEM_GIO_OT');
    assert.equal(mapRequestTypeToServer('attendance_explanation'), 'GIAI_TRINH_QUEN_CHAM_CONG');
    assert.throws(() => mapRequestTypeToServer('other' as never), /không được hỗ trợ/i);
  });
});
