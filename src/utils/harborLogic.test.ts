import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildContactMailtoUrl,
  extractVerifiedSources,
  getNextPracticeStep,
  parseStructuredGuidance,
  validateSearchQuery,
  validateWaitlistForm,
} from './harborLogic';

test('validateWaitlistForm rejects empty required fields and invalid phone', () => {
  const result = validateWaitlistForm({
    fullName: ' ',
    email: '',
    phone: '123',
  });

  assert.equal(result.valid, false);
  assert.ok(result.errors.fullName);
  assert.ok(result.errors.email);
  assert.ok(result.errors.phone);
});

test('validateWaitlistForm rejects malformed email and accepts valid contact info', () => {
  const badEmail = validateWaitlistForm({
    fullName: 'Maya Lin',
    email: 'maya@invalid',
    phone: '',
  });
  assert.equal(badEmail.valid, false);
  assert.ok(badEmail.errors.email);

  const validWithoutPhone = validateWaitlistForm({
    fullName: 'Maya Lin',
    email: 'maya.lin@example.org',
    phone: '',
  });
  assert.equal(validWithoutPhone.valid, true);
  assert.deepEqual(validWithoutPhone.errors, {});

  const validWithPhone = validateWaitlistForm({
    fullName: 'Maya Lin',
    email: 'maya.lin@example.org',
    phone: '(480) 555-0192',
  });
  assert.equal(validWithPhone.valid, true);
  assert.deepEqual(validWithPhone.errors, {});
});

test('buildContactMailtoUrl encodes pre-filled contact details to jstewart@harborsupport.org', () => {
  const url = buildContactMailtoUrl({
    fullName: 'Maya Lin\r\n',
    email: 'maya@example.org',
    phone: '(480) 555-0192',
  });

  assert.ok(url.startsWith('mailto:jstewart@harborsupport.org?subject='));
  const query = new URLSearchParams(url.split('?')[1]);
  assert.equal(query.get('subject'), 'Harbor Contact Info — Maya Lin');
  assert.ok(query.get('body')?.includes('Name: Maya Lin'));
  assert.ok(query.get('body')?.includes('Email: maya@example.org'));
  assert.ok(query.get('body')?.includes('Phone: (480) 555-0192'));
});

test('validateSearchQuery enforces length bounds and collapses whitespace', () => {
  const short = validateSearchQuery('  hi ');
  assert.equal(short.valid, false);
  assert.ok(short.error);

  const long = validateSearchQuery('a'.repeat(245));
  assert.equal(long.valid, false);
  assert.equal(long.sanitized.length, 240);

  const ok = validateSearchQuery('  free   crisis   lines in Oregon  ');
  assert.equal(ok.valid, true);
  assert.equal(ok.sanitized, 'free crisis lines in Oregon');
});

test('extractVerifiedSources filters unsafe URLs and deduplicates sources', () => {
  const sources = extractVerifiedSources([
    { web: { uri: 'https://www.nimh.nih.gov/health/topics/anxiety-disorders', title: 'NIMH Anxiety Disorders' } },
    { web: { uri: 'https://www.nimh.nih.gov/health/topics/anxiety-disorders', title: 'Duplicate' } },
    { web: { uri: 'javascript:alert(1)', title: 'Unsafe' } },
    { web: { uri: 'https://988lifeline.org/', title: '' } },
  ]);

  assert.equal(sources.length, 2);
  assert.equal(sources[0].domain, 'nimh.nih.gov');
  assert.equal(sources[0].title, 'NIMH Anxiety Disorders');
  assert.equal(sources[1].domain, '988lifeline.org');
  assert.equal(sources[1].title, '988lifeline.org');
});

test('parseStructuredGuidance formats headings, bullets, and strips markdown emphasis', () => {
  const blocks = parseStructuredGuidance(
    '## Immediate Support\n- **988 Lifeline**: Call or text 988.\n1. Speak with a trained counselor.\nAvailable 24/7 across the US.',
  );

  assert.deepEqual(blocks, [
    { type: 'heading', text: 'Immediate Support' },
    { type: 'bullet', text: '988 Lifeline: Call or text 988.' },
    { type: 'bullet', text: 'Speak with a trained counselor.' },
    { type: 'paragraph', text: 'Available 24/7 across the US.' },
  ]);
});

test('getNextPracticeStep wraps cleanly around step count', () => {
  assert.equal(getNextPracticeStep(0, 3), 1);
  assert.equal(getNextPracticeStep(2, 3), 0);
  assert.equal(getNextPracticeStep(0, 0), 0);
});
