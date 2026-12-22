import { useTranslations } from "next-intl";
import { Notice } from "@/components/Notice";

export default function NotFound() {
  const t = useTranslations();
  return <Notice title={t("nf")} action={t("seeAll")} />;
}
