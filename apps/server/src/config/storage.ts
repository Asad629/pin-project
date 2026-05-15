import { S3Client } from "@aws-sdk/client-s3";

export const storageClient = new S3Client({
  region: "auto",
  endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID!,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
  },
  requestChecksumCalculation: "WHEN_REQUIRED",
  responseChecksumValidation: "WHEN_REQUIRED",
});

export const MEDIA_BUCKET = process.env.MEDIA_BUCKET as string;

export const MEDIA_DOMAIN = process.env.MEDIA_DOMAIN as string;
