"use client";

import * as React from "react";
import Link from "@/components/routing/link";
import { useMarketPathname } from "@/components/routing/market-context";
import * as Dialog from "@radix-ui/react-dialog";
import {
  BarChart3, Briefcase, Building2, CreditCard, FileStack, FolderOpen, Home, Layers, LifeBuoy, ListChecks, LogOut, Menu,
  Receipt, Settings, ShieldCheck, Sparkles, Tags, UserCog, Users, X,
} from "lucide-react";
import { LogoMark, Wordmark } from "@/components/brand/logo";
import { signOutAction } from "@/server/actions/auth";
import { cn } from "@/lib/utils";

type NavGroup = { label?: string; items: { href: string; label: string; Icon: typeof Home; exact?: boolean }[] };

const appNav: NavGroup[] = [
  { items: [{ href: "/app", label: "Dashboard", Icon: Home, exact: true }, { href: "/app/onboarding", label: "Onboarding", Icon: ListChecks }] },
  {
    label: "Company",
    items: [
      { href: "/app/company", label: "Company builder", Icon: Building2 },
      { href: "/app/incorporation", label: "Incorporation", Icon: Layers },
      { href: "/app/progress", label: "Progress", Icon: BarChart3 },
      { href: "/app/documents", label: "Documents", Icon: FolderOpen },
      { href: "/app/shareholders", label: "Shareholders", Icon: Users },
    ],
  },
  {
    label: "Account",
    items: [
      { href: "/app/payments", label: "Payments", Icon: Receipt },
      { href: "/app/services", label: "Services", Icon: Sparkles },
      { href: "/app/support", label: "Support", Icon: LifeBuoy },
      { href: "/app/settings", label: "Settings", Icon: Settings },
    ],
  },
];

const adminNav: NavGroup[] = [
  { items: [{ href: "/admin", label: "Overview", Icon: Home, exact: true }] },
  {
    label: "Operations",
    items: [
      { href: "/admin/cases", label: "Cases", Icon: Briefcase },
      { href: "/admin/customers", label: "Customers", Icon: Users },
      { href: "/admin/documents", label: "Document review", Icon: FileStack },
      { href: "/admin/providers", label: "Providers", Icon: ShieldCheck },
    ],
  },
  {
    label: "Configuration",
    items: [
      { href: "/admin/pricing", label: "Pricing", Icon: Tags },
      { href: "/admin/payments", label: "Payments", Icon: CreditCard },
      { href: "/admin/team", label: "Team & roles", Icon: UserCog },
    ],
  },
];

export function DashboardShell({
  variant,
  user,
  roleLabel,
  children,
}: {
  variant: "app" | "admin";
  user: { name?: string | null; email?: string | null };
  roleLabel: string;
  children: React.ReactNode;
}) {
  const pathname = useMarketPathname();
  const [open, setOpen] = React.useState(false);
  React.useEffect(() => setOpen(false), [pathname]);
  const groups = variant === "app" ? appNav : adminNav;
  const isAdmin = variant === "admin";

  const sidebar = (
    <div className={cn("flex h-full flex-col", isAdmin ? "bg-ink text-white" : "bg-mist-2")}>
      <div className="flex h-14 items-center gap-2.5 px-4">
        <Link href={isAdmin ? "/admin" : "/app"} className="flex items-center gap-2.5">
          <Wordmark tone={isAdmin ? "white" : "ink"} className="text-[18px]" />
        </Link>
        {isAdmin && <span className="rounded border border-white/15 px-1.5 py-px font-mono text-[10px] uppercase tracking-wider text-white/60">Admin</span>}
      </div>
      <nav className="flex-1 overflow-y-auto px-3 py-2">
        {groups.map((g, i) => (
          <div key={i} className="mb-5">
            {g.label && <p className={cn("mb-1.5 px-2 font-mono text-[10.5px] uppercase tracking-wider", isAdmin ? "text-white/35" : "text-slate-2")}>{g.label}</p>}
            <ul className="space-y-px">
              {g.items.map(({ href, label, Icon, exact }) => {
                const active = exact ? pathname === href : pathname === href || pathname.startsWith(href + "/");
                return (
                  <li key={href}>
                    <Link
                      href={href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex h-8 items-center gap-2.5 rounded-md px-2 text-[13.5px] transition-colors",
                        isAdmin
                          ? active ? "bg-white/10 font-medium text-white" : "text-white/60 hover:bg-white/5 hover:text-white"
                          : active ? "bg-white font-medium text-ink shadow-soft ring-1 ring-line" : "text-ink-2/80 hover:bg-white/70 hover:text-ink",
                      )}
                    >
                      <Icon className="size-4" strokeWidth={1.75} />
                      {label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
      <div className={cn("border-t p-3", isAdmin ? "border-white/10" : "border-line")}>
        <div className="flex items-center gap-2.5 rounded-md px-2 py-1.5">
          <span className={cn("grid size-8 shrink-0 place-items-center rounded-full text-[12px] font-semibold", isAdmin ? "bg-white/10" : "bg-ink text-white")}>
            {(user.name ?? user.email ?? "?").slice(0, 1).toUpperCase()}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-medium">{user.name ?? user.email}</p>
            <p className={cn("truncate text-[11.5px]", isAdmin ? "text-white/45" : "text-slate")}>{roleLabel}</p>
          </div>
          <form action={signOutAction}>
            <button type="submit" aria-label="Sign out" title="Sign out" className={cn("grid size-8 place-items-center rounded-md", isAdmin ? "text-white/50 hover:bg-white/10 hover:text-white" : "text-slate hover:bg-white hover:text-ink")}>
              <LogOut className="size-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-dvh">
      <aside className={cn("sticky top-0 hidden h-dvh w-60 shrink-0 border-r lg:block", isAdmin ? "border-ink" : "border-line")}>{sidebar}</aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line bg-white/85 px-4 backdrop-blur lg:hidden">
          <Link href={isAdmin ? "/admin" : "/app"} className="flex items-center gap-2"><LogoMark className="size-7" />{isAdmin && <span className="text-[13px] font-medium">Admin</span>}</Link>
          <Dialog.Root open={open} onOpenChange={setOpen}>
            <Dialog.Trigger asChild>
              <button className="grid size-9 place-items-center rounded-md hover:bg-mist" aria-label="Open navigation"><Menu className="size-5" /></button>
            </Dialog.Trigger>
            <Dialog.Portal>
              <Dialog.Overlay className="fixed inset-0 z-50 bg-ink/30 backdrop-blur-sm" />
              <Dialog.Content className="fixed inset-y-0 left-0 z-50 w-72 shadow-float">
                <Dialog.Title className="sr-only">Navigation</Dialog.Title>
                {sidebar}
                <Dialog.Close asChild>
                  <button className={cn("absolute right-3 top-3 grid size-8 place-items-center rounded-md", isAdmin ? "text-white/70" : "")} aria-label="Close"><X className="size-4" /></button>
                </Dialog.Close>
              </Dialog.Content>
            </Dialog.Portal>
          </Dialog.Root>
        </div>
        {children}
      </div>
    </div>
  );
}
