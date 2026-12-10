"use client";

import { getUser, logout } from "@netlify/identity";
import { useEffect, useState } from "react";

export function SignOutButton() {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    void getUser();
  }, []);

  async function signOut() {
    setPending(true);
    setError(false);
    try {
      await logout();
      window.location.replace("/login");
    } catch {
      setError(true);
      setPending(false);
    }
  }

  return (
    <div>
      <button className="action" type="button" onClick={signOut} disabled={pending}>
        {pending ? "Signing out…" : "Sign out"}
      </button>
      {error && <p className="account-feedback" role="alert">Couldn’t sign out. Please try again.</p>}
    </div>
  );
}
