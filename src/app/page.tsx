import { redirect } from "next/navigation";
import { DEFAULT_MARKET_SLUG } from "@/lib/routes";

// Middleware already sends "/" to the default market; this is the fallback (ADR-014).
export default function Root() {
  redirect(`/${DEFAULT_MARKET_SLUG}`);
}
