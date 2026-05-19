import { vi } from "vitest";

export const TEST_RUN_START = new Date();

vi.spyOn(console, "warn").mockImplementation(() => {});
vi.spyOn(console, "log").mockImplementation(() => {});
vi.spyOn(console, "error").mockImplementation(() => {});

vi.mock("ioredis", async (importOriginal) => {
  const actual = await importOriginal<typeof import("ioredis")>();

  class MockRedis {
    #store = new Map<string, string>();

    get = vi.fn(async (key: string) => this.#store.get(key) ?? null);
    set = vi.fn(async (key: string, value: string) => {
      this.#store.set(key, value);
      return "OK";
    });
    setex = vi.fn(async (key: string, _ttl: number, value: string) => {
      this.#store.set(key, value);
      return "OK";
    });
    del = vi.fn(async (key: string) => {
      this.#store.delete(key);
      return 1;
    });
    exists = vi.fn(async (key: string) => (this.#store.has(key) ? 1 : 0));
    on = vi.fn();
    connect = vi.fn().mockResolvedValue(undefined);
    quit = vi.fn().mockResolvedValue("OK");
    call = vi.fn().mockImplementation((command: string, ...args: string[]) => {
      if (command === "SCRIPT" && args[0] === "LOAD") {
        return Promise.resolve(
          "mock_sha_" + Math.random().toString(36).slice(2),
        );
      }
      if (command === "EVALSHA") {
        return Promise.resolve([1, -1]);
      }
      return Promise.resolve(null);
    });
  }

  return {
    ...actual,
    Redis: MockRedis,
    default: MockRedis,
  };
});

vi.mock("redis", () => ({
  createClient: vi.fn().mockReturnValue({
    connect: vi.fn().mockResolvedValue(undefined),
    on: vi.fn(),
    get: vi.fn().mockResolvedValue(null),
    set: vi.fn().mockResolvedValue("OK"),
  }),
}));

vi.mock("@/utils/sendEmail", () => ({
  sendEmail: vi.fn().mockResolvedValue({ success: true }),
}));

vi.mock("@/features/chat/streamClient", async (importOriginal) => {
  const actual =
    await importOriginal<typeof import("@/features/chat/streamClient")>();

  const mockChannel = {
    create: vi.fn().mockResolvedValue({}),
    updatePartial: vi.fn().mockResolvedValue({}),
    query: vi.fn().mockResolvedValue({ channel: {}, members: [] }),
    addMembers: vi.fn().mockResolvedValue({}),
    removeMembers: vi.fn().mockResolvedValue({}),
    sendMessage: vi.fn().mockResolvedValue({}),
  };

  return {
    ...actual,
    streamServerClient: {
      channel: vi.fn(() => mockChannel),
      upsertUser: vi.fn().mockResolvedValue({}),
      createToken: vi.fn().mockReturnValue("fake_token"),
      getInstance: vi.fn().mockReturnThis(),
    },
    upsertStreamUser: vi.fn().mockResolvedValue({}),
    upsertStreamUserCached: vi.fn().mockResolvedValue({}),
    toStreamUserData: vi.fn().mockReturnValue({}),
    syncPinChat: vi.fn().mockResolvedValue(undefined),
    syncIncidentChat: vi.fn().mockResolvedValue(undefined),
    syncDepartmentChat: vi.fn().mockResolvedValue(undefined),
    syncBroadcastChannel: vi.fn().mockResolvedValue(undefined),
  };
});

vi.mock("@/features/chat/streamUserCache", () => ({
  isUserCached: vi.fn().mockResolvedValue(false),
  cacheUser: vi.fn().mockResolvedValue(undefined),
  invalidateUserCache: vi.fn().mockResolvedValue(undefined),
}));
