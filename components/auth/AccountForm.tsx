"use client";

import { AuthError, login, MissingIdentityError, signup } from "@netlify/identity";
import { type FormEvent, useEffect, useState } from "react";

function errorMessage(error: unknown, isRegistration: boolean) {
  if (error instanceof MissingIdentityError) {
    return "Account services are unavailable here. Try again on the published site.";
  }
  if (error instanceof AuthError) {
    if (error.status === 429) return "Too many attempts. Wait a few minutes and try again.";
    if (isRegistration && error.status === 403) return "Registration is currently unavailable.";
    if (error.status === 400 || error.status === 401 || error.status === 422) {
      return isRegistration
        ? "We couldn’t create the account. Check your email and password, or log in if you already have an account."
        : "Check your email and password. If you just signed up, confirm your email before logging in.";
    }
  }
  return "Account services are temporarily unavailable. Please try again.";
}

export function AccountForm({ mode }: { mode: "login" | "register" }) {
  const [ready, setReady] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [awaitingConfirmation, setAwaitingConfirmation] = useState(false);
  const isRegistration = mode === "register";

  useEffect(() => {
    setReady(true);
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!ready || pending) return;

    const fields = new FormData(event.currentTarget);
    const email = String(fields.get("email") ?? "").trim();
    const password = String(fields.get("password") ?? "");
    const name = String(fields.get("name") ?? "").trim();
    if (isRegistration && !name) {
      setError("Enter your name to continue.");
      return;
    }

    setError("");
    setPending(true);
    try {
      if (isRegistration) {
        const user = await signup(email, password, { full_name: name });
        if (!user.confirmedAt) {
          setAwaitingConfirmation(true);
          return;
        }
      } else {
        await login(email, password);
      }
      window.location.replace("/dashboard");
    } catch (cause) {
      setError(errorMessage(cause, isRegistration));
    } finally {
      setPending(false);
    }
  }

  if (awaitingConfirmation) {
    return (
      <p className="account-feedback" role="status">
        Check your inbox and open the confirmation link before logging in.
      </p>
    );
  }

  return (
    <form className="account-form" method="post" onSubmit={submit} aria-busy={pending}>
      {isRegistration && (
        <label>
          Name
          <input name="name" autoComplete="name" maxLength={80} required />
        </label>
      )}
      <label>
        Email address
        <input name="email" type="email" autoComplete="username" maxLength={254} required />
      </label>
      <label>
        Password
        <input
          name="password"
          type="password"
          autoComplete={isRegistration ? "new-password" : "current-password"}
          minLength={isRegistration ? 8 : undefined}
          aria-describedby={isRegistration ? "password-hint" : undefined}
          required
        />
      </label>
      {isRegistration && <small id="password-hint">Use at least 8 characters.</small>}
      {error && <p className="account-feedback" role="alert">{error}</p>}
      <button className="action" type="submit" disabled={!ready || pending}>
        {pending ? "Please wait…" : isRegistration ? "Create account" : "Log in"}
      </button>
      <noscript>Enable JavaScript to use your CodeMaster account.</noscript>
    </form>
  );
}
