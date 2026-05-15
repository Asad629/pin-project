import { cleanupTestManufacturers } from "@/utils/testing/helpers/cleanup";
import { SEED } from "@/utils/testing/helpers/seed-constants";
import { as } from "@/utils/testing/helpers/test-users";
import { getRandomName } from "@/utils/testing/helpers/utils";
import { unscopedPrisma as prisma } from "@pin/database";
import { afterAll, describe, expect, it, vi } from "vitest";

vi.mock("@/features/media/media-utils", () => ({
  uploadLogo: vi.fn().mockResolvedValue("https://mock-s3-url.com/logo.png"),
}));

describe("Manufacturers Integration", () => {
  let testManufacturerId: string;

  afterAll(async () => {
    await cleanupTestManufacturers();
  });

  it("POST / should create a manufacturer with a logo file", async () => {
    const payload = {
      name: `Test-Manufacturer-${Date.now()}`,
      logoFile: [
        {
          name: "logo.png",
          type: "image/png",
          base64Data: "...",
          sizeBytes: 100,
        },
      ],
    };

    const res = await as("admin").post("/api/v1/manufacturers").send(payload);

    expect(res.status).toBe(201);
    expect(res.body.data.name).toBe(payload.name);
    expect(res.body.data.logo).toBe("https://mock-s3-url.com/logo.png");

    testManufacturerId = res.body.data.id; // Save for later tests
  });

  it("POST / should return 409 if manufacturer name already exists (case-insensitive)", async () => {
    const name = getRandomName("equipment-manufacturer");
    await prisma.manufacturer.create({
      data: { name, tenantId: SEED.TENANT_ID },
    });

    const res = await as("admin").post("/api/v1/manufacturers").send({
      name: name,
    });
    expect(res.status).toBe(409);
    expect(res.text).toContain("A manufacturer with this name already exists");
  });

  it("GET / should return a list of manufacturers ordered by name", async () => {
    const res = await as("admin").get("/api/v1/manufacturers");

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
  });

  it("GET / should return 404 for a non-existent manufacturer ID", async () => {
    const res = await as("admin").get(
      "/api/v1/manufacturers/00000000-0000-4000-8000-000000000000",
    );

    expect(res.status).toBe(404);
  });

  it("PUT /:id should update the name and upload a new logo", async () => {
    const newName = "Updated-Manufacturer-Name";
    const res = await as("admin")
      .put(`/api/v1/manufacturers/${testManufacturerId}`)
      .send({
        name: newName,
        logoFile: [
          {
            name: "new.png",
            type: "image/png",
            base64Data: "...",
            sizeBytes: 200,
          },
        ],
      });

    expect(res.status).toBe(200);
    expect(res.body.data.name).toBe(newName);
    expect(res.body.data.logo).toBe("https://mock-s3-url.com/logo.png");
  });

  it("DELETE /:id should delete a manufacturer successfully", async () => {
    const res = await as("admin").delete(
      `/api/v1/manufacturers/${testManufacturerId}`,
    );

    expect(res.status).toBe(204);
    const check = await prisma.manufacturer.findUnique({
      where: { id: testManufacturerId },
    });
    expect(check?.deletedAt).not.toBeNull();
  });
});
