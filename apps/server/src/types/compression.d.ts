declare module "compression" {
  import type { RequestHandler } from "express";

  interface CompressionOptions {
    level?: number;
    threshold?: number | string;
    filter?: (req: any, res: any) => boolean;
  }

  function compression(options?: CompressionOptions): RequestHandler;
  export default compression;
}
