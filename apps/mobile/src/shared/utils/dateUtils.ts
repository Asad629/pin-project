import dayjs from "dayjs";
import timezone from "dayjs/plugin/timezone";
import utc from "dayjs/plugin/utc";

dayjs.extend(utc);
dayjs.extend(timezone);

type DateInput = string | Date | null | undefined;

export function formatMonthAndDay(dateString: DateInput): string {
  if (!dateString || isNaN(Date.parse(String(dateString)))) {
    return "";
  }

  return dayjs(dateString).format("MMM D");
}

export function formatHourAndMinute(dateString: DateInput): string {
  if (!dateString || isNaN(Date.parse(String(dateString)))) {
    return "";
  }
  return dayjs(dateString).format("h:mm A");
}

export const formatDate = (dateString: DateInput): string => {
  if (!dateString) return "";
  const date = new Date(dateString);
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const year = date.getFullYear();
  return `${month}-${day}-${year}`;
};

export const formatDueDate = (dueDateTime: DateInput): string => {
  if (!dueDateTime) return "";

  return dayjs(dueDateTime).format("MMM D, h:mm A");
};

export const formatDueDateOnly = (dueDate: DateInput): string => {
  if (!dueDate) return "";

  return dayjs(dueDate).format("MMM D, YYYY");
};

export const isDateBeforeToday = (date: DateInput): boolean => {
  if (!date) return false;

  return dayjs(date).startOf("day").isBefore(dayjs().startOf("day"));
};

export function timeAgo(dateString: DateInput): string {
  if (!dateString || isNaN(Date.parse(String(dateString)))) {
    console.error("Invalid date string:", dateString);
    return "Invalid date";
  }

  const date = new Date(dateString);
  const now = new Date();

  const diffInSeconds = Math.floor((date.getTime() - now.getTime()) / 1000);

  const units = [
    { unit: "year", seconds: 31536000, label: "year" },
    { unit: "month", seconds: 2592000, label: "month" },
    { unit: "week", seconds: 604800, label: "week" },
    { unit: "day", seconds: 86400, label: "day" },
    { unit: "hour", seconds: 3600, label: "hour" },
    { unit: "minute", seconds: 60, label: "minute" },
    { unit: "second", seconds: 1, label: "second" },
  ];

  for (const { seconds, label } of units) {
    const value = Math.floor(Math.abs(diffInSeconds) / seconds);
    if (value >= 1) {
      return diffInSeconds > 0
        ? `${value} ${label}${value > 1 ? "s" : ""} left`
        : `${value} ${label}${value > 1 ? "s" : ""} ago`;
    }
  }

  return diffInSeconds > 0 ? "in a moment" : "just now";
}

export const isDueWithin = (
  dueDate: DateInput,
  daysThreshold: number,
): boolean => {
  if (!dueDate || typeof daysThreshold !== "number") return false;

  const today = new Date();
  const due = new Date(dueDate);

  const diffInDays = (due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24);

  return diffInDays <= daysThreshold;
};

export const isInCurrentWeek = (date: DateInput): boolean => {
  if (!date) return false;

  const today = new Date();
  const startOfWeek = new Date(today);
  const endOfWeek = new Date(today);

  startOfWeek.setDate(
    today.getDate() - today.getDay() + (today.getDay() === 0 ? -6 : 1),
  );
  startOfWeek.setHours(0, 0, 0, 0);

  endOfWeek.setDate(startOfWeek.getDate() + 6);
  endOfWeek.setHours(23, 59, 59, 999);

  const targetDate = new Date(date);

  return targetDate >= startOfWeek && targetDate <= endOfWeek;
};

export const isDueInNext5Days = (dueDate: DateInput): boolean => {
  if (!dueDate) return false;
  const today = new Date();
  const due = new Date(dueDate);

  const diffInDays = (due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24);

  return diffInDays > 0 && diffInDays <= 5;
};

export const getRemainingDays = (dueDate: DateInput): string => {
  if (!dueDate) return "N/A";

  const today = new Date();
  const due = new Date(dueDate);

  const diffInDays = Math.ceil(
    (due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24),
  );

  if (diffInDays <= 0) return "0d";
  return `${diffInDays}d`;
};

export const formatDateToMonthDay = (dueDateTime: DateInput): string => {
  if (!dueDateTime) return "";

  return dayjs(dueDateTime).format("MMMM D");
};

export function shortTimeAgo(dateString: DateInput): string {
  if (!dateString || isNaN(Date.parse(String(dateString)))) {
    return "";
  }

  const date = new Date(dateString);
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (diffInSeconds < 60) return "now";

  const diffInMinutes = Math.floor(diffInSeconds / 60);
  if (diffInMinutes < 60) return `${diffInMinutes}m`;

  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) return `${diffInHours}h`;

  const diffInDays = Math.floor(diffInHours / 24);
  if (diffInDays < 30) return `${diffInDays}d`;

  const diffInMonths = Math.floor(diffInDays / 30);
  if (diffInMonths < 12) return `${diffInMonths}mo`;

  const diffInYears = Math.floor(diffInMonths / 12);
  return `${diffInYears}y`;
}

export const formatDateAtTime = (dateString: DateInput): string => {
  if (!dateString) return "";

  return dayjs(dateString).format("MMM D, YYYY [at] h:mm A");
};

export const formatInstanceDate = (date: DateInput): string => {
  if (!date) return "";
  return dayjs(date).format("MMM D, YYYY");
};

export function formatChatTimestamp(dateInput: DateInput): string {
  if (!dateInput) return "";

  const date = dayjs(dateInput);
  const now = dayjs();

  if (!date.isValid()) return "";

  if (date.isSame(now, "day")) {
    return date.format("h:mm A");
  }

  if (date.isSame(now.subtract(1, "day"), "day")) {
    return "Yesterday";
  }

  const startOfWeek = now.startOf("week");
  if (date.isAfter(startOfWeek)) {
    return date.format("ddd");
  }

  if (date.isSame(now, "year")) {
    return date.format("MMM D");
  }

  return date.format("M/D/YYYY");
}
