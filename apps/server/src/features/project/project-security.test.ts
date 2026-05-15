import { cleanupDatabase } from "@/utils/testing/helpers/cleanup";
import { SEED } from "@/utils/testing/helpers/seed-constants";
import { as, TestUsers } from "@/utils/testing/helpers/test-users";
import { unscopedPrisma as prisma } from "@pin/database";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

async function createProject(params: { title: string; followerIds: string[] }) {
  const { title, followerIds } = params;
  return prisma.project.create({
    data: {
      title,
      tenantId: SEED.TENANT_ID,
      createdById: followerIds[0],
      followers: { connect: followerIds.map((id) => ({ id })) },
    },
  });
}

describe("Projects security hardening", () => {
  let protectedProjectId: string;
  let protectedCategoryId: string;
  let projectMediaId: string;

  beforeAll(async () => {
    const protectedProject = await createProject({
      title: "Projects Security Protected",
      followerIds: [TestUsers.admin.id, TestUsers.user.id],
    });
    protectedProjectId = protectedProject.id;

    const projectPin = await prisma.pin.create({
      data: {
        title: "Projects Security Pin",
        status: "TODO",
        isPrivate: false,
        departmentId: SEED.DEPT_OPERATIONS,
        reportedById: TestUsers.admin.id,
        tenantId: SEED.TENANT_ID,
        projects: { connect: { id: protectedProject.id } },
      },
    });

    const category = await prisma.projectPinCategory.create({
      data: {
        name: "Security Category",
        color: "#0073FF",
        tenantId: SEED.TENANT_ID,
        projectId: protectedProject.id,
        pins: { connect: { id: projectPin.id } },
      },
    });
    protectedCategoryId = category.id;

    const media = await prisma.media.create({
      data: {
        url: `https://example.com/projects-security-${Date.now()}.pdf`,
        fileName: "projects-security.pdf",
        mimeType: "application/pdf",
        tenantId: SEED.TENANT_ID,
        uploadedById: TestUsers.admin.id,
        projects: { connect: { id: protectedProject.id } },
      },
    });
    projectMediaId = media.id;
  });

  afterAll(async () => {
    await cleanupDatabase();
  });

  it("blocks non-followers from reading project endpoints", async () => {
    const searchRes = await as("manager3").get(
      `/api/v1/projects/${protectedProjectId}/assignments/search-pins?query=Projects%20Security`,
    );
    expect(searchRes.status).toBe(403);

    const pinsRes = await as("manager3").get(
      `/api/v1/projects/${protectedProjectId}/assignments/pins`,
    );
    expect(pinsRes.status).toBe(403);

    const groupedRes = await as("manager3").get(
      `/api/v1/projects/${protectedProjectId}/assignments/pins-grouped`,
    );
    expect(groupedRes.status).toBe(403);

    const followersRes = await as("manager3").get(
      `/api/v1/projects/${protectedProjectId}/assignments/followers`,
    );
    expect(followersRes.status).toBe(403);

    const mediaRes = await as("manager3").get(
      `/api/v1/projects/${protectedProjectId}/media`,
    );
    expect(mediaRes.status).toBe(403);
  });

  it("allows any follower full read+write access to the project", async () => {
    const pinsRes = await as("user").get(
      `/api/v1/projects/${protectedProjectId}/assignments/pins`,
    );
    expect(pinsRes.status).toBe(200);
    expect(pinsRes.body.meta.totalCount).toBe(1);

    const groupedRes = await as("user").get(
      `/api/v1/projects/${protectedProjectId}/assignments/pins-grouped`,
    );
    expect(groupedRes.status).toBe(200);
    expect(
      groupedRes.body.data.some(
        (category: { id: string }) => category.id === protectedCategoryId,
      ),
    ).toBe(true);

    const updateRes = await as("user")
      .put(`/api/v1/projects/${protectedProjectId}`)
      .send({
        description: "Edited by a non-creator follower",
      });
    expect(updateRes.status).toBe(200);
  });

  it("blocks attaching a new pin to a project the user does not follow", async () => {
    const res = await as("manager3")
      .post("/api/v1/pins")
      .send({
        title: "Projects Security Unauthorized Pin",
        urgent: false,
        departmentId: SEED.DEPT_OPERATIONS,
        reportedById: TestUsers.manager3.id,
        coordinates: SEED.TEST_COORDINATES,
        levelId: SEED.DEFAULT_LEVEL_IDS[0],
        isPrivate: false,
        assigneeId: null,
        dueDateTime: new Date().toISOString(),
        projectId: protectedProjectId,
        recurrenceConfig: {
          isRecurring: false,
          enabled: false,
          time: "12:00",
        },
      });

    expect(res.status).toBe(403);
  });

  it("returns paginated project meta for list and logs endpoints", async () => {
    const createRes = await as("admin").post("/api/v1/projects").send({
      title: "Projects Security Meta",
      description: "Verifies paginated meta response shape",
    });

    expect(createRes.status).toBe(201);

    const listRes = await as("admin").get("/api/v1/projects");
    expect(listRes.status).toBe(200);
    expect(listRes.body.meta.totalCount).toBeTypeOf("number");
    expect(listRes.body.meta.totalActive).toBeTypeOf("number");
    expect(listRes.body.meta.totalCompleted).toBeTypeOf("number");

    const logsRes = await as("admin").get(
      `/api/v1/projects/${createRes.body.data.id}/logs`,
    );
    expect(logsRes.status).toBe(200);
    expect(logsRes.body.meta.totalCount).toBeTypeOf("number");
  });

  it("returns project media to followers without per-document filtering", async () => {
    const res = await as("user").get(
      `/api/v1/projects/${protectedProjectId}/media`,
    );
    expect(res.status).toBe(200);
    expect(
      res.body.data.some((m: { id: string }) => m.id === projectMediaId),
    ).toBe(true);
  });
});
