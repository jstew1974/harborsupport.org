export interface WaitlistFormInput {
  fullName: string;
  email: string;
  phone: string;
}

export interface WaitlistValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof WaitlistFormInput, string>>;
}

export interface GroundingChunkLike {
  web?: {
    uri?: string;
    title?: string;
  };
}

export interface VerifiedSource {
  title: string;
  url: string;
  domain: string;
}

export interface FormattedTextBlock {
  type: 'heading' | 'paragraph' | 'bullet';
  text: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_ALLOWED_PATTERN = /^[0-9+\-().\s]+$/;

export function validateWaitlistForm(
  input: WaitlistFormInput,
): WaitlistValidationResult {
  const errors: Partial<Record<keyof WaitlistFormInput, string>> = {};
  const trimmedName = input.fullName.trim();
  const trimmedEmail = input.email.trim();
  const trimmedPhone = input.phone.trim();

  if (trimmedName.length < 2) {
    errors.fullName = 'Please enter your name (at least 2 characters).';
  }

  if (!trimmedEmail) {
    errors.email = 'Please enter an email address.';
  } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (trimmedPhone.length > 0) {
    const digitsOnly = trimmedPhone.replace(/\D/g, '');
    if (
      trimmedPhone.length > 30 ||
      !PHONE_ALLOWED_PATTERN.test(trimmedPhone) ||
      digitsOnly.length < 7
    ) {
      errors.phone = 'Please enter a valid phone number or leave this blank.';
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export const CONTACT_RECIPIENT_EMAIL = 'jstewart@harborsupport.org';

export function buildContactMailtoUrl(
  input: WaitlistFormInput,
  recipient = CONTACT_RECIPIENT_EMAIL,
): string {
  const cleanName = input.fullName.replace(/[\r\n\0]+/g, ' ').trim();
  const cleanEmail = input.email.replace(/[\r\n\0]+/g, ' ').trim();
  const cleanPhone = input.phone.replace(/[\r\n\0]+/g, ' ').trim();

  const subject = `Harbor Contact Info — ${cleanName}`;
  const body = [
    'Hi,',
    '',
    'Here is my contact information from harborsupport.org:',
    '',
    `Name: ${cleanName}`,
    `Email: ${cleanEmail}`,
    `Phone: ${cleanPhone || 'Not provided'}`,
  ].join('\n');

  return `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function validateSearchQuery(query: string): {
  valid: boolean;
  sanitized: string;
  error?: string;
} {
  const sanitized = query.replace(/\s+/g, ' ').trim();
  if (sanitized.length < 4) {
    return {
      valid: false,
      sanitized,
      error: 'Enter a topic or location (at least 4 characters) to search.',
    };
  }
  if (sanitized.length > 240) {
    return {
      valid: false,
      sanitized: sanitized.slice(0, 240),
      error: 'Please keep your query under 240 characters.',
    };
  }
  return { valid: true, sanitized };
}

export function extractVerifiedSources(
  chunks: GroundingChunkLike[] | undefined | null,
): VerifiedSource[] {
  if (!Array.isArray(chunks)) {
    return [];
  }

  const seen = new Set<string>();
  const sources: VerifiedSource[] = [];

  for (const chunk of chunks) {
    const rawUri = chunk?.web?.uri?.trim();
    if (!rawUri) continue;

    let parsed: URL;
    try {
      parsed = new URL(rawUri);
    } catch {
      continue;
    }

    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      continue;
    }

    const normalizedUrl = parsed.toString();
    if (seen.has(normalizedUrl)) continue;
    seen.add(normalizedUrl);

    const domain = parsed.hostname.replace(/^www\./, '');
    const rawTitle = chunk?.web?.title?.trim();
    const title = rawTitle && rawTitle.length > 0 ? rawTitle : domain;

    sources.push({
      title,
      url: normalizedUrl,
      domain,
    });
  }

  return sources;
}

export function parseStructuredGuidance(rawText: string): FormattedTextBlock[] {
  const lines = rawText
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  const blocks: FormattedTextBlock[] = [];

  for (const line of lines) {
    const cleaned = line
      .replace(/\*\*(.*?)\*\*/g, '$1')
      .replace(/__(.*?)__/g, '$1')
      .replace(/`([^`]+)`/g, '$1');

    if (/^#{1,3}\s+/.test(cleaned)) {
      blocks.push({
        type: 'heading',
        text: cleaned.replace(/^#{1,3}\s+/, '').trim(),
      });
    } else if (/^[-*•]\s+/.test(cleaned) || /^\d+\.\s+/.test(cleaned)) {
      blocks.push({
        type: 'bullet',
        text: cleaned
          .replace(/^[-*•]\s+/, '')
          .replace(/^\d+\.\s+/, '')
          .trim(),
      });
    } else {
      blocks.push({
        type: 'paragraph',
        text: cleaned,
      });
    }
  }

  return blocks;
}

export function getNextPracticeStep(
  currentStepIndex: number,
  totalSteps: number,
): number {
  if (totalSteps <= 0) return 0;
  return (currentStepIndex + 1) % totalSteps;
}

export function normalizeApiKey(raw: string | undefined): string | null {
  if (!raw) return null;
  const cleaned = raw.trim().replace(/^["']+|["']+$/g, '').trim();
  if (!cleaned || cleaned === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return cleaned;
}

export interface ClassifiedGeminiError {
  httpStatus: number;
  userMessage: string;
  isAuthError: boolean;
}

const AUTH_ERROR_PATTERN =
  /api[_\s-]*key|permission[_\s-]*denied|unauthenticated|credentials|referrer|forbidden/i;

export function classifyGeminiSearchError(
  status: number,
  rawMessage: string,
): ClassifiedGeminiError {
  if (status === 403 || (status === 400 && AUTH_ERROR_PATTERN.test(rawMessage))) {
    return {
      httpStatus: status,
      isAuthError: true,
      userMessage:
        'Could not authenticate with the Gemini API. Please check GEMINI_API_KEY in your hosting environment variables (or Settings > Secrets), ensuring there are no extra quotes or HTTP referrer restrictions.',
    };
  }

  if (status === 429) {
    return {
      httpStatus: 429,
      isAuthError: false,
      userMessage:
        'Live search quota is temporarily exhausted. Upgrading to a paid tier increases your quota—select a billing-enabled API key in Settings > Secrets (or update GEMINI_API_KEY in your hosting environment).',
    };
  }

  if (status === 404) {
    return {
      httpStatus: 502,
      isAuthError: false,
      userMessage:
        'Live resource search model is currently unavailable. Please try again shortly.',
    };
  }

  if (status === 400) {
    return {
      httpStatus: 400,
      isAuthError: false,
      userMessage:
        'Live resource search could not process that query. Please try rephrasing your search.',
    };
  }

  return {
    httpStatus: 502,
    isAuthError: false,
    userMessage:
      'Live resource search is temporarily unavailable. Please try again in a moment.',
  };
}

export function shouldRetryGeminiError(
  status: number,
  rawMessage: string,
): boolean {
  if (status === 503) {
    return true;
  }
  if (status === 429) {
    return !/plan and billing|billing details/i.test(rawMessage);
  }
  return false;
}

export function buildSearchCacheKey(query: string, region: string): string {
  const normQuery = query.trim().toLowerCase().replace(/\s+/g, ' ');
  const normRegion = region.trim().toLowerCase().replace(/\s+/g, ' ');
  return `${normQuery}::${normRegion}`;
}

export function createSearchCache<T>(ttlMs: number, maxEntries = 50) {
  const store = new Map<string, { value: T; expiresAt: number }>();

  return {
    get(key: string, now = Date.now()): T | null {
      const entry = store.get(key);
      if (!entry) return null;
      if (entry.expiresAt <= now) {
        store.delete(key);
        return null;
      }
      return entry.value;
    },
    set(key: string, value: T, now = Date.now()): void {
      if (store.size >= maxEntries && !store.has(key)) {
        const oldestKey = store.keys().next().value;
        if (oldestKey !== undefined) {
          store.delete(oldestKey);
        }
      }
      store.set(key, { value, expiresAt: now + ttlMs });
    },
  };
}


