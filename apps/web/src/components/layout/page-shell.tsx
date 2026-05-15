import { SidebarInset } from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";

interface PageShellProps {
  children: React.ReactNode;
  className?: string;
}

export function PageShell({ children, className }: PageShellProps) {
  return (
    <SidebarInset
      id="main-content"
      className={cn(
        "flex flex-col h-screen overflow-hidden bg-page",
        className,
      )}
    >
      {children}
    </SidebarInset>
  );
}
