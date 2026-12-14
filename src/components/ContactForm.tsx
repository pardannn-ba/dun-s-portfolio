import { Check, Copy, CornerDownLeft, Mail, RotateCcw } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { AlertIcon } from "@/components/icons";
import { keyClass } from "@/components/Key";
import { Magnetic } from "@/components/Magnetic";
import { profile } from "@/data/profile";
import { useI18n } from "@/lib/i18n";
import {
  buildMailto,
  composePlainText,
  MESSAGE_MAX,
  sendMessage,
  TOPICS,
  validateAll,
  type ContactField,
  type ContactValues,
  type SendResult,
  type TopicId,
} from "@/lib/contact";
import { copyText } from "@/lib/clipboard";
import { cn } from "@/utils/cn";

const INITIAL: ContactValues = { name: "", email: "", topic: TOPICS[0], message: "", website: "" };
const FIELDS: ContactField[] = ["name", "email", "message"];

type Status =
  | { kind: "idle" | "sending" | "failed" }
  | { kind: "done"; result: SendResult; values: ContactValues };

/** Split a localized sentence around an address so the address keeps its own element. */
function withEmail(
  text: string,
  email: string,
  render: (address: string) => ReactNode = (address) => <strong className="font-semibold">{address}</strong>
) {
  const at = text.indexOf(email);
  if (at < 0) return text;
  return (
    <>
      {text.slice(0, at)}
      {render(email)}
      {text.slice(at + email.length)}
    </>
  );
}

function Field({
  id,
  label,
  error,
  aside,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  aside?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor={id} className="label">
          {label}
        </label>
        {aside}
      </div>
      <div className="mt-2">{children}</div>
      <p
        id={`${id}-error`}
        className={cn("mt-2 flex items-start gap-1.5 text-[0.88rem] leading-snug text-danger", !error && "hidden")}
      >
        <AlertIcon className="mt-[0.1rem] size-4 shrink-0" />
        <span>{error}</span>
      </p>
    </div>
  );
}

