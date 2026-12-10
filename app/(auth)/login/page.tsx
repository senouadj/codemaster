import type { Metadata } from "next";
import Link from "next/link";
import { AccountForm } from "@/components/auth/AccountForm";

export const metadata: Metadata = {
  title: "Log in — CodeMaster",
};

export default function LoginPage() {
  return (
    <>
      <p className="eyebrow">Your account</p>
      <h1>Log in</h1>
      <p>Log in to open your CodeMaster dashboard.</p>
      <AccountForm mode="login" />
      <p>New to CodeMaster? <Link href="/register">Create an account</Link>.</p>
    </>
  );
}
