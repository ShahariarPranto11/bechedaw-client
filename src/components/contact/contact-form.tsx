"use client";

import { useState, type FormEvent } from "react";
import { cn } from "cn";
import { CheckCircle2, Loader2, Send } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const topics = [
  "General Inquiry",
  "Seller Verification",
  "Order & Payment",
  "Report a Listing",
  "Partnership",
] as const;

type Topic = (typeof topics)[number];

interface FormValues {
  name: string;
  email: string;
  subject: string;
  message: string;
}

type FormErrors = Partial<Record<keyof FormValues, string>>;

const INITIAL_VALUES: FormValues = {
  name: "",
  email: "",
  subject: "",
  message: "",
};

const MAX_MESSAGE_LENGTH = 1000;

function validate(values: FormValues): FormErrors {
  const errors: FormErrors = {};
  if (values.name.trim().length < 2) {
    errors.name = "Please enter your full name (at least 2 characters).";
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    errors.email = "Please enter a valid email address.";
  }
  if (values.subject.trim().length < 4) {
    errors.subject = "Please enter a short subject (at least 4 characters).";
  }
  if (values.message.trim().length < 15) {
    errors.message =
      "Please share a few more details (at least 15 characters).";
  }
  return errors;
}

export function ContactForm() {
  const [topic, setTopic] = useState<Topic>("General Inquiry");
  const [values, setValues] = useState<FormValues>(INITIAL_VALUES);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState<{
    referenceId: string;
    topic: Topic;
    email: string;
  } | null>(null);

  function updateField<K extends keyof FormValues>(
    field: K,
    value: FormValues[K]
  ) {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validationErrors = validate(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);

    const referenceId = `BDW-${Math.floor(1000 + Math.random() * 9000)}`;
    const submittedEmail = values.email.trim();
    const submittedTopic = topic;

    window.setTimeout(() => {
      setSubmitting(false);
      setSubmitted({
        referenceId,
        topic: submittedTopic,
        email: submittedEmail,
      });
    }, 650);
  }

  function handleReset() {
    setValues(INITIAL_VALUES);
    setTopic("General Inquiry");
    setErrors({});
    setSubmitted(null);
  }

  if (submitted) {
    return (
      <div className="flex h-full flex-col items-center justify-center rounded-3xl border border-border bg-card p-8 text-center shadow-elevated ring-1 ring-ink/[0.04] sm:p-10">
        <span className="flex size-14 items-center justify-center rounded-2xl bg-success-soft text-success">
          <CheckCircle2 className="size-7" />
        </span>

        <h2 className="mt-5 font-heading text-2xl font-bold text-ink">
          Message received
        </h2>
        <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
          Thank you for reaching out about{" "}
          <span className="font-semibold text-ink">{submitted.topic}</span>. Our
          support team will reply to{" "}
          <span className="font-semibold text-ink">{submitted.email}</span>{" "}
          within 24 hours.
        </p>

        <div className="mt-6 rounded-xl border border-border bg-surface-tinted/70 px-5 py-3">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            Reference ID
          </p>
          <p className="mt-0.5 font-mono text-lg font-bold tracking-wider text-ink">
            {submitted.referenceId}
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          size="xl"
          className="mt-7"
          onClick={handleReset}
        >
          Send Another Message
        </Button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="flex h-full flex-col rounded-3xl border border-border bg-card p-6 shadow-elevated ring-1 ring-ink/[0.04] sm:p-8"
    >
      <div>
        <h2 className="font-heading text-xl font-bold text-ink sm:text-2xl">
          Send us a message
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Choose a topic below so your request reaches the right moderator
          faster.
        </p>
      </div>

      {/* Topic selector chips */}
      <fieldset className="mt-6">
        <legend className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
          Topic
        </legend>
        <div className="mt-2.5 flex flex-wrap gap-2">
          {topics.map((item) => {
            const active = topic === item;
            return (
              <button
                key={item}
                type="button"
                aria-pressed={active}
                onClick={() => setTopic(item)}
                className={cn(
                  "rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all duration-200",
                  active
                    ? "border-brand bg-brand text-brand-foreground shadow-sm"
                    : "border-border bg-surface-tinted/60 text-foreground hover:border-brand/45 hover:bg-brand-soft/50 hover:text-brand"
                )}
              >
                {item}
              </button>
            );
          })}
        </div>
      </fieldset>

      {/* Form fields */}
      <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="contact-name" className="text-sm font-medium text-ink">
            Full Name
          </Label>
          <Input
            id="contact-name"
            type="text"
            autoComplete="name"
            placeholder="e.g. Arifuzzaman Khan"
            value={values.name}
            aria-invalid={Boolean(errors.name)}
            onChange={(event) => updateField("name", event.target.value)}
            className="h-11 rounded-xl bg-surface-tinted/45 px-3.5 focus-visible:bg-card"
          />
          {errors.name && (
            <p role="alert" className="text-xs text-destructive">
              {errors.name}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="contact-email" className="text-sm font-medium text-ink">
            Email Address
          </Label>
          <Input
            id="contact-email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={values.email}
            aria-invalid={Boolean(errors.email)}
            onChange={(event) => updateField("email", event.target.value)}
            className="h-11 rounded-xl bg-surface-tinted/45 px-3.5 focus-visible:bg-card"
          />
          {errors.email && (
            <p role="alert" className="text-xs text-destructive">
              {errors.email}
            </p>
          )}
        </div>
      </div>

      <div className="mt-5 space-y-2">
        <Label htmlFor="contact-subject" className="text-sm font-medium text-ink">
          Subject
        </Label>
        <Input
          id="contact-subject"
          type="text"
          placeholder="Brief summary of your question"
          value={values.subject}
          aria-invalid={Boolean(errors.subject)}
          onChange={(event) => updateField("subject", event.target.value)}
          className="h-11 rounded-xl bg-surface-tinted/45 px-3.5 focus-visible:bg-card"
        />
        {errors.subject && (
          <p role="alert" className="text-xs text-destructive">
            {errors.subject}
          </p>
        )}
      </div>

      <div className="mt-5 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <Label
            htmlFor="contact-message"
            className="text-sm font-medium text-ink"
          >
            Message
          </Label>
          <span className="text-xs text-muted-foreground">
            {values.message.length}/{MAX_MESSAGE_LENGTH}
          </span>
        </div>
        <Textarea
          id="contact-message"
          rows={5}
          maxLength={MAX_MESSAGE_LENGTH}
          placeholder="Include relevant order IDs, listing links, or details so we can help faster…"
          value={values.message}
          aria-invalid={Boolean(errors.message)}
          onChange={(event) => updateField("message", event.target.value)}
          className="min-h-32 rounded-xl bg-surface-tinted/45 px-3.5 py-3 focus-visible:bg-card"
        />
        {errors.message && (
          <p role="alert" className="text-xs text-destructive">
            {errors.message}
          </p>
        )}
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-muted-foreground">
          Typically replies within 24 hours (Sat–Thu).
        </p>
        <Button
          type="submit"
          variant="brand"
          size="xl"
          disabled={submitting}
          className="w-full sm:w-auto sm:min-w-[190px]"
        >
          {submitting ? (
            <>
              <Loader2 className="animate-spin" />
              Sending message…
            </>
          ) : (
            <>
              <Send />
              Send Message
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
