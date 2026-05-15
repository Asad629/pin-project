import { APP_VARIANT } from "src/config/env";

const validatePassword = (password: string) => {
  if (APP_VARIANT === "DEV") {
    return null;
  }

  const errors: string[] = [];

  if (password.length < 8) {
    errors.push("Password must be at least 8 characters long.");
  }

  if (!/[A-Z]/.test(password)) {
    errors.push("Password must contain at least one uppercase letter.");
  }

  if (!/[a-z]/.test(password)) {
    errors.push("Password must contain at least one lowercase letter.");
  }

  if (!/\d/.test(password)) {
    errors.push("Password must contain at least one digit.");
  }

  if (!/[@#$%^&+=!]/.test(password)) {
    errors.push("Password must contain at least one special character.");
  }

  if (errors.length === 0) {
    return null;
  }

  return errors;
};

export default validatePassword;
