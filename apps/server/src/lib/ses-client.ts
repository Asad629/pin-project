import { SESv2Client } from "@aws-sdk/client-sesv2";

export const sesv2 = new SESv2Client({
  region: process.env.AWS_REGION,
  credentials: {
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY as string,
    accessKeyId: process.env.AWS_ACCESS_KEY_ID as string,
  },
});
