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
