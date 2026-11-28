import { FormEvent, RefObject, useState } from 'react';
import { Check, CheckCircle2, Copy, Mail } from 'lucide-react';
import { HARBOR_CONTACTS, HARBOR_PHONE } from '../data/harborContent';
import {
  buildContactMailtoUrl,
  CONTACT_RECIPIENT_EMAIL,
  validateWaitlistForm,
  WaitlistFormInput,
} from '../utils/harborLogic';

interface EarlyAccessSectionProps {
  nameInputRef: RefObject<HTMLInputElement | null>;
}

interface ContactDraft {
  fullName: string;
  email: string;
  phone: string | null;
  mailtoUrl: string;
}

const INITIAL_FORM: WaitlistFormInput = {
  fullName: '',
  email: '',
  phone: '',
};

export function EarlyAccessSection({ nameInputRef }: EarlyAccessSectionProps) {
  const [form, setForm] = useState<WaitlistFormInput>(INITIAL_FORM);
  const [errors, setErrors] = useState<
    Partial<Record<keyof WaitlistFormInput, string>>
  >({});
  const [draft, setDraft] = useState<ContactDraft | null>(null);
  const [copied, setCopied] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const validation = validateWaitlistForm(form);
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setCopied(false);

    const cleanName = form.fullName.trim();
    const cleanEmail = form.email.trim();
    const cleanPhone = form.phone.trim() || null;
    const mailtoUrl = buildContactMailtoUrl(form);

    setDraft({
      fullName: cleanName,
      email: cleanEmail,
      phone: cleanPhone,
      mailtoUrl,
    });

    const anchor = document.createElement('a');
    anchor.href = mailtoUrl;
    anchor.style.display = 'none';
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
  };

  const handleCopyDetails = async () => {
    if (!draft) return;
    const summary = [
      `To: ${CONTACT_RECIPIENT_EMAIL}`,
      `Name: ${draft.fullName}`,
      `Email: ${draft.email}`,
      `Phone: ${draft.phone ?? 'Not provided'}`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  const handleReset = () => {
    setForm(INITIAL_FORM);
    setErrors({});
    setDraft(null);
    setCopied(false);
  };

  return (
    <section
      id="get-started"
      className="scroll-mt-16 py-20 sm:py-28 border-t border-[#D9E3E8] bg-[#F8FAFB]"
    >
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <div className="lg:col-span-5">
            <p className="text-xs font-medium tracking-wide text-[#4C6270] mb-3">
              Get Started with Harbor
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-normal tracking-[-0.02em] leading-[1.15] text-[#11222C] text-balance">
              Share your contact information and we’ll reach out directly.
            </h2>
            <p className="mt-4 text-base leading-[1.65] text-[#425866]">
              Enter your details and we’ll open a pre-filled email straight to{' '}
              <a
                href={`mailto:${CONTACT_RECIPIENT_EMAIL}`}
                className="font-mono text-sm text-[#0E5A6D] hover:text-[#0A4655] underline underline-offset-4 decoration-[#0E5A6D]/40 hover:decoration-[#0E5A6D]"
              >
                {CONTACT_RECIPIENT_EMAIL}
              </a>
              —just tap Send.
            </p>

            <dl className="mt-8 pt-6 border-t border-[#D9E3E8] space-y-2 text-xs text-[#425866]">
              <dt className="font-semibold text-sm text-[#11222C] mb-2">
                Prefer to write or call directly?
              </dt>
              <dd className="space-y-1.5">
                {HARBOR_CONTACTS.map((channel) => (
                  <div
                    key={channel.email}
                    className="flex flex-wrap items-baseline justify-between gap-2"
                  >
                    <span>{channel.label}</span>
                    <a
                      href={`mailto:${channel.email}`}
                      className="font-mono text-[#0E5A6D] hover:text-[#0A4655] underline underline-offset-4 decoration-[#0E5A6D]/35 hover:decoration-[#0E5A6D] transition-colors"
                    >
                      {channel.email}
                    </a>
                  </div>
                ))}
                <div className="pt-2 mt-2 border-t border-[#E6EEF2] flex flex-wrap items-baseline justify-between gap-2">
                  <span>
                    {HARBOR_PHONE.label} · {HARBOR_PHONE.hours}
                  </span>
                  <a
                    href={HARBOR_PHONE.href}
                    className="font-mono tabular-nums text-[#0E5A6D] hover:text-[#0A4655] underline underline-offset-4 decoration-[#0E5A6D]/35 hover:decoration-[#0E5A6D] transition-colors whitespace-nowrap"
                  >
                    {HARBOR_PHONE.display}
                  </a>
                </div>
                <p className="pt-1 text-[11px] text-[#5B707D]">
                  Non-emergency inquiries only · For 24/7 crisis support, call
                  or text 988.
                </p>
              </dd>
            </dl>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-xl border border-[#D9E3E8] bg-white p-6 sm:p-8">
              {draft ? (
                <div
                  role="status"
                  data-testid="waitlist-confirmation"
                  className="space-y-6 py-2"
                >
                  <div className="flex items-start gap-3">
                    <CheckCircle2
                      className="w-6 h-6 text-[#0E5A6D] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="text-xs font-mono text-[#0E5A6D] font-medium">
                        To: {CONTACT_RECIPIENT_EMAIL}
                      </p>
                      <h3 className="mt-1 font-display text-2xl font-normal text-[#11222C]">
                        Your email draft is ready, {draft.fullName}.
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#425866]">
                        Your email app should open with your details for{' '}
                        <strong className="font-semibold text-[#11222C]">
                          {draft.email}
                        </strong>
                        {draft.phone ? ` (${draft.phone})` : ''} ready to send
                        directly to{' '}
                        <span className="font-mono text-xs text-[#11222C]">
                          {CONTACT_RECIPIENT_EMAIL}
                        </span>
                        .
                      </p>
                    </div>
                  </div>

                  <div className="pt-5 border-t border-[#EEF3F5] flex flex-wrap items-center gap-3">
                    <a
                      href={draft.mailtoUrl}
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#0E5A6D] hover:bg-[#0A4655] rounded-lg transition-colors whitespace-nowrap shrink-0"
                    >
                      <Mail className="w-4 h-4" aria-hidden="true" />
                      <span>Open Email App</span>
                    </a>

                    <button
                      type="button"
                      onClick={handleCopyDetails}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-medium text-[#11222C] border border-[#D9E3E8] hover:border-[#0E5A6D] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {copied ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#0E5A6D]" aria-hidden="true" />
                          <span>Copied Details</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Copy Details</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={handleReset}
                      className="ml-auto px-3 py-2 text-xs font-medium text-[#4C6270] hover:text-[#11222C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Edit Info
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="waitlist-name"
                        className="block text-xs font-medium text-[#2A4250] mb-1.5"
                      >
                        Full name
                      </label>
                      <input
                        ref={nameInputRef}
                        id="waitlist-name"
                        name="fullName"
                        type="text"
                        autoComplete="name"
                        value={form.fullName}
                        onChange={(e) => {
                          setForm((prev) => ({
                            ...prev,
                            fullName: e.target.value,
                          }));
                          if (errors.fullName) {
                            setErrors((prev) => ({ ...prev, fullName: undefined }));
                          }
                        }}
                        placeholder="Maya Lin"
                        aria-invalid={Boolean(errors.fullName)}
                        aria-describedby={
                          errors.fullName ? 'waitlist-name-error' : undefined
                        }
                        className="w-full px-3.5 py-2.5 text-sm text-[#11222C] placeholder:text-[#738A97] bg-[#F8FAFB] border border-[#CBD8DF] rounded-lg focus:bg-white focus:border-[#0E5A6D] transition-colors"
                      />
                      {errors.fullName && (
                        <p
                          id="waitlist-name-error"
                          role="alert"
                          className="mt-1.5 text-xs font-medium text-[#9F2D2D]"
                        >
                          {errors.fullName}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="waitlist-email"
                        className="block text-xs font-medium text-[#2A4250] mb-1.5"
                      >
                        Email address
                      </label>
                      <input
                        id="waitlist-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        value={form.email}
                        onChange={(e) => {
                          setForm((prev) => ({ ...prev, email: e.target.value }));
                          if (errors.email) {
                            setErrors((prev) => ({ ...prev, email: undefined }));
                          }
                        }}
                        placeholder="maya@example.org"
                        aria-invalid={Boolean(errors.email)}
                        aria-describedby={
                          errors.email ? 'waitlist-email-error' : undefined
                        }
                        className="w-full px-3.5 py-2.5 text-sm text-[#11222C] placeholder:text-[#738A97] bg-[#F8FAFB] border border-[#CBD8DF] rounded-lg focus:bg-white focus:border-[#0E5A6D] transition-colors"
                      />
                      {errors.email && (
                        <p
                          id="waitlist-email-error"
                          role="alert"
                          className="mt-1.5 text-xs font-medium text-[#9F2D2D]"
                        >
                          {errors.email}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="waitlist-phone"
                      className="block text-xs font-medium text-[#2A4250] mb-1.5"
                    >
                      Phone number (optional)
                    </label>
                    <input
                      id="waitlist-phone"
                      name="phone"
                      type="tel"
                      autoComplete="tel"
                      value={form.phone}
                      onChange={(e) => {
                        setForm((prev) => ({ ...prev, phone: e.target.value }));
                        if (errors.phone) {
                          setErrors((prev) => ({ ...prev, phone: undefined }));
                        }
                      }}
                      placeholder="(480) 555-0192"
                      aria-invalid={Boolean(errors.phone)}
                      aria-describedby={
                        errors.phone ? 'waitlist-phone-error' : undefined
                      }
                      className="w-full px-3.5 py-2.5 text-sm text-[#11222C] placeholder:text-[#738A97] bg-[#F8FAFB] border border-[#CBD8DF] rounded-lg focus:bg-white focus:border-[#0E5A6D] transition-colors"
                    />
                    {errors.phone && (
                      <p
                        id="waitlist-phone-error"
                        role="alert"
                        className="mt-1.5 text-xs font-medium text-[#9F2D2D]"
                      >
                        {errors.phone}
                      </p>
                    )}
                  </div>

                  <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium text-white bg-[#0E5A6D] hover:bg-[#0A4655] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Mail className="w-4 h-4" aria-hidden="true" />
                      <span>Send Contact Info</span>
                    </button>

                    <span className="text-xs text-[#4C6270]">
                      Not an emergency service · Crisis support: call or text 988
                    </span>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
