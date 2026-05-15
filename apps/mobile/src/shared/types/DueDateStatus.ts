export type DueDateStatusType =
  | "OVERDUE"
  | "DUE_TODAY"
  | "DUE_TOMORROW"
  | "DUE_SOON"
  | "DUE_LATER";

export interface DueDateStatus {
  type: DueDateStatusType;
  label: string;
  daysUntilDue: number;
  color: {
    background: string;
    text: string;
  };
}
