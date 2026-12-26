export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="relative isolate flex min-h-dvh flex-1 flex-col justify-center">
      <div
        aria-hidden="true"
        className="bg-paper-grain pointer-events-none fixed inset-0 -z-10"
      />
      <main className="flex flex-1 flex-col justify-center">{children}</main>
    </div>
  );
}
