import { DEEP_LINK_URL } from "config/env";

export const createShareLink = (path: string): string =>
  `${DEEP_LINK_URL.replace(/\/$/, "")}/${path}`;
