import { HeaderButton } from "@/components/shared/header-button";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { LoadingBar } from "@/components/ui/loading-bar";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Spinner } from "@/components/ui/spinner";
import { useHasPermission } from "@/hooks/use-auth-access";
import type { Pin } from "@pin/contracts/entities";
import {
  AlertTriangle,
  Bell,
  BellOff,
  CheckCircle2,
  Edit3,
  FileText,
  Layers,
  MoreVertical,
  Repeat,
  ScrollText,
  Share2,
  Trash2,
} from "lucide-react";
import Link from "next/link";

interface PinDetailsHeaderProps {
  pin: Pin | null | undefined;
  fromMap: boolean;
  isFetching: boolean;
  isLoading: boolean;
  amIFollower: boolean;
  isUpdatingFollowers: boolean;
  isUpdatingPin: boolean;
  isResolving: boolean;
  onToggleFollow: () => void;
  onMarkComplete: () => void;
  onReopen: () => void;
  onShare: () => void;
  onTogglePriority: () => void;
  onEditTitleDescription: () => void;
  onManageGroup: () => void;
  onViewLogs: () => void;
  onDelete: () => void;
  onExportPdf: () => void;
}

export function PinDetailsHeader({
  pin,
  fromMap,
  isFetching,
  isLoading,
  amIFollower,
  isUpdatingFollowers,
  isUpdatingPin,
  isResolving,
  onToggleFollow,
  onMarkComplete,
  onReopen,
  onShare,
  onTogglePriority,
  onEditTitleDescription,
  onManageGroup,
  onViewLogs,
  onDelete,
  onExportPdf,
}: PinDetailsHeaderProps) {
  const canWritePins = useHasPermission("pins.write");
  const canDeletePins = useHasPermission("pins.delete");
  return (
    <header className="flex h-14 shrink-0 items-center gap-2 bg-header backdrop-blur-xl border-b border-header-border px-6 relative">
      <LoadingBar show={isFetching && !isLoading} />
      <SidebarTrigger />
      {isFetching && !isLoading && (
        <div className="flex items-center">
          <Spinner className="h-4 w-4 text-blue-600" />
        </div>
      )}
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link href={fromMap ? "/map" : "/pins"}>
                {fromMap ? "Map" : "Pins"}
              </Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          {!fromMap && pin?.pinGroup && (
            <>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbLink asChild>
                  <Link href={`/pins/groups/${pin.pinGroup.id}`}>
                    {pin.pinGroup.title}
                  </Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
            </>
          )}
          {pin && (
            <>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage className="max-w-50 truncate">
                  {pin.title}
                </BreadcrumbPage>
              </BreadcrumbItem>
            </>
          )}
        </BreadcrumbList>
      </Breadcrumb>
      <div className="ml-auto flex items-center gap-2">
        {pin && (
          <>
            <HeaderButton
              color={amIFollower ? "blue" : "neutral"}
              onClick={onToggleFollow}
              disabled={isUpdatingFollowers}
            >
              {isUpdatingFollowers ? (
                <Spinner className="h-3.5 w-3.5" />
              ) : amIFollower ? (
                <>
                  <Bell className="h-3.5 w-3.5" />
                  <span>Following</span>
                </>
              ) : (
                <>
                  <BellOff className="h-3.5 w-3.5" />
                  <span>Follow</span>
                </>
              )}
            </HeaderButton>

            {canWritePins && !pin.completion && (
              <HeaderButton
                color="green"
                onClick={onMarkComplete}
                disabled={isUpdatingPin || isResolving}
              >
                {isResolving ? (
                  <Spinner className="h-3.5 w-3.5" />
                ) : (
                  <>
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>Mark Complete</span>
                  </>
                )}
              </HeaderButton>
            )}

            {canWritePins && pin.completion && (
              <HeaderButton
                onClick={onReopen}
                disabled={isUpdatingPin || isResolving}
              >
                {isUpdatingPin ? (
                  <Spinner className="h-3.5 w-3.5" />
                ) : (
                  <>
                    <Repeat className="h-3.5 w-3.5" />
                    <span>Re-open</span>
                  </>
                )}
              </HeaderButton>
            )}

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <HeaderButton iconOnly>
                  <MoreVertical className="h-4 w-4" />
                </HeaderButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem onClick={onShare}>
                  <Share2 className="h-4 w-4 mr-2" />
                  Share
                </DropdownMenuItem>
                <DropdownMenuItem onClick={onExportPdf}>
                  <FileText className="h-4 w-4 mr-2" />
                  Export PDF
                </DropdownMenuItem>
                {canWritePins && (
                  <DropdownMenuItem onClick={onTogglePriority}>
                    <AlertTriangle className="h-4 w-4 mr-2" />
                    {pin.urgent ? "Remove Priority" : "Mark Priority"}
                  </DropdownMenuItem>
                )}
                {canWritePins && (
                  <DropdownMenuItem onClick={onEditTitleDescription}>
                    <Edit3 className="h-4 w-4 mr-2" />
                    Edit Title & Description
                  </DropdownMenuItem>
                )}
                {canWritePins &&
                  !(pin.recurrence || pin.recurrenceTemplate) && (
                    <DropdownMenuItem onClick={onManageGroup}>
                      <Layers className="h-4 w-4 mr-2" />
                      Manage Group
                    </DropdownMenuItem>
                  )}
                <DropdownMenuItem onClick={onViewLogs}>
                  <ScrollText className="h-4 w-4 mr-2" />
                  View Logs
                </DropdownMenuItem>
                {canDeletePins && (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={onDelete}
                      className="text-destructive"
                    >
                      <Trash2 className="h-4 w-4 mr-2" />
                      Delete
                    </DropdownMenuItem>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </>
        )}
      </div>
    </header>
  );
}
