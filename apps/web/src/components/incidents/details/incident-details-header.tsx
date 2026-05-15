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
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { LoadingBar } from "@/components/ui/loading-bar";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Spinner } from "@/components/ui/spinner";
import { useHasPermission } from "@/hooks/use-auth-access";
import {
  INCIDENT_STATUS_CONFIG,
  INCIDENT_STATUS_ORDER,
} from "@/lib/constants/incident-status";
import { cn } from "@/lib/utils";
import type { Incident } from "@pin/contracts/entities";
import {
  Bell,
  BellOff,
  Edit3,
  FileText,
  Lock,
  MoreVertical,
  ScrollText,
  Share2,
  Shield,
  XCircle,
} from "lucide-react";
import Link from "next/link";

interface IncidentDetailsHeaderProps {
  incident: Incident | null | undefined;
  isFetching: boolean;
  isLoading: boolean;
  amIFollower: boolean;
  isUpdatingFollowers: boolean;
  isChangingStatus: boolean;
  onToggleFollow: () => void;
  onAdvanceStatus: () => void;
  onShare: () => void;
  onEditTitleDescription: () => void;
  onCloseIncident: () => void;
  onViewLogs: () => void;
  onExportPdf: () => void;
}

export function IncidentDetailsHeader({
  incident,
  isFetching,
  isLoading,
  amIFollower,
  isUpdatingFollowers,
  isChangingStatus,
  onToggleFollow,
  onAdvanceStatus,
  onShare,
  onEditTitleDescription,
  onCloseIncident,
  onViewLogs,
  onExportPdf,
}: IncidentDetailsHeaderProps) {
  const currentStatusIndex = incident
    ? INCIDENT_STATUS_ORDER.indexOf(incident.status)
    : -1;
  const nextStatus =
    currentStatusIndex >= 0 &&
    currentStatusIndex < INCIDENT_STATUS_ORDER.length - 1
      ? INCIDENT_STATUS_ORDER[currentStatusIndex + 1]
      : null;
  const nextStatusConfig = nextStatus
    ? INCIDENT_STATUS_CONFIG[nextStatus]
    : null;
  const canWriteIncidents = useHasPermission("incidents.write");
  const isClosed = incident?.status === "CLOSED";
  const isCleared = incident?.status === "CLEARED";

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
              <Link href="/incidents">Incidents</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          {incident && (
            <>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage className="max-w-50 truncate flex items-center gap-1.5">
                  <Shield className="w-4 h-4 text-red-600 shrink-0" />
                  {incident.title}
                </BreadcrumbPage>
              </BreadcrumbItem>
            </>
          )}
        </BreadcrumbList>
      </Breadcrumb>
      <div className="ml-auto flex items-center gap-2">
        {incident && (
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

            {canWriteIncidents &&
              nextStatus &&
              nextStatusConfig &&
              !isCleared &&
              !isClosed && (
                <HeaderButton
                  onClick={onAdvanceStatus}
                  disabled={isChangingStatus}
                  className={cn(
                    nextStatusConfig.bg,
                    nextStatusConfig.textColor,
                    "border-current/30 hover:opacity-80",
                  )}
                >
                  {isChangingStatus ? (
                    <Spinner className="h-3.5 w-3.5" />
                  ) : (
                    <>
                      {nextStatusConfig.icon}
                      <span>{nextStatusConfig.label}</span>
                    </>
                  )}
                </HeaderButton>
              )}

            {canWriteIncidents && isCleared && !isClosed && (
              <HeaderButton color="red" onClick={onCloseIncident}>
                <Lock className="h-3.5 w-3.5" />
                <span>Close Incident</span>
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
                {canWriteIncidents && (
                  <DropdownMenuItem onClick={onEditTitleDescription}>
                    <Edit3 className="h-4 w-4 mr-2" />
                    Edit Title & Description
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem onClick={onViewLogs}>
                  <ScrollText className="h-4 w-4 mr-2" />
                  View Logs
                </DropdownMenuItem>
                {canWriteIncidents && isCleared && (
                  <DropdownMenuItem onClick={onCloseIncident}>
                    <XCircle className="h-4 w-4 mr-2" />
                    Close Incident
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </>
        )}
      </div>
    </header>
  );
}