export function ContactForm() {
  const { content } = useI18n();
  const { form } = content.contact;
  const [values, setValues] = useState<ContactValues>(INITIAL);
  const [touched, setTouched] = useState<Record<ContactField, boolean>>({
    name: false,
    email: false,
    message: false,
  });
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [noticeCount, setNoticeCount] = useState(0);
  const [copied, setCopied] = useState(false);
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);
  const doneRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (status.kind === "done") doneRef.current?.focus();
  }, [status.kind]);

  // Derived from the active dictionary, so a language switch instantly
  // translates any message already on screen.
  const errors = validateAll(values, form.validation);
  const errorFor = (field: ContactField) => (touched[field] ? errors[field] : undefined);

  const change = (field: keyof ContactValues, value: string) => {
    setValues((previous) => ({ ...previous, [field]: value }));
  };

  const blur = (field: ContactField) => {
    setTouched((previous) => ({ ...previous, [field]: true }));
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status.kind === "sending") return;

    const invalid = FIELDS.filter((field) => errors[field]);
    setTouched({ name: true, email: true, message: true });
    if (invalid.length > 0) {
      setNoticeCount(invalid.length);
      const refs = { name: nameRef, email: emailRef, message: messageRef };
      refs[invalid[0]].current?.focus();
      return;
    }

    setNoticeCount(0);
    setStatus({ kind: "sending" });
    const subject = form.topicLabels[values.topic] + form.subjectFrom(values.name.trim());
    try {
      const result = await sendMessage(values, subject);
      setStatus({ kind: "done", result, values });
    } catch {
      setStatus({ kind: "failed" });
    }
  };

  const reset = () => {
    setValues(INITIAL);
    setTouched({ name: false, email: false, message: false });
    setCopied(false);
    setNoticeCount(0);
    setStatus({ kind: "idle" });
  };

  const copyMessage = async (sentValues: ContactValues) => {
    setCopied(await copyText(composePlainText(sentValues)));
  };

  if (status.kind === "done") {
    const sent = status.result === "sent";
    const done = form.done;
    const body = sent
      ? done.sentBody(status.values.name.trim(), status.values.email.trim())
      : done.draftBody(status.values.name.trim(), profile.email);

    return (
      <motion.div
        className="rounded-[1.75rem] border border-line bg-surface p-6 sm:p-10"
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      >
        <motion.span
          className="key key-accent h-20 w-20"
          aria-hidden="true"
          initial={{ scale: 0.4, rotate: -14 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 280, damping: 13, delay: 0.1 }}
        >
          <Check className="size-9" strokeWidth={2.5} />
        </motion.span>
        <h2 ref={doneRef} tabIndex={-1} className="display mt-8 text-[2.5rem] outline-none sm:text-[3.25rem]">
          {sent ? done.sent : done.draft}
        </h2>
        <p className="mt-4 max-w-[52ch] text-[1.08rem]">
          {withEmail(body, sent ? status.values.email.trim() : profile.email)}
        </p>
        {!sent && (
          <div className="mt-7 rounded-2xl border border-line bg-bg p-4 sm:p-5">
            <p className="text-[0.95rem]">
              <strong className="font-semibold">{done.nothingOpened}</strong> {done.nothingOpenedBody}
            </p>
            <div className="mt-4 flex flex-wrap gap-x-3 gap-y-4">
              <button
                type="button"
                onClick={() => copyMessage(status.values)}
                className={keyClass({ size: "sm" })}
              >
                {copied ? (
                  <Check className="size-4" aria-hidden="true" />
                ) : (
                  <Copy className="size-4" aria-hidden="true" />
                )}
                {copied ? content.contact.copied : done.copyMessage}
              </button>
              <a
                href={buildMailto(
                  status.values,
                  form.topicLabels[status.values.topic] + form.subjectFrom(status.values.name.trim())
                )}
                className={keyClass({ size: "sm" })}
              >
                <Mail className="size-4" aria-hidden="true" />
                {done.openDraft}
              </a>
            </div>
            <p className="sr-only" role="status">
              {copied ? done.copiedStatus : ""}
            </p>
          </div>
        )}
        <button type="button" onClick={reset} className={cn(keyClass({ variant: "accent", size: "md" }), "mt-8")}>
          <RotateCcw className="size-4" aria-hidden="true" />
          {done.writeAnother}
        </button>
      </motion.div>
    );
  }

  const sending = status.kind === "sending";
  const length = values.message.trim().length;

  return (
    <form
      onSubmit={submit}
      noValidate
      className="rounded-[1.75rem] border border-line bg-surface p-5 sm:p-8"
      aria-describedby="contact-form-note"
    >
      <p id="contact-form-note" className="text-[0.9rem] text-muted">
        {form.note}
      </p>
      {/* Honeypot field for basic spam protection (hidden from humans). */}
      <div className="absolute left-[-9999px] top-auto h-0 w-0 overflow-hidden" aria-hidden="true">
        <label htmlFor="contact-website">Website</label>
        <input
          id="contact-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={values.website}
          onChange={(event) => change("website", event.target.value)}
        />
      </div>
      <div className="mt-6 grid gap-6 sm:grid-cols-2">
        <Field id="contact-name" label={form.nameLabel} error={errorFor("name")}>
          <input
            ref={nameRef}
            id="contact-name"
            name="name"
            type="text"
            autoComplete="name"
            required
            className="field bg-bg"
            value={values.name}
            onChange={(event) => change("name", event.target.value)}
            onBlur={() => blur("name")}
            aria-invalid={Boolean(errorFor("name"))}
            aria-describedby={errorFor("name") ? "contact-name-error" : undefined}
          />
        </Field>
        <Field id="contact-email" label={form.emailLabel} error={errorFor("email")}>
          <input
            ref={emailRef}
            id="contact-email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            required
            placeholder="name@example.com"
            className="field bg-bg"
            value={values.email}
            onChange={(event) => change("email", event.target.value)}
            onBlur={() => blur("email")}
            aria-invalid={Boolean(errorFor("email"))}
            aria-describedby={errorFor("email") ? "contact-email-error" : undefined}
          />
        </Field>
      </div>
      <fieldset className="mt-7">
        <legend className="label">{form.topicLegend}</legend>
        <div className="mt-3 flex flex-wrap gap-x-2.5 gap-y-4">
          {TOPICS.map((topic: TopicId) => (
            <label key={topic} className={keyClass({ variant: "toggle", size: "sm", className: "cursor-pointer" })}>
              <input
                type="radio"
                name="topic"
                value={topic}
                className="sr-only"
                checked={values.topic === topic}
                onChange={() => setValues((previous) => ({ ...previous, topic }))}
              />
              {form.topicLabels[topic]}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="mt-8">
        <Field
          id="contact-message"
          label={form.messageLabel}
          error={errorFor("message")}
          aside={
            <span
              className={cn("font-mono text-[0.75rem] text-muted", length > MESSAGE_MAX && "text-danger")}
              aria-hidden="true"
            >
              {length}/{MESSAGE_MAX}
            </span>
          }
        >
          <textarea
            ref={messageRef}
            id="contact-message"
            name="message"
            rows={6}
            required
            className="field min-h-40 resize-y bg-bg"
            value={values.message}
            onChange={(event) => change("message", event.target.value)}
            onBlur={() => blur("message")}
            aria-invalid={Boolean(errorFor("message"))}
            aria-describedby={errorFor("message") ? "contact-message-error" : undefined}
          />
        </Field>
      </div>
      {status.kind === "failed" && (
        <p
          role="alert"
          className="mt-6 flex items-start gap-2 rounded-2xl border border-danger p-4 text-[0.95rem] text-danger"
        >
          <AlertIcon className="mt-0.5 size-5 shrink-0" />
          <span>
            {withEmail(
              form.failed(profile.email),
              profile.email,
              (address) => (
                <a className="underline" href={`mailto:${address}`}>
                  {address}
                </a>
              )
            )}
          </span>
        </p>
      )}
      <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-5">
        <Magnetic>
          <button type="submit" disabled={sending} className={keyClass({ variant: "accent", size: "lg" })}>
            {sending ? form.sending : form.send}
            <CornerDownLeft className="size-[1.1rem]" aria-hidden="true" />
          </button>
        </Magnetic>
        <p className="max-w-[34ch] text-[0.85rem] leading-snug text-muted">{form.mailtoNote}</p>
      </div>
      <p className="sr-only" role="alert">
        {noticeCount ? form.validation.summary(noticeCount) : ""}
      </p>
    </form>
  );
}
