import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

interface ClearFiltersButtonProps {
  onClick: () => void;
  className?: string;
}

export function ClearFiltersButton({
  onClick,
  className,
}: ClearFiltersButtonProps) {
  return (
    <>
      <Separator />
      <Button
        variant="ghost"
        size="sm"
        onClick={onClick}
        className={cn(
          "w-full bg-red-500/10 text-red-600 hover:bg-red-500/20 hover:text-red-700 dark:hover:text-red-300",
          className,
        )}
      >
        Clear All Filters
      </Button>
    </>
  );
}
