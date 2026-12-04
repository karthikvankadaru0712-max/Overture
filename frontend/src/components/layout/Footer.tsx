export default function Footer() {
  return (
    <footer className="bg-ink py-10">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 text-sm text-ink-300 md:flex-row">
        <span className="font-display text-paper">Overture</span>
        <span>© {new Date().getFullYear()} Overture. Built for students, not recruiters.</span>
      </div>
    </footer>
  );
}
