"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "cn";
import {
  ArrowLeft,
  CreditCard,
  Heart,
  LayoutDashboard,
  List,
  LogOut,
  Menu,
  Package,
  PlusCircle,
  ShieldCheck,
  ShoppingBag,
  Star,
  Store,
  Tags,
  UserRound,
  Users,
  type LucideIcon,
} from "lucide-react";

import { Logo } from "@/components/shared/logo";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { toast } from "@/components/ui/toast";
import { useCurrentUser } from "@/hooks/use-current-user";

export type DashboardIconName =
  | "overview"
  | "orders"
  | "reviews"
  | "wishlist"
  | "seller"
  | "profile"
  | "listings"
  | "create"
  | "sales"
  | "purchases"
  | "users"
  | "categories"
  | "transactions"
  | "moderation";

const ICON_MAP: Record<DashboardIconName, LucideIcon> = {
  overview: LayoutDashboard,
  orders: Package,
  reviews: Star,
  wishlist: Heart,
  seller: Store,
  profile: UserRound,
  listings: List,
  create: PlusCircle,
  sales: ShoppingBag,
  purchases: Package,
  users: Users,
  categories: Tags,
  transactions: CreditCard,
  moderation: ShieldCheck,
};

export interface DashboardNavItem {
  label: string;
  href: string;
  icon: DashboardIconName;
  exact?: boolean;
}

interface DashboardShellProps {
  portalLabel: string;
  navItems: DashboardNavItem[];
  children: ReactNode;
}

function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

function isNavItemActive(pathname: string, item: DashboardNavItem) {
  if (item.exact) return pathname === item.href;
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

function SidebarContent({
  portalLabel,
  navItems,
  pathname,
  onNavigate,
  onSignOut,
}: {
  portalLabel: string;
  navItems: DashboardNavItem[];
  pathname: string;
  onNavigate?: () => void;
  onSignOut: () => void;
}) {
  const { user } = useCurrentUser();

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-border px-5 py-4">
        <Logo />
        <p className="mt-2 inline-flex rounded-md bg-brand-soft px-2 py-0.5 text-[11px] font-semibold text-brand">
          {portalLabel}
        </p>
      </div>

      <nav
        aria-label={portalLabel}
        className="flex-1 space-y-1 overflow-y-auto px-3 py-4"
      >
        {navItems.map((item) => {
          const Icon = ICON_MAP[item.icon];
          const active = isNavItemActive(pathname, item);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-brand-soft text-brand"
                  : "text-muted-foreground hover:bg-muted hover:text-ink",
              )}
            >
              <Icon className="size-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="space-y-2 border-t border-border p-3">
        {user && (
          <div className="flex items-center gap-2.5 rounded-xl bg-surface-tinted/70 px-3 py-2.5">
            <Avatar className="size-9 shrink-0">
              {user.profileImage && (
                <AvatarImage src={user.profileImage} alt={user.name} />
              )}
              <AvatarFallback className="bg-ink-soft text-xs font-semibold text-ink">
                {getInitials(user.name)}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-ink">
                {user.name}
              </p>
              <p className="truncate text-[11px] text-muted-foreground">
                {user.email}
              </p>
            </div>
          </div>
        )}

        <Link
          href="/"
          onClick={onNavigate}
          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-ink"
        >
          <ArrowLeft className="size-3.5" />
          Back to Marketplace
        </Link>

        <button
          type="button"
          onClick={() => {
            onNavigate?.();
            onSignOut();
          }}
          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-destructive transition-colors hover:bg-destructive/10"
        >
          <LogOut className="size-3.5" />
          Logout
        </button>
      </div>
    </div>
  );
}

export function DashboardShell({
  portalLabel,
  navItems,
  children,
}: DashboardShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, signOut } = useCurrentUser();
  const [mobileOpen, setMobileOpen] = useState(false);

  async function handleSignOut() {
    await signOut();
    toast.add({
      title: "Signed out",
      description: "You have been logged out of Bechedaw.com.",
      type: "info",
    });
    router.push("/");
    router.refresh();
  }

  return (
    <div className="flex min-h-dvh w-full bg-background">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 border-r border-border bg-card print:hidden lg:block">
        <SidebarContent
          portalLabel={portalLabel}
          navItems={navItems}
          pathname={pathname}
          onSignOut={handleSignOut}
        />
      </aside>

      {/* Main area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile/tablet header */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-border bg-card/90 px-4 backdrop-blur-md print:hidden lg:hidden">
          <div className="flex items-center gap-2.5">
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger
                render={
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    className="size-9 rounded-xl"
                    aria-label="Open dashboard menu"
                  />
                }
              >
                <Menu className="size-4.5" />
              </SheetTrigger>
              <SheetContent side="left" className="w-[82%] max-w-xs p-0">
                <SheetHeader className="sr-only">
                  <SheetTitle>{portalLabel}</SheetTitle>
                </SheetHeader>
                <SidebarContent
                  portalLabel={portalLabel}
                  navItems={navItems}
                  pathname={pathname}
                  onNavigate={() => setMobileOpen(false)}
                  onSignOut={handleSignOut}
                />
              </SheetContent>
            </Sheet>
            <div>
              <p className="font-heading text-sm font-bold text-ink">
                {portalLabel}
              </p>
            </div>
          </div>

          {user && (
            <Avatar className="size-8">
              {user.profileImage && (
                <AvatarImage src={user.profileImage} alt={user.name} />
              )}
              <AvatarFallback className="bg-ink-soft text-[11px] font-semibold text-ink">
                {getInitials(user.name)}
              </AvatarFallback>
            </Avatar>
          )}
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 print:p-0">{children}</main>
      </div>
    </div>
  );
}
