import { cleanupDatabase } from "@/utils/testing/helpers/cleanup";
import { SEED } from "@/utils/testing/helpers/seed-constants";
import { as, TestUsers } from "@/utils/testing/helpers/test-users";
import { unscopedPrisma as prisma } from "@pin/database";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

describe("Project followers + creation flow", () => {
  let projectId: string;

  beforeAll(async () => {
    const project = await prisma.project.create({
      data: {
        title: "Followers Test Project",
        tenantId: SEED.TENANT_ID,
        createdById: TestUsers.admin.id,
        followers: { connect: { id: TestUsers.admin.id } },
      },
    });
    projectId = project.id;
  });

  afterAll(async () => {
    await cleanupDatabase();
  });

  describe("PUT /:projectId/assignments/followers", () => {
    it("rejects empty follower lists with 400 (≥1 follower invariant)", async () => {
      const res = await as("admin")
        .put(`/api/v1/projects/${projectId}/assignments/followers`)
        .send({ followerIds: [] });
      expect(res.status).toBe(400);
    });

    it("adds and removes followers, logging both actions", async () => {
      const addRes = await as("admin")
        .put(`/api/v1/projects/${projectId}/assignments/followers`)
        .send({ followerIds: [TestUsers.admin.id, TestUsers.user.id] });
      expect(addRes.status).toBe(204);

      const afterAdd = await prisma.project.findUnique({
        where: { id: projectId },
        select: { followers: { select: { id: true } } },
      });
      expect(afterAdd?.followers.map((f) => f.id).sort()).toEqual(
        [TestUsers.admin.id, TestUsers.user.id].sort(),
      );

      const removeRes = await as("admin")
        .put(`/api/v1/projects/${projectId}/assignments/followers`)
        .send({ followerIds: [TestUsers.admin.id] });
      expect(removeRes.status).toBe(204);

      const logs = await prisma.projectLog.findMany({
        where: {
          projectId,
          action: { in: ["FOLLOWERS_ADDED", "FOLLOWERS_REMOVED"] },
        },
      });
      const actions = logs.map((l) => l.action);
      expect(actions).toContain("FOLLOWERS_ADDED");
      expect(actions).toContain("FOLLOWERS_REMOVED");
    });

    it("always preserves the caller in the follower list (cannot self-remove)", async () => {
      // Admin sets followers to just [user] — admin should still remain.
      const res = await as("admin")
        .put(`/api/v1/projects/${projectId}/assignments/followers`)
        .send({ followerIds: [TestUsers.user.id] });
      expect(res.status).toBe(204);

      const after = await prisma.project.findUnique({
        where: { id: projectId },
        select: { followers: { select: { id: true } } },
      });
      const ids = (after?.followers ?? []).map((f) => f.id);
      expect(ids).toContain(TestUsers.admin.id);
      expect(ids).toContain(TestUsers.user.id);
    });

    it("blocks non-followers from changing the follower list", async () => {
      const res = await as("manager3")
        .put(`/api/v1/projects/${projectId}/assignments/followers`)
        .send({ followerIds: [TestUsers.manager3.id] });
      expect(res.status).toBe(403);
    });
  });

  describe("POST /projects", () => {
    it("creates project with inline followers and categories", async () => {
      const res = await as("admin")
        .post("/api/v1/projects")
        .send({
          title: "Inline Followers + Categories Project",
          followerIds: [TestUsers.user.id],
          categories: [
            { name: "Phase One", color: "#FF0000" },
            { name: "Phase Two", color: "#00FF00" },
          ],
        });

      expect(res.status).toBe(201);
      const newProjectId = res.body.data.id;

      const project = await prisma.project.findUnique({
        where: { id: newProjectId },
        select: {
          followers: { select: { id: true } },
          projectPinCategories: { select: { name: true } },
        },
      });

      const followerIds = project?.followers.map((f) => f.id).sort();
      expect(followerIds).toEqual(
        [TestUsers.admin.id, TestUsers.user.id].sort(),
      );

      const categoryNames = project?.projectPinCategories
        .map((c) => c.name)
        .sort();
      expect(categoryNames).toEqual(["Phase One", "Phase Two"]);
    });

    it("always includes the creator as a follower even when followerIds is omitted", async () => {
      const res = await as("user").post("/api/v1/projects").send({
        title: "Default-Follower Project",
      });

      expect(res.status).toBe(201);

      const project = await prisma.project.findUnique({
        where: { id: res.body.data.id },
        select: { followers: { select: { id: true } } },
      });

      expect(project?.followers.map((f) => f.id)).toContain(TestUsers.user.id);
    });
  });
});
