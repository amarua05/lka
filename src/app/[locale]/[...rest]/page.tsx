import { notFound } from "next/navigation";

// Without this, unknown addresses get Next's bare 404 instead of ours in the visitor's language.
export default function UnknownPage() {
  notFound();
}
