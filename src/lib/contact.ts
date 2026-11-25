import { profile } from "@/data/profile";
import type { Dictionary } from "@/i18n/translations";

/**
 * Contact form logic, kept apart from the UI. Messages come from the active
 * language's dictionary so validation is never left in English.
 *
 * There is no server behind this site. By default a valid message is handed
 * to the visitor's own email app as a ready-to-send draft. To send from the
 * page instead, set CONTACT_ENDPOINT to any service that accepts a JSON POST
 * (Formspree, Basin, your own function…) — the form will use it automatically.
 */
export const CONTACT_ENDPOINT = "";

export const TOPICS = ["project", "feedback", "hi"] as const;
export type TopicId = (typeof TOPICS)[number];

export interface ContactValues {
  name: string;
  email: string;
  topic: TopicId;
  message: string;
}

export type ContactField = "name" | "email" | "message";
export type ContactErrors = Partial<Record<ContactField, string>>;
export type ValidationCopy = Dictionary["contact"]["form"]["validation"];

export const MESSAGE_MIN = 20;
export const MESSAGE_MAX = 1000;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateField(field: ContactField, raw: string, copy: ValidationCopy): string | undefined {
  const value = raw.trim();

  if (field === "name") {
    if (!value) return copy.nameRequired;
    if (value.length < 2) return copy.nameShort;
    return undefined;
  }

  if (field === "email") {
    if (!value) return copy.emailRequired;
    if (!EMAIL_PATTERN.test(value)) return copy.emailInvalid;
    return undefined;
  }

  if (!value) return copy.messageRequired;
  if (value.length < MESSAGE_MIN) {
    return copy.messageShort(MESSAGE_MIN - value.length);
  }
  if (value.length > MESSAGE_MAX) {
    return copy.messageLong(value.length - MESSAGE_MAX, MESSAGE_MAX.toLocaleString());
  }
  return undefined;
}

export function validateAll(values: ContactValues, copy: ValidationCopy): ContactErrors {
  const errors: ContactErrors = {};
  (["name", "email", "message"] as const).forEach((field) => {
    const error = validateField(field, values[field], copy);
    if (error) errors[field] = error;
  });
  return errors;
}

export function composePlainText(values: ContactValues): string {
  return `${values.message.trim()}\n\n— ${values.name.trim()} (${values.email.trim()})`;
}

export function buildMailto(values: ContactValues, subject: string): string {
  return `mailto:${profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(
    composePlainText(values)
  )}`;
}

export type SendResult = "sent" | "draft";

/** Sends via CONTACT_ENDPOINT when configured, otherwise opens a draft in the visitor's email app. */
export async function sendMessage(values: ContactValues, subject: string): Promise<SendResult> {
  if (CONTACT_ENDPOINT) {
    const response = await fetch(CONTACT_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ ...values, name: values.name.trim(), email: values.email.trim() }),
    });
    if (!response.ok) throw new Error(`Contact endpoint responded with ${response.status}`);
    return "sent";
  }

  window.location.href = buildMailto(values, subject);
  return "draft";
}
