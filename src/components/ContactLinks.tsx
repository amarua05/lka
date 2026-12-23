const LINK = "inline-flex min-h-11 items-center break-all font-medium underline decoration-org/50 underline-offset-4 hover:decoration-ink";

export function ContactLinks({ instagram, email, className = "" }: { instagram?: string; email?: string; className?: string }) {
  return (
    <p className={`flex flex-wrap gap-x-6 ${className}`}>
      {email && (
        <a href={`mailto:${email}`} className={LINK}>
          {email}
        </a>
      )}
      {instagram && (
        <a href={`https://instagram.com/${instagram}`} target="_blank" rel="noopener" className={LINK}>
          Instagram
        </a>
      )}
    </p>
  );
}
