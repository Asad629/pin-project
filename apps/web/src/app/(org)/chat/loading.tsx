import { SidebarInset } from "@/components/ui/sidebar";
import { Spinner } from "@/components/ui/spinner";

export default function ChatLoadingPage() {
  return (
    <SidebarInset>
      <div className="flex items-center justify-center h-screen">
        <Spinner className="h-8 w-8" />
      </div>
    </SidebarInset>
  );
}
