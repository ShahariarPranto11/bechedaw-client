"use client";

import { Suspense, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { cn } from "cn";
import {
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Search,
  Store,
  UserRound,
} from "lucide-react";

import { Logo } from "@/components/shared/logo";
import { Button, buttonVariants } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/toast";
import { useCurrentUser } from "@/hooks/use-current-user";
import { getUserMenuLinks, isActivePath, mainNavLinks } from "@/lib/navigation";
import type { SessionUser } from "@/types/user";

function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

/* -------------------------------------------------------------------------- */
/*                                 Search bar                                 */
/* -------------------------------------------------------------------------- */

function NavSearchForm({
  initialQuery,
  inputId,
  className,
  onSubmitted,
}: {
  initialQuery: string;
  inputId: string;
  className?: string;
  onSubmitted?: () => void;
}) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const term = query.trim();
    router.push(
      term ? `/listings?search=${encodeURIComponent(term)}` : "/listings",
    );
    onSubmitted?.();
  }

  return (
    <form
      role="search"
      onSubmit={handleSubmit}
      className={cn(
        "group relative flex h-11 w-full items-center rounded-xl border border-border bg-card pl-3.5 pr-1.5 transition-all focus-within:border-brand/60 focus-within:ring-4 focus-within:ring-brand/10",
        className,
      )}
    >
      <Search className="size-4 shrink-0 text-muted-foreground transition-colors group-focus-within:text-brand" />
      <label htmlFor={inputId} className="sr-only">
        Search listings
      </label>
      <input
        id={inputId}
        type="search"
        suppressHydrationWarning
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search phones, furniture, bikes…"
        className="h-full min-w-0 flex-1 bg-transparent px-2.5 text-sm text-foreground outline-none placeholder:text-muted-foreground [&::-webkit-search-cancel-button]:hidden"
      />
      <button
        type="submit"
        className="inline-flex h-8 shrink-0 items-center rounded-lg bg-ink px-3 text-xs font-semibold text-primary-foreground transition-colors hover:bg-ink/90"
      >
        Search
      </button>
    </form>
  );
}

function NavSearch({
  inputId = "nav-search",
  className,
  onSubmitted,
}: {
  inputId?: string;
  className?: string;
  onSubmitted?: () => void;
}) {
  const searchParams = useSearchParams();
  const urlSearch = searchParams.get("search") ?? "";

  return (
    <NavSearchForm
      key={urlSearch}
      initialQuery={urlSearch}
      inputId={inputId}
      className={className}
      onSubmitted={onSubmitted}
    />
  );
}

/** `useSearchParams` needs a Suspense boundary; keep layout stable meanwhile. */
function NavSearchBoundary(props: {
  inputId?: string;
  className?: string;
  onSubmitted?: () => void;
}) {
  return (
    <Suspense
      fallback={
        <div
          className={cn(
            "h-11 w-full rounded-xl border border-border bg-card",
            props.className,
          )}
        />
      }
    >
      <NavSearch {...props} />
    </Suspense>
  );
}

/* -------------------------------------------------------------------------- */
/*                               User dropdown                                */
/* -------------------------------------------------------------------------- */

