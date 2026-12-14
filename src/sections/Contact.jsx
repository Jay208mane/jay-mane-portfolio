import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  Github,
  Linkedin,
  Mail,
  MapPin,
  Send,
  Sparkles,
} from 'lucide-react';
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
  const [focusedField, setFocusedField] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusFeedback, setStatusFeedback] = useState(null); // { type: 'success' | 'error', text: string }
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
    if (statusFeedback) {
      setStatusFeedback(null);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    // Prevent duplicate rapid submissions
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
        headers: {
          'Content-Type': 'application/json',
        },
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

      if (!response.ok) {
        console.error('Contact API request failed.', {
          status: response.status,
          code: typeof data?.code === 'string' ? data.code : 'UNSPECIFIED_API_ERROR',
        });
      }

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
    } catch (error) {
      console.error('Contact API request could not be completed.', {
        name: error instanceof Error ? error.name : 'UnknownError',
        message:
          error instanceof Error ? error.message : 'Unknown network error.',
      });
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

  const inputBaseClass = (fieldName) =>
    `w-full rounded-2xl border bg-[#070B14]/75 px-4 py-3.5 text-sm text-[#F8FAFC] placeholder-[#CBD5E1]/55 outline-none transition-all duration-300 ${
      errors[fieldName]
        ? 'border-rose-400/80 shadow-[0_0_16px_rgba(251,113,133,0.2)]'
        : focusedField === fieldName
          ? 'border-[#00D4FF] shadow-[0_0_20px_rgba(0,212,255,0.25)]'
          : 'border-white/15 hover:border-white/25'
    }`;

  return (
    <section
      id="contact"
      className="relative z-10 py-24 sm:py-32 px-4 sm:px-6 lg:px-8"
    >
      <div className="mx-auto max-w-6xl">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
          {/* Left Intro Column */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55 }}
            className="lg:col-span-5"
          >
            <div className="mb-4 flex items-center gap-3">
              <span className="h-[1px] w-10 bg-gradient-to-r from-[#00D4FF] to-[#8B5CF6]" />
              <span className="font-display text-xs font-semibold uppercase tracking-[0.28em] text-[#00D4FF]">
                Get In Touch
              </span>
            </div>

            <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold leading-tight text-[#F8FAFC]">
              LET&apos;S BUILD{' '}
              <span className="text-gradient-neon">SOMETHING AMAZING.</span>
            </h2>

            <p className="mt-5 text-sm sm:text-base leading-relaxed text-[#CBD5E1]">
              Whether you want to discuss MERN stack web development, full-stack
              project ideas, or collaboration opportunities, feel free to connect.
            </p>

            <div className="mt-8 space-y-4">
              <div className="glass-panel rounded-2xl p-4 flex items-center gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#00D4FF]/35 bg-[#00D4FF]/10 text-[#00D4FF]">
                  <MapPin className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-xs font-display uppercase tracking-wider text-[#CBD5E1]">
                    Location
                  </p>
                  <p className="text-sm font-medium text-[#F8FAFC]">
                    {PROFILE.location}
                  </p>
                </div>
              </div>

              <div className="glass-panel rounded-2xl p-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#8B5CF6]/35 bg-[#8B5CF6]/10 text-[#8B5CF6]">
                    <Mail className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-xs font-display uppercase tracking-wider text-[#CBD5E1]">
                      Direct Profiles
                    </p>
                    <p className="text-sm font-medium text-[#F8FAFC]">
                      GitHub &amp; LinkedIn
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <a
                    href={PROFILE.socials.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="GitHub Profile"
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-[#070B14] text-[#CBD5E1] hover:border-[#00D4FF] hover:text-[#00D4FF] transition-colors"
                  >
                    <Github className="h-4 w-4" />
                  </a>
                  <a
                    href={PROFILE.socials.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="LinkedIn Profile"
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-[#070B14] text-[#CBD5E1] hover:border-[#8B5CF6] hover:text-[#8B5CF6] transition-colors"
                  >
                    <Linkedin className="h-4 w-4" />
                  </a>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right Glassmorphism Contact Form */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, delay: 0.1 }}
            className="lg:col-span-7"
          >
            <form
              onSubmit={handleSubmit}
              noValidate
              className="glass-panel-strong rounded-3xl p-6 sm:p-8 shadow-glow-dual space-y-5"
            >
              {/* Invisible anti-spam honeypot */}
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

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="mb-2 block font-display text-xs font-semibold uppercase tracking-[0.18em] text-[#CBD5E1]"
                  >
                    Name
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    value={form.name}
                    onChange={handleChange}
                    onFocus={() => setFocusedField('name')}
                    onBlur={() => setFocusedField(null)}
                    placeholder="Your name"
                    disabled={isSubmitting}
                    className={inputBaseClass('name')}
                    aria-invalid={Boolean(errors.name)}
                  />
                  {errors.name && (
                    <p className="mt-1.5 text-xs text-rose-400">{errors.name}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="mb-2 block font-display text-xs font-semibold uppercase tracking-[0.18em] text-[#CBD5E1]"
                  >
                    Email
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    value={form.email}
                    onChange={handleChange}
                    onFocus={() => setFocusedField('email')}
                    onBlur={() => setFocusedField(null)}
                    placeholder="you@example.com"
                    disabled={isSubmitting}
                    className={inputBaseClass('email')}
                    aria-invalid={Boolean(errors.email)}
                  />
                  {errors.email && (
                    <p className="mt-1.5 text-xs text-rose-400">{errors.email}</p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-subject"
                  className="mb-2 block font-display text-xs font-semibold uppercase tracking-[0.18em] text-[#CBD5E1]"
                >
                  Subject
                </label>
                <input
                  id="contact-subject"
                  name="subject"
                  type="text"
                  value={form.subject}
                  onChange={handleChange}
                  onFocus={() => setFocusedField('subject')}
                  onBlur={() => setFocusedField(null)}
                  placeholder="Project collaboration, opportunity, or inquiry"
                  disabled={isSubmitting}
                  className={inputBaseClass('subject')}
                  aria-invalid={Boolean(errors.subject)}
                />
                {errors.subject && (
                  <p className="mt-1.5 text-xs text-rose-400">{errors.subject}</p>
                )}
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label
                    htmlFor="contact-message"
                    className="font-display text-xs font-semibold uppercase tracking-[0.18em] text-[#CBD5E1]"
                  >
                    Message
                  </label>
                  <span className="text-xs font-mono text-[#CBD5E1]">
                    {form.message.length} / {MAX_MESSAGE_LENGTH}
                  </span>
                </div>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={5}
                  value={form.message}
                  onChange={handleChange}
                  onFocus={() => setFocusedField('message')}
                  onBlur={() => setFocusedField(null)}
                  placeholder="Tell me about your idea or project..."
                  disabled={isSubmitting}
                  className={`${inputBaseClass('message')} resize-none`}
                  aria-invalid={Boolean(errors.message)}
                />
                {errors.message && (
                  <p className="mt-1.5 text-xs text-rose-400">{errors.message}</p>
                )}
              </div>

              {statusFeedback && (
                <div
                  role="status"
                  className={`flex items-center gap-2.5 rounded-2xl border px-4 py-3 text-xs sm:text-sm ${
                    statusFeedback.type === 'success'
                      ? 'border-[#00D4FF]/40 bg-[#00D4FF]/10 text-[#F8FAFC]'
                      : 'border-rose-400/45 bg-rose-500/10 text-rose-200'
                  }`}
                >
                  {statusFeedback.type === 'success' ? (
                    <Sparkles className="h-4 w-4 shrink-0 text-[#00D4FF]" />
                  ) : (
                    <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
                  )}
                  <span>{statusFeedback.text}</span>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                <p className="text-xs text-[#CBD5E1]">
                  Messages are delivered directly to Jay&apos;s inbox.
                </p>

                <MagneticButton
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#00D4FF] to-[#8B5CF6] px-7 py-3.5 text-sm font-display font-semibold text-[#070B14] shadow-glow-dual transition-all duration-300 hover:brightness-110 disabled:opacity-60 disabled:pointer-events-none"
                >
                  {isSubmitting ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#070B14] border-t-transparent" />
                      <span>Sending message...</span>
                    </>
                  ) : (
                    <>
                      <span>Send Message</span>
                      <Send className="h-4 w-4" />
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
