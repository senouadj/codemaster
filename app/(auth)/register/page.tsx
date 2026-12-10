import type { Metadata } from "next";
import Link from "next/link";
import { AccountForm } from "@/components/auth/AccountForm";

export const metadata: Metadata = {
  title: "Create an account — CodeMaster",
};

export default function RegisterPage() {
  return (
    <>
      <p className="eyebrow">Your account</p>
      <h1>Create an account</h1>
      <p>Use your email address to set up your CodeMaster account.</p>
      <AccountForm mode="register" />
      <p>Already have an account? <Link href="/login">Log in</Link>.</p>
    </>
  );
}
