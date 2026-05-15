import { PageHeader } from "@/components/layout/page-header";
import { PageShell } from "@/components/layout/page-shell";
import { MapTab } from "@/components/map/map-tab";
import { headerButtonStyles } from "@/components/shared/header-button";
import { ChevronDown, MapPin, Plus, Wrench } from "lucide-react";
import Link from "next/link";
import { FaShieldAlt } from "react-icons/fa";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function MapPage() {
  return (
    <PageShell>
      <PageHeader>
        <h1 className="text-lg font-semibold tracking-tight text-heading">
          Map
        </h1>
        <div className="ml-auto flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger className={headerButtonStyles("blue")}>
              <Plus className="h-3.5 w-3.5" />
              Create
              <ChevronDown className="h-3.5 w-3.5" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56 p-2">
              <DropdownMenuItem
                asChild
                className="py-2 text-[15px] font-medium data-[highlighted]:bg-blue-500/10 data-[highlighted]:text-blue-900 dark:data-[highlighted]:text-blue-200"
              >
                <Link href="/pins/new?from=map">
                  <MapPin className="h-4 w-4 mr-2" />
                  Create Pin
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem
                asChild
                className="py-2 text-[15px] font-medium data-[highlighted]:bg-orange-500/10 data-[highlighted]:text-orange-900 dark:data-[highlighted]:text-orange-200"
              >
                <Link href="/equipment/new?from=map">
                  <Wrench className="h-4 w-4 mr-2" />
                  Create Equipment
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem
                asChild
                className="py-2 text-[15px] font-medium data-[highlighted]:bg-red-500/10 data-[highlighted]:text-red-900 dark:data-[highlighted]:text-red-200"
              >
                <Link href="/incidents/new?from=map">
                  <FaShieldAlt className="h-4 w-4 mr-2" />
                  Create Incident
                </Link>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </PageHeader>
      <div className="flex-1 overflow-hidden">
        <MapTab />
      </div>
    </PageShell>
  );
}
