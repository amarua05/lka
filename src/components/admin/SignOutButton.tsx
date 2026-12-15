"use client";

import { useRouter } from "next/navigation";
import { buttonClasses } from "@/lib/button-styles";

export function SignOutButton() {
  const router = useRouter();
  return (
    <button
      onClick={async () => {
        await fetch("/api/admin/logout", { method: "POST" });
        router.push("/admin/login");
        router.refresh();
      }}
      className={buttonClasses("ghost")}
    >
      Sign out
    </button>
  );
}
