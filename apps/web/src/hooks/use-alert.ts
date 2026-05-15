import { toast } from "sonner";

export type AlertVariant = "default" | "destructive";

export function useAlert() {
  const showAlert = (message: string, variant: AlertVariant = "default") => {
    if (variant === "destructive") {
      toast.error(message);
    } else {
      toast.success(message);
    }
  };

  return {
    showAlert,
  };
}
