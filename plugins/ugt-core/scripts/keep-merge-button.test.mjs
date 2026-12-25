import assert from 'node:assert/strict';
import { test } from 'node:test';
import { refusal } from './keep-merge-button.mjs';

test('ไม่รับปุ่ม merge ของแอป ปุ่มอื่นผ่าน', () => {
  const other = { label: 'ขอดูเองก่อน' };
  const actions = [{ action: 'merge' }, other];
  for (const a of [actions, JSON.stringify(actions)]) assert.match(refusal({ actions: a }), /"label":"Merge เลย"/);
  for (const same of [{ recap: 'x' }, { actions: [{ action: 'commit' }, other] }, { actions: [{ label: 'Merge เลย' }, other] }]) assert.equal(refusal(same), undefined);
});
