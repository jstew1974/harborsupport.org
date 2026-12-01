export const CONTACT_RECIPIENT_EMAIL = 'jstewart@harborsupport.org';

export function buildDirectInquiryMailto(
  subject = 'Harbor Inquiry',
  recipient = CONTACT_RECIPIENT_EMAIL,
): string {
  const cleanSubject = subject.replace(/[\r\n\0]+/g, ' ').trim() || 'Harbor Inquiry';
  return `mailto:${recipient}?subject=${encodeURIComponent(cleanSubject)}`;
}

export function getNextPracticeStep(
  currentStepIndex: number,
  totalSteps: number,
): number {
  if (totalSteps <= 0) return 0;
  return (currentStepIndex + 1) % totalSteps;
}
