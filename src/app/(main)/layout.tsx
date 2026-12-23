import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";

export default function MainLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="relative isolate flex min-h-full flex-1 flex-col">
      <div
        aria-hidden="true"
        className="bg-paper-grain pointer-events-none fixed inset-0 -z-10"
      />
      <Navbar />
      <main className="flex flex-1 flex-col">{children}</main>
      <Footer />
    </div>
  );
}
