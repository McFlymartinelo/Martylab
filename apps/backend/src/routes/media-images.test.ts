import express, { type Router } from "express";
import request from "supertest";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { SessionUser } from "@martylab/shared";
import { createImmichClient } from "../connectors/immich/immich-client.js";
import { createJellyfinClient } from "../connectors/jellyfin/jellyfin-client.js";
import type { Logger } from "../lib/logger.js";
import { createErrorHandler } from "../middleware/error-handler.js";
import { createImmichRouter } from "./immich.js";
import { createJellyfinRouter } from "./jellyfin.js";

function makeApp(router: Router) {
  const app = express();
  app.use((req, _res, next) => {
    req.user = { id: "u1", username: "test", role: "user" } as SessionUser;
    next();
  });
  app.use(router);
  app.use(
    createErrorHandler({ error: vi.fn(), warn: vi.fn() } as unknown as Logger, true),
  );
  return app;
}

function stubFetch(respond: (url: string) => Response) {
  const mock = vi.fn((url: string) => Promise.resolve(respond(url)));
  vi.stubGlobal("fetch", mock);
  return mock;
}

const image = () =>
  new Response("img", { headers: { "content-type": "image/webp" } });

const jellyfin = () =>
  createJellyfinClient({ baseUrl: "http://jellyfin", apiKey: "test", userId: "u" });

afterEach(() => vi.unstubAllGlobals());

describe("jellyfin images", () => {
  it.each([
    ["", "Primary?maxWidth=600&quality=90"],
    ["?kind=backdrop", "Backdrop/0?maxWidth=1600&quality=85"],
  ])("serves the image for query « %s »", async (query, path) => {
    const fetchMock = stubFetch(image);
    const response = await request(makeApp(createJellyfinRouter(jellyfin()))).get(
      `/items/abc/image${query}`,
    );
    expect(response.status).toBe(200);
    expect(fetchMock.mock.calls[0]?.[0]).toBe(`http://jellyfin/Items/abc/Images/${path}`);
  });

  it("refuses an unknown kind without calling Jellyfin", async () => {
    const fetchMock = stubFetch(image);
    const response = await request(makeApp(createJellyfinRouter(jellyfin()))).get(
      "/items/abc/image?kind=../../Users",
    );
    expect(response.status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("uses the backdrop of the series for an episode", async () => {
    const items = [
      { Id: "film", Name: "Film", Type: "Movie", BackdropImageTags: ["t"] },
      {
        Id: "ep",
        Name: "Épisode",
        Type: "Episode",
        BackdropImageTags: [],
        ParentBackdropItemId: "serie",
        ParentBackdropImageTags: ["t"],
      },
      { Id: "nu", Name: "Sans image", Type: "Movie" },
    ];
    stubFetch((url) =>
      Response.json(
        url.includes("/UserItems/Resume")
          ? { Items: items }
          : url.includes("Latest") || url.includes("/Sessions")
            ? []
            : { Items: [] },
      ),
    );
    const page = await jellyfin().getPage();
    expect(page.resumeItems.map((item) => item.backdropUrl)).toEqual([
      "/api/jellyfin/items/film/image?kind=backdrop",
      "/api/jellyfin/items/serie/image?kind=backdrop",
      null,
    ]);
  });
});

describe("immich thumbnails", () => {
  const app = () =>
    makeApp(
      createImmichRouter(
        createImmichClient({ photos: { baseUrl: "http://immich", apiKey: "test" } }),
      ),
    );

  it.each([
    ["", "thumbnail"],
    ["?size=preview", "preview"],
  ])("serves the size for query « %s »", async (query, size) => {
    const fetchMock = stubFetch(image);
    const response = await request(app()).get(`/photos/assets/abc/thumbnail${query}`);
    expect(response.status).toBe(200);
    expect(fetchMock.mock.calls[0]?.[0]).toBe(
      `http://immich/api/assets/abc/thumbnail?size=${size}`,
    );
  });

  it("refuses an unknown size without calling Immich", async () => {
    const fetchMock = stubFetch(image);
    const response = await request(app()).get("/photos/assets/abc/thumbnail?size=fullsize");
    expect(response.status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
