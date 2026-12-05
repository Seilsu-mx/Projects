import Link from "@/components/routing/link";
import { Layers } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/app/page-header";

export function NoCase() {
  return (
    <EmptyState
      Icon={Layers}
      title="No case open yet"
      description="Your incorporation case opens when you submit your company structure for professional review."
      action={<Button asChild><Link href="/app/company">Open company builder</Link></Button>}
    />
  );
}
