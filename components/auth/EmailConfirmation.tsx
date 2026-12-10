"use client";

import { handleAuthCallback } from "@netlify/identity";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

export function EmailConfirmation() {
  const started = useRef(false);
  const [status, setStatus] = useState<"idle" | "pending" | "error">("idle");

  useEffect(() => {
    if (started.current || !window.location.hash.startsWith("#confirmation_token=")) return;

    started.current = true;
    setStatus("pending");
    handleAuthCallback()
      .then((result) => {
        if (result?.type !== "confirmation") throw new Error("Email confirmation did not complete");
        window.location.replace("/dashboard");
      })
      .catch(() => {
        window.history.replaceState(null, "", window.location.pathname + window.location.search);
        setStatus("error");
      });
  }, []);

  if (status === "idle") return null;
  if (status === "pending") return <p className="account-feedback" role="status">Confirming your email…</p>;

  return (
    <p className="account-feedback" role="alert">
      This confirmation link could not be used. If you’ve already confirmed your email, <Link href="/login">log in</Link>.
    </p>
  );
}
