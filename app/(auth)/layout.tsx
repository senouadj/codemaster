export default function AuthLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return <section className="account-shell">{children}</section>;
}
