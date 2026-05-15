import { SidebarTrigger } from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";

interface PageHeaderProps {
  children?: React.ReactNode;
  className?: string;
}

export function PageHeader({ children, className }: PageHeaderProps) {
  return (
    <header
      className={cn(
        "relative flex h-16 shrink-0 items-center gap-3 border-b border-header-border bg-header px-6 backdrop-blur-xl",
        className,
      )}
    >
      <SidebarTrigger />
      {children}
    </header>
  );
}
