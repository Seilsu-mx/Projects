"use client";

import * as React from "react";
import NextLink from "next/link";
import { useMarketSlug } from "./market-context";
import { withMarket } from "@/lib/routes";

type Props = React.ComponentProps<typeof NextLink>;

/**
 * Drop-in replacement for next/link that keeps navigation inside the active
 * market: <Link href="/pricing"> renders /mx/pricing. Use it for every
 * internal link (ADR-014).
 */
export default function Link({ href, ...props }: Props) {
  const slug = useMarketSlug();
  const target = typeof href === "string" ? withMarket(slug, href) : href.pathname ? { ...href, pathname: withMarket(slug, href.pathname) } : href;
  return <NextLink href={target} {...props} />;
}
