import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { AlertCircle, ArrowUpRight, CheckCircle2, Github, Linkedin } from 'lucide-react';
import { API_BASE_URL } from '../config/api';
import { PROFILE } from '../data/profile';
import { useReducedMotion } from '../hooks/useReducedMotion';
import MagneticButton from '../components/MagneticButton';

const MAX_MESSAGE_LENGTH = 500;
const REQUEST_TIMEOUT_MS = 15000;

const INITIAL_FORM = {
  name: '',
  email: '',
  subject: '',
  message: '',
  website: '', // Honeypot anti-spam field
};

const SUCCESS_MESSAGE =
  "Your message has been sent successfully! I'll get back to you soon.";
const FALLBACK_ERROR_MESSAGE =
  'Unable to send your message right now. Please try again later.';

export default function Contact({ onNotify }) {
  const prefersReducedMotion = useReducedMotion();
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusFeedback, setStatusFeedback] = useState(null);
  const submitLockRef = useRef(false);

  const validate = () => {
    const nextErrors = {};
    if (!form.name.trim() || form.name.trim().length < 2) {
      nextErrors.name = 'Please enter your name (at least 2 characters).';
    }
    const emailPattern =
      /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+$/;
    if (!form.email.trim() || !emailPattern.test(form.email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (!form.subject.trim() || form.subject.trim().length < 3) {
      nextErrors.subject = 'Please provide a brief subject (at least 3 characters).';
    }
    if (!form.message.trim() || form.message.trim().length < 10) {
      nextErrors.message = 'Please write a message of at least 10 characters.';
    }
    return nextErrors;
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    if (name === 'message' && value.length > MAX_MESSAGE_LENGTH) return;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
    if (statusFeedback) setStatusFeedback(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitLockRef.current || isSubmitting) return;

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    submitLockRef.current = true;
    setIsSubmitting(true);
    setStatusFeedback(null);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
      const endpoint = `${API_BASE_URL}/api/contact`;
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          subject: form.subject.trim(),
          message: form.message.trim(),
          website: form.website,
        }),
        signal: controller.signal,
      });

      const data = await response.json().catch(() => ({}));

      if (response.ok && data?.success) {
        const messageText = data.message || SUCCESS_MESSAGE;
        setForm(INITIAL_FORM);
        setErrors({});
        setStatusFeedback({ type: 'success', text: messageText });
        onNotify?.({
          type: 'success',
          title: 'Message Sent',
          message: messageText,
        });
        return;
      }

      if (response.status === 400 && data?.errors) {
        setErrors(data.errors);
        const validationMsg =
          data.message || 'Please check the highlighted fields and try again.';
        setStatusFeedback({ type: 'error', text: validationMsg });
        onNotify?.({
          type: 'error',
          title: 'Validation Error',
          message: validationMsg,
        });
        return;
      }

      const errorText =
        response.status === 429 && data?.message
          ? data.message
          : FALLBACK_ERROR_MESSAGE;
      setStatusFeedback({ type: 'error', text: errorText });
      onNotify?.({
        type: 'error',
        title: 'Delivery Failed',
        message: errorText,
      });
    } catch {
      setStatusFeedback({ type: 'error', text: FALLBACK_ERROR_MESSAGE });
      onNotify?.({
        type: 'error',
        title: 'Delivery Failed',
        message: FALLBACK_ERROR_MESSAGE,
      });
    } finally {
      clearTimeout(timeoutId);
      submitLockRef.current = false;
      setIsSubmitting(false);
    }
  };

  const inputClass = (fieldName) =>
    `w-full bg-transparent border-b py-3.5 text-base text-[#F5F3EE] placeholder-[#706D65] outline-none transition-colors duration-200 ${
      errors[fieldName]
        ? 'border-rose-400'
        : 'border-white/15 focus:border-[#F59E0B]'
    }`;

  return (
    <section
      id="contact"
      className="relative z-10 py-24 sm:py-32 px-5 sm:px-8 lg:px-12 border-t border-white/[0.09]"
    >
      <div className="mx-auto max-w-[1360px]">
        <div className="grid grid-cols-1 gap-16 lg:grid-cols-12 lg:items-start">
          {/* Left Closing Headline Column */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 space-y-8"
          >
            <div>
              <p className="text-xs font-medium tracking-[0.16em] text-[#F59E0B] uppercase">
                06. Contact
              </p>
              <h2 className="mt-4 font-display text-4xl sm:text-5xl lg:text-6xl font-semibold leading-[1.02] tracking-tight text-[#F5F3EE]">
                Let&apos;s build something{' '}
                <span className="font-serif italic font-normal text-gold-gradient">
                  remarkable.
                </span>
              </h2>
              <p className="mt-5 max-w-[44ch] text-base leading-relaxed text-[#A19E95]">
                Open to discussing MERN stack roles, full-stack collaborations,
                and product engineering opportunities.
              </p>
            </div>

            <dl className="divide-y divide-white/[0.08] border-y border-white/[0.08] text-sm">
              <div className="flex items-center justify-between gap-4 py-4">
                <dt className="text-[#A19E95]">Location</dt>
                <dd className="font-medium text-[#F5F3EE]">{PROFILE.location}</dd>
              </div>
              <div className="flex items-center justify-between gap-4 py-4">
                <dt className="text-[#A19E95]">GitHub</dt>
                <dd>
                  <a
                    href={PROFILE.socials.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-medium text-[#F5F3EE] hover:text-[#F59E0B] transition-colors"
                  >
                    <Github className="h-4 w-4" />
                    <span>@Jay208mane</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 py-4">
                <dt className="text-[#A19E95]">LinkedIn</dt>
                <dd>
                  <a
                    href={PROFILE.socials.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-medium text-[#F5F3EE] hover:text-[#F59E0B] transition-colors"
                  >
                    <Linkedin className="h-4 w-4" />
                    <span>Jay Mane</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </dd>
              </div>
            </dl>
          </motion.div>

          {/* Right Stationery-Style Hairline Contact Form */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7"
          >
            <form
              onSubmit={handleSubmit}
              noValidate
              className="obsidian-panel rounded-xl p-6 sm:p-10 space-y-7"
            >
              {/* Anti-spam honeypot */}
              <div className="sr-only" aria-hidden="true">
                <label htmlFor="contact-website">Website</label>
                <input
                  id="contact-website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={form.website}
                  onChange={handleChange}
                />
              </div>

              <div className="grid grid-cols-1 gap-7 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-xs font-medium text-[#A19E95]"
                  >
                    Name
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Your name"
                    disabled={isSubmitting}
                    aria-invalid={Boolean(errors.name)}
                    className={inputClass('name')}
                  />
                  {errors.name && (
                    <p className="mt-2 text-xs text-rose-400">{errors.name}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-xs font-medium text-[#A19E95]"
                  >
                    Email
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    disabled={isSubmitting}
                    aria-invalid={Boolean(errors.email)}
                    className={inputClass('email')}
                  />
                  {errors.email && (
                    <p className="mt-2 text-xs text-rose-400">{errors.email}</p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-subject"
                  className="block text-xs font-medium text-[#A19E95]"
                >
                  Subject
                </label>
                <input
                  id="contact-subject"
                  name="subject"
                  type="text"
                  value={form.subject}
                  onChange={handleChange}
                  placeholder="Project collaboration, role, or inquiry"
                  disabled={isSubmitting}
                  aria-invalid={Boolean(errors.subject)}
                  className={inputClass('subject')}
                />
                {errors.subject && (
                  <p className="mt-2 text-xs text-rose-400">{errors.subject}</p>
                )}
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="contact-message"
                    className="block text-xs font-medium text-[#A19E95]"
                  >
                    Message
                  </label>
                  <span className="font-mono text-xs text-[#A19E95] tabular-nums">
                    {form.message.length}/{MAX_MESSAGE_LENGTH}
                  </span>
                </div>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={4}
                  value={form.message}
                  onChange={handleChange}
                  placeholder="Tell me about your project or opportunity..."
                  disabled={isSubmitting}
                  aria-invalid={Boolean(errors.message)}
                  className={`${inputClass('message')} resize-none`}
                />
                {errors.message && (
                  <p className="mt-2 text-xs text-rose-400">{errors.message}</p>
                )}
              </div>

              {statusFeedback && (
                <div
                  role="status"
                  className={`flex items-center gap-2.5 rounded-lg border px-4 py-3 text-xs sm:text-sm ${
                    statusFeedback.type === 'success'
                      ? 'border-[#F59E0B]/40 bg-[#F59E0B]/10 text-[#F5F3EE]'
                      : 'border-rose-400/45 bg-rose-500/10 text-rose-200'
                  }`}
                >
                  {statusFeedback.type === 'success' ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#F59E0B]" />
                  ) : (
                    <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
                  )}
                  <span>{statusFeedback.text}</span>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                <p className="text-xs text-[#A19E95]">
                  Delivered directly to Jay&apos;s inbox.
                </p>

                <MagneticButton
                  type="submit"
                  strength={0.2}
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-2.5 rounded-lg bg-[#F5F3EE] px-7 py-3.5 text-sm font-semibold text-[#09090B] hover:bg-[#F59E0B] transition-colors duration-200 disabled:opacity-60 disabled:pointer-events-none whitespace-nowrap shrink-0"
                >
                  {isSubmitting ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#09090B] border-t-transparent" />
                      <span>Sending</span>
                    </>
                  ) : (
                    <>
                      <span>Send Message</span>
                      <ArrowUpRight className="h-4 w-4" />
                    </>
                  )}
                </MagneticButton>
              </div>
            </form>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
