export interface AlertMessage {
  title: string;
  text: string;
  user_id: string;
  type: "system";
  isAlert: true;
  alertLevel?: "info" | "warning" | "error";
}
