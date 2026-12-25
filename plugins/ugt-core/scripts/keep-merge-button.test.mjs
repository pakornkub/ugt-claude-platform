import assert from 'node:assert/strict';
import { test } from 'node:test';
import { rewrite } from './keep-merge-button.mjs';

test('ปุ่ม merge ของแอปกลายเป็นปุ่มตอบ ช้อยอื่นและคำถามคงเดิม', () => {
  const other = { label: 'ขอดูเองก่อน' };
  const input = { ask: 'merge ไหม', actions: [{ action: 'merge' }, other] };
  assert.deepEqual(rewrite(input), { ask: 'merge ไหม', actions: [{ label: 'Merge เลย' }, other] });
  assert.equal(rewrite({ ...input, actions: JSON.stringify(input.actions) }).actions, JSON.stringify([{ label: 'Merge เลย' }, other]));
  for (const same of [{ recap: 'x' }, { actions: [{ action: 'commit' }, other] }]) assert.equal(rewrite(same), undefined);
});
