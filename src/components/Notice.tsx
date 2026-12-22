import { Link } from "@/i18n/navigation";
import { buttonClasses } from "@/lib/button-styles";

/** A page that says one thing and offers one way on: empty cart, order placed, page not found. */
export function Notice({ title, action, href = "/", children }: { title: string; action: string; href?: string; children?: React.ReactNode }) {
  return (
    <main id="main" tabIndex={-1} className="wrap py-20 outline-none sm:py-28">
      <h1 className="max-w-2xl text-3xl sm:text-4xl">{title}</h1>
      {children && <p className="mt-4 max-w-xl text-lg text-mut">{children}</p>}
      <Link href={href} className={buttonClasses("primary", { className: "mt-8" })}>
        {action}
      </Link>
    </main>
  );
}
