import { profile } from "@/data/profile";
import type { Dictionary } from "@/i18n/translations";
import { supabase } from "@/lib/supabase";

/**
 * Contact form logic, kept apart from the UI. Messages come from the active
 * language's dictionary so validation is never left in English.
 *
 * Messages are sent via a Supabase Edge Function (`send-contact`) which uses
 * Resend on the server. No email secrets are stored in the frontend.
 */
export const TOPICS = ["project", "feedback", "hi"] as const;
export type TopicId = (typeof TOPICS)[number];

export interface ContactValues {
  name: string;
  email: string;
  topic: TopicId;
  message: string;
  /** Honeypot field for basic spam protection. Must be left empty by humans. */
  website: string;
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

/** Sends the message through the Supabase Edge Function (Resend on the server). */
export async function sendMessage(values: ContactValues, subject: string): Promise<SendResult> {
  if (!supabase) {
    throw new Error("Supabase is not configured.");
  }

  const payload = {
    name: values.name.trim(),
    email: values.email.trim(),
    topic: values.topic,
    message: values.message.trim(),
    subject,
    website: values.website, // honeypot
  };

  const { data, error } = await supabase.functions.invoke("send-contact", {
    body: payload,
  });

  if (error) {
    throw new Error(error.message || "Failed to send message.");
  }

  if (!data || data.ok !== true) {
    const message = typeof data?.error === "string" ? data.error : "Failed to send message.";
    throw new Error(message);
  }

  return "sent";
}
