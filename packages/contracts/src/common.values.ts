export const mediaOperationValues = ["add", "remove"] as const;
export const creationPlatformValues = ["WEB", "MOBILE", "QR_CODE"] as const;
export const internalCreationPlatformValues = ["WEB", "MOBILE"] as const;

export type MediaOperationValue = (typeof mediaOperationValues)[number];
export type CreationPlatformValue = (typeof creationPlatformValues)[number];
export type InternalCreationPlatformValue =
  (typeof internalCreationPlatformValues)[number];