function UserMenu({
  user,
  onSignOut,
}: {
  user: SessionUser;
  onSignOut: () => void;
}) {
  const links = getUserMenuLinks(user);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className="group flex items-center gap-2 rounded-full border border-border bg-card p-1 pr-2.5 outline-none transition-colors hover:border-brand/40 focus-visible:ring-3 focus-visible:ring-ring/50 data-popup-open:border-brand/40"
        aria-label="Open account menu"
      >
        <Avatar>
          {user.profileImage && (
            <AvatarImage src={user.profileImage} alt={user.name} />
          )}
          <AvatarFallback className="bg-ink-soft text-xs font-semibold text-ink">
            {getInitials(user.name)}
          </AvatarFallback>
        </Avatar>
        <ChevronDown className="size-4 text-muted-foreground transition-transform group-data-popup-open:rotate-180" />
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" sideOffset={10} className="w-64 p-1.5">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="px-2 py-2">
            <p className="truncate text-sm font-semibold text-foreground">
              {user.name}
            </p>
            <p className="truncate text-xs font-normal text-muted-foreground">
              {user.email}
            </p>
            <span className="mt-2 inline-flex rounded-md bg-brand-soft px-2 py-0.5 text-[11px] font-semibold capitalize text-brand">
              {user.role}
              {user.role === "seller" && user.sellerStatus !== "approved"
                ? ` · ${user.sellerStatus ?? "pending"}`
                : ""}
            </span>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem
            className="gap-2.5 px-2 py-2"
            render={<Link href={links.dashboard} />}
          >
            <LayoutDashboard /> Dashboard
          </DropdownMenuItem>
          {links.myListings && (
            <DropdownMenuItem
              className="gap-2.5 px-2 py-2"
              render={<Link href={links.myListings} />}
            >
              <Store /> My Listings
            </DropdownMenuItem>
          )}
          <DropdownMenuItem
            className="gap-2.5 px-2 py-2"
            render={<Link href={links.orders} />}
          >
            <Package /> My Orders
          </DropdownMenuItem>
          <DropdownMenuItem
            className="gap-2.5 px-2 py-2"
            render={<Link href={links.profile} />}
          >
            <UserRound /> Profile Settings
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          variant="destructive"
          className="gap-2.5 px-2 py-2"
          onClick={onSignOut}
        >
          <LogOut /> Logout
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/* -------------------------------------------------------------------------- */
/*                                Mobile menu                                 */
/* -------------------------------------------------------------------------- */

function MobileMenu({
  user,
  pathname,
  onSignOut,
}: {
  user: SessionUser | null;
  pathname: string;
  onSignOut: () => void;
}) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const links = user ? getUserMenuLinks(user) : null;

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button
            variant="outline"
            size="icon-lg"
            className="size-10 rounded-xl lg:hidden"
            aria-label="Open menu"
          />
        }
      >
        <Menu className="size-5" />
      </SheetTrigger>

      <SheetContent side="right" className="w-[88%] gap-0 p-0 sm:max-w-sm">
        <SheetHeader className="border-b border-border px-5 py-4">
          <SheetTitle render={<div />}>
            <Logo />
          </SheetTitle>
        </SheetHeader>

        <div className="flex flex-1 flex-col gap-6 overflow-y-auto px-5 py-5">
          <NavSearchBoundary inputId="nav-search-mobile" onSubmitted={close} />

          <nav aria-label="Mobile" className="flex flex-col gap-1">
            {mainNavLinks.map((link) => {
              const active = isActivePath(pathname, link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={close}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex items-center justify-between rounded-xl px-3.5 py-3 text-[0.95rem] font-medium transition-colors",
                    active
                      ? "bg-brand-soft text-brand"
                      : "text-foreground hover:bg-muted",
                  )}
                >
                  {link.label}
                  {active && (
                    <span className="size-1.5 rounded-full bg-brand" />
                  )}
                </Link>
              );
            })}
          </nav>

          {user && links && (
            <div className="flex flex-col gap-1 border-t border-border pt-5">
              <p className="px-3.5 pb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                My account
              </p>
              {[
                {
                  href: links.dashboard,
                  label: "Dashboard",
                  icon: LayoutDashboard,
                },
                ...(links.myListings
                  ? [
                      {
                        href: links.myListings,
                        label: "My Listings",
                        icon: Store,
                      },
                    ]
                  : []),
                { href: links.orders, label: "My Orders", icon: Package },
                {
                  href: links.profile,
                  label: "Profile Settings",
                  icon: UserRound,
                },
              ].map(({ href, label, icon: Icon }) => (
                <Link
                  key={href + label}
                  href={href}
                  onClick={close}
                  className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-foreground hover:bg-muted"
                >
                  <Icon className="size-4 text-muted-foreground" />
                  {label}
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="border-t border-border p-5">
          {user ? (
            <Button
              variant="destructive"
              size="xl"
              className="w-full"
              onClick={() => {
                close();
                onSignOut();
              }}
            >
              <LogOut /> Logout
            </Button>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              <Link
                href="/login"
                onClick={close}
                className={cn(
                  buttonVariants({ variant: "outline", size: "xl" }),
                )}
              >
                Login
              </Link>
              <Link
                href="/register"
                onClick={close}
                className={cn(buttonVariants({ variant: "brand", size: "xl" }))}
              >
                Register
              </Link>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}

/* -------------------------------------------------------------------------- */
/*                                   Navbar                                   */
/* -------------------------------------------------------------------------- */

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isPending, signOut } = useCurrentUser();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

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
    <header
      className={cn(
        "sticky top-0 z-40 w-full border-b transition-all duration-300",
        scrolled
          ? "border-ink/[0.08] bg-card/82 shadow-surface backdrop-blur-xl"
          : "border-ink/[0.06] bg-background/72 backdrop-blur-md",
      )}
    >
      <div className="container-page flex h-[72px] items-center gap-3 lg:gap-4 xl:gap-7">
        <Logo className="shrink-0" />

        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {mainNavLinks.map((link) => {
            const active = isActivePath(pathname, link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  active
                    ? "text-ink"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                {link.label}
                {active && (
                  <span className="absolute inset-x-3 -bottom-[17px] h-0.5 rounded-full bg-brand" />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto hidden w-full md:block md:max-w-[260px] lg:max-w-[235px] xl:max-w-sm">
          <NavSearchBoundary inputId="nav-search-desktop" />
        </div>

        <div className="ml-auto flex items-center gap-2 md:ml-0">
          {isPending ? (
            <Skeleton className="h-10 w-[72px] rounded-full" />
          ) : user ? (
            <UserMenu user={user} onSignOut={handleSignOut} />
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Link
                href="/login"
                className={cn(
                  buttonVariants({ variant: "ghost", size: "lg" }),
                  "h-10 rounded-xl px-4 font-semibold",
                )}
              >
                Login
              </Link>
              <Link
                href="/register"
                className={cn(
                  buttonVariants({ variant: "brand", size: "lg" }),
                  "h-10 rounded-xl px-4 font-semibold",
                )}
              >
                Register
              </Link>
            </div>
          )}

          <MobileMenu
            user={user}
            pathname={pathname}
            onSignOut={handleSignOut}
          />
        </div>
      </div>
    </header>
  );
}
