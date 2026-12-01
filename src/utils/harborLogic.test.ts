import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildDirectInquiryMailto,
  CONTACT_RECIPIENT_EMAIL,
  getNextPracticeStep,
} from './harborLogic';

test('buildDirectInquiryMailto points to jstewart@harborsupport.org with encoded subject', () => {
  const url = buildDirectInquiryMailto('Harbor Partnership\r\nInquiry');
  assert.equal(
    url,
    `mailto:${CONTACT_RECIPIENT_EMAIL}?subject=${encodeURIComponent('Harbor Partnership Inquiry')}`,
  );
  assert.equal(
    buildDirectInquiryMailto(),
    'mailto:jstewart@harborsupport.org?subject=Harbor%20Inquiry',
  );
});

test('getNextPracticeStep wraps cleanly around step count', () => {
  assert.equal(getNextPracticeStep(0, 3), 1);
  assert.equal(getNextPracticeStep(2, 3), 0);
  assert.equal(getNextPracticeStep(0, 0), 0);
});
