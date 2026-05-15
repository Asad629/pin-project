import { SidebarInset } from "@/components/ui/sidebar";
import { Spinner } from "@/components/ui/spinner";

export default function InventoryLoading() {
  return (
    <SidebarInset>
      <div className="flex h-full items-center justify-center">
        <Spinner className="h-8 w-8" />
      </div>
    </SidebarInset>
  );
}
