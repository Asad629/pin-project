"use client";

import {
  AlertTriangle,
  Briefcase,
  Calendar,
  CheckCircle2,
  Circle,
  Clock,
  Edit3,
  Eye,
  EyeOff,
  FileEdit,
  FileMinus,
  FilePlus,
  FileText,
  Link,
  MapPin,
  MinusSquare,
  PauseCircle,
  PlayCircle,
  PlusCircle,
  PlusSquare,
  RefreshCw,
  Shield,
  UserMinus,
  UserPlus,
  Users,
  Wrench,
  XCircle,
  XOctagon,
} from "lucide-react";

export interface ActionInfo {
  label: string;
  icon: React.ReactNode;
  color: string;
}

const ACTION_MAP: Record<string, ActionInfo> = {
  CREATED: {
    label: "Created",
    icon: <PlusCircle className="w-4 h-4" />,
    color: "text-blue-600",
  },
  ASSIGNED: {
    label: "Assigned",
    icon: <UserPlus className="w-4 h-4" />,
    color: "text-green-600",
  },
  REASSIGNED: {
    label: "Reassigned",
    icon: <Users className="w-4 h-4" />,
    color: "text-yellow-600",
  },
  UNASSIGNED: {
    label: "Unassigned",
    icon: <UserMinus className="w-4 h-4" />,
    color: "text-muted-foreground",
  },
  STATUS_CHANGED: {
    label: "Status Changed",
    icon: <RefreshCw className="w-4 h-4" />,
    color: "text-blue-600",
  },
  EDITED: {
    label: "Edited",
    icon: <Edit3 className="w-4 h-4" />,
    color: "text-foreground",
  },
  DEPARTMENT_UPDATED: {
    label: "Department Updated",
    icon: <Briefcase className="w-4 h-4" />,
    color: "text-blue-600",
  },
  FOLLOWERS_ADDED: {
    label: "Added followers",
    icon: <UserPlus className="w-4 h-4" />,
    color: "text-blue-600",
  },
  FOLLOWERS_REMOVED: {
    label: "Removed followers",
    icon: <UserMinus className="w-4 h-4" />,
    color: "text-muted-foreground",
  },
  STARTED_FOLLOWING: {
    label: "Started following",
    icon: <Eye className="w-4 h-4" />,
    color: "text-blue-600",
  },
  STOPPED_FOLLOWING: {
    label: "Stopped following",
    icon: <EyeOff className="w-4 h-4" />,
    color: "text-muted-foreground",
  },
  DUE_DATE_UPDATED: {
    label: "Due Date Updated",
    icon: <Calendar className="w-4 h-4" />,
    color: "text-yellow-600",
  },
  LOCATION_UPDATED: {
    label: "Location Updated",
    icon: <MapPin className="w-4 h-4" />,
    color: "text-blue-600",
  },
  EQUIPMENT_LINKED: {
    label: "Equipment Linked",
    icon: <Wrench className="w-4 h-4" />,
    color: "text-orange-600",
  },
  EQUIPMENT_REMOVED: {
    label: "Equipment Removed",
    icon: <Wrench className="w-4 h-4" />,
    color: "text-red-600",
  },
  CHECKLIST_ITEM_ADDED: {
    label: "Checklist Item Added",
    icon: <PlusSquare className="w-4 h-4" />,
    color: "text-blue-600",
  },
  CHECKLIST_ITEM_UPDATED: {
    label: "Checklist Item Updated",
    icon: <CheckCircle2 className="w-4 h-4" />,
    color: "text-muted-foreground",
  },
  CHECKLIST_ITEM_REMOVED: {
    label: "Checklist Item Removed",
    icon: <MinusSquare className="w-4 h-4" />,
    color: "text-red-600",
  },
  URGENT_ENABLED: {
    label: "Marked High Priority",
    icon: <AlertTriangle className="w-4 h-4" />,
    color: "text-red-600",
  },
  URGENT_DISABLED: {
    label: "Unmarked High Priority",
    icon: <AlertTriangle className="w-4 h-4" />,
    color: "text-muted-foreground",
  },
  INSTANCE_CANCELLED: {
    label: "Cancelled",
    icon: <XCircle className="w-4 h-4" />,
    color: "text-red-600",
  },
  SERIES_ENDED: {
    label: "Series Ended",
    icon: <XOctagon className="w-4 h-4" />,
    color: "text-red-600",
  },
  SERIES_PAUSED: {
    label: "Series Paused",
    icon: <PauseCircle className="w-4 h-4" />,
    color: "text-yellow-600",
  },
  SERIES_RESUMED: {
    label: "Series Resumed",
    icon: <PlayCircle className="w-4 h-4" />,
    color: "text-green-600",
  },
  SCHEDULE_UPDATED: {
    label: "Schedule Updated",
    icon: <Clock className="w-4 h-4" />,
    color: "text-blue-600",
  },
  FORM_FIELD_ADDED: {
    label: "Form Field Added",
    icon: <FilePlus className="w-4 h-4" />,
    color: "text-green-600",
  },
  FORM_FIELD_UPDATED: {
    label: "Form Field Updated",
    icon: <Edit3 className="w-4 h-4" />,
    color: "text-blue-600",
  },
  FORM_FIELD_DELETED: {
    label: "Form Field Deleted",
    icon: <FileMinus className="w-4 h-4" />,
    color: "text-red-600",
  },
  FORM_COMPLETED: {
    label: "Form Completed",
    icon: <FileText className="w-4 h-4" />,
    color: "text-green-600",
  },
  FORM_EDITED: {
    label: "Form Edited",
    icon: <Edit3 className="w-4 h-4" />,
    color: "text-blue-600",
  },
  COMPLETION_DETAILS: {
    label: "Completed",
    icon: <CheckCircle2 className="w-4 h-4" />,
    color: "text-green-600",
  },
  CONVERTED_TO_INCIDENT: {
    label: "Converted to Incident",
    icon: <Shield className="w-4 h-4" />,
    color: "text-red-600",
  },
  INCIDENT_REPORT_UPDATED: {
    label: "Incident Report Updated",
    icon: <FileEdit className="w-4 h-4" />,
    color: "text-indigo-600",
  },
  REPORT_CREATED: {
    label: "Report Created",
    icon: <FilePlus className="w-4 h-4" />,
    color: "text-blue-600",
  },
  REPORT_UPDATED: {
    label: "Report Updated",
    icon: <FileEdit className="w-4 h-4" />,
    color: "text-indigo-600",
  },
  REPORT_DELETED: {
    label: "Report Deleted",
    icon: <FileMinus className="w-4 h-4" />,
    color: "text-muted-foreground",
  },
  INCIDENT_CREATED: {
    label: "Reported",
    icon: <Shield className="w-4 h-4" />,
    color: "text-red-600",
  },
  CONVERTED_FROM_PIN: {
    label: "Converted from Pin",
    icon: <Link className="w-4 h-4" />,
    color: "text-purple-600",
  },
  CLOSED: {
    label: "Closed",
    icon: <CheckCircle2 className="w-4 h-4" />,
    color: "text-green-600",
  },
};

const DEFAULT_ACTION_INFO: ActionInfo = {
  label: "Activity",
  icon: <Circle className="w-4 h-4" />,
  color: "text-muted-foreground",
};

export function getActionInfo(action: string): ActionInfo {
  return (
    ACTION_MAP[action] || {
      ...DEFAULT_ACTION_INFO,
      label: action.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
    }
  );
}
