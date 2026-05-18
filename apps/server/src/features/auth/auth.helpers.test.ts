import { describe, expect, it } from "vitest";
import { runDummyPasswordVerify, verifyPassword } from "./auth.helpers";

describe("runDummyPasswordVerify", () => {
  it("runs argon2 verify without throwing for unknown passwords", async () => {
    await expect(
      runDummyPasswordVerify("any-password-value"),
    ).resolves.toBeUndefined();
  });

  it("returns false when verifying against the dummy hash", async () => {
    const { DUMMY_PASSWORD_HASH } = await import("./auth.helpers");
    await expect(
      verifyPassword("not-the-dummy-password", DUMMY_PASSWORD_HASH),
    ).resolves.toBe(false);
  });
});
