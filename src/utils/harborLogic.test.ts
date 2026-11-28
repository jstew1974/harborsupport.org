import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildContactMailtoUrl,
  buildSearchCacheKey,
  classifyGeminiSearchError,
  createSearchCache,
  extractVerifiedSources,
  getNextPracticeStep,
  normalizeApiKey,
  parseStructuredGuidance,
  shouldRetryGeminiError,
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

test('normalizeApiKey strips accidental surrounding quotes and rejects placeholders', () => {
  assert.equal(normalizeApiKey(undefined), null);
  assert.equal(normalizeApiKey('   '), null);
  assert.equal(normalizeApiKey('"MY_GEMINI_API_KEY"'), null);
  assert.equal(normalizeApiKey(' "AIzaSyTest123" '), 'AIzaSyTest123');
  assert.equal(normalizeApiKey("'AIzaSyTest456'"), 'AIzaSyTest456');
});

test('classifyGeminiSearchError separates auth errors from non-auth 400 and 429/404 errors', () => {
  const invalidKey = classifyGeminiSearchError(
    400,
    '{"error":{"code":400,"message":"API key not valid. Please pass a valid API key.","details":[{"reason":"API_KEY_INVALID"}]}}',
  );
  assert.equal(invalidKey.isAuthError, true);
  assert.equal(invalidKey.httpStatus, 400);

  const referrerBlocked = classifyGeminiSearchError(
    403,
    'PERMISSION_DENIED: Requests from referer <empty> are blocked.',
  );
  assert.equal(referrerBlocked.isAuthError, true);
  assert.equal(referrerBlocked.httpStatus, 403);

  const nonAuth400 = classifyGeminiSearchError(400, 'INVALID_ARGUMENT: malformed input');
  assert.equal(nonAuth400.isAuthError, false);
  assert.equal(nonAuth400.httpStatus, 400);

  const quota = classifyGeminiSearchError(429, 'RESOURCE_EXHAUSTED');
  assert.equal(quota.isAuthError, false);
  assert.equal(quota.httpStatus, 429);

  const notFound = classifyGeminiSearchError(404, 'NOT_FOUND');
  assert.equal(notFound.isAuthError, false);
  assert.equal(notFound.httpStatus, 502);
});

test('shouldRetryGeminiError skips retries on hard billing quota exhaustion', () => {
  assert.equal(shouldRetryGeminiError(503, 'Service unavailable'), true);
  assert.equal(shouldRetryGeminiError(429, 'Rate limit exceeded, retry shortly'), true);
  assert.equal(
    shouldRetryGeminiError(
      429,
      'You exceeded your current quota, please check your plan and billing details.',
    ),
    false,
  );
  assert.equal(shouldRetryGeminiError(400, 'API_KEY_INVALID'), false);
});

test('createSearchCache caches normalized queries within TTL and evicts expired entries', () => {
  const cache = createSearchCache<string>(1000, 2);
  const k1 = buildSearchCacheKey('  Free   Crisis Lines ', 'Phoenix, AZ ');
  const k2 = buildSearchCacheKey('free crisis lines', 'phoenix, az');
  assert.equal(k1, k2);

  cache.set(k1, 'cached-result', 100);
  assert.equal(cache.get(k2, 500), 'cached-result');
  assert.equal(cache.get(k2, 1100), null);

  cache.set('a::', '1', 2000);
  cache.set('b::', '2', 2000);
  cache.set('c::', '3', 2000);
  assert.equal(cache.get('a::', 2001), null);
  assert.equal(cache.get('c::', 2001), '3');
});


