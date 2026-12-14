import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

export default createMiddleware(routing);

// Localised storefront only. /admin and /api are not translated.
export const config = { matcher: ["/((?!api|admin|_next|.*\\..*).*)"] };
