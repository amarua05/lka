"use client";

import { useState } from "react";
import { buttonClasses } from "@/lib/button-styles";

const ERRORS: Record<string, string> = {
  wrong_password: "The current password isn't right.",
  validation: "The new password needs 10 to 72 characters.",
  rate_limited: "Too many tries. Wait 15 minutes, then try again.",
};

const FIELDS = [
  { name: "currentPassword", label: "Current password", autoComplete: "current-password" },
  { name: "newPassword", label: "New password (at least 10 characters)", autoComplete: "new-password", minLength: 10 },
  { name: "repeat", label: "New password again", autoComplete: "new-password" },
];

export function PasswordForm() {
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const { repeat, ...body } = Object.fromEntries(new FormData(form));
    setSaved(false);
    setError(null);
    if (body.newPassword !== repeat) return setError("The two new passwords don't match.");
    setSubmitting(true);
    try {
      const res = await fetch("/api/admin/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (res.ok) {
        form.reset();
        setSaved(true);
      } else {
        const data = await res.json().catch(() => ({}));
        setError(ERRORS[data.error] ?? "Could not change the password. Reload the page and try again.");
      }
    } catch {
      setError("Could not change the password. Check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      {FIELDS.map(({ label, ...input }) => (
        <label key={input.name} className="block text-sm text-ink">
          {label}
          <input type="password" required {...input} className="mt-1 w-full rounded-sm border border-line bg-card px-3 py-2" />
        </label>
      ))}
      {saved && (
        <p role="status" className="text-sm text-ok">
          Password changed. Every other device has been signed out.
        </p>
      )}
      {error && (
        <p role="alert" className="text-sm text-bad">
          {error}
        </p>
      )}
      <button disabled={submitting} className={buttonClasses("primary")}>
        Change password
      </button>
    </form>
  );
}
