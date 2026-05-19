import { describe, expect, it } from "vitest";
import {
  extensionForContentType,
  isValidMediaObjectKey,
  matchesMagicBytes,
} from "./media-file-validation";

describe("media-file-validation", () => {
  it("maps content types to safe extensions", () => {
    expect(extensionForContentType("image/jpeg")).toBe("jpg");
    expect(extensionForContentType("application/pdf")).toBe("pdf");
  });

  it("accepts only generated media keys", () => {
    expect(
      isValidMediaObjectKey("550e8400-e29b-41d4-a716-446655440000.jpg"),
    ).toBe(true);
    expect(isValidMediaObjectKey("../evil.html")).toBe(false);
    expect(isValidMediaObjectKey("script.html")).toBe(false);
  });

  it("detects jpeg magic bytes", () => {
    const buffer = Buffer.from([0xff, 0xd8, 0xff, 0xe0]);
    expect(matchesMagicBytes(buffer, "image/jpeg")).toBe(true);
    expect(matchesMagicBytes(buffer, "image/png")).toBe(false);
  });

  it("detects pdf magic bytes", () => {
    const buffer = Buffer.from("%PDF-1.7", "ascii");
    expect(matchesMagicBytes(buffer, "application/pdf")).toBe(true);
  });

  it("rejects html disguised as jpeg", () => {
    const buffer = Buffer.from("<html><script>", "ascii");
    expect(matchesMagicBytes(buffer, "image/jpeg")).toBe(false);
  });
});
