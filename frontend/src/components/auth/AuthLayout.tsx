import { Link } from "react-router-dom";
import type { ReactNode } from "react";

export default function AuthLayout({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer: ReactNode;
}) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-paper px-6 py-16">
      <div className="w-full max-w-sm">
        <Link to="/" className="font-display text-xl text-ink">
          Overture
        </Link>

        <h1 className="mt-8 font-display text-2xl text-ink">{title}</h1>
        <p className="mt-1.5 text-sm text-ink-500">{subtitle}</p>

        <div className="mt-8 rounded-lg border border-hairline bg-white p-6 shadow-panel">{children}</div>

        <p className="mt-6 text-center text-sm text-ink-500">{footer}</p>
      </div>
    </div>
  );
}
