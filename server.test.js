import test from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import { createApp } from "./server.js";

test("Capstone 3 Blog supports full CRUD lifecycle and escapes HTML safely", async () => {
  const app = createApp();
  const server = app.listen(0, "127.0.0.1");
  try {
    await once(server, "listening");
    const { port } = server.address();
    const base = `http://127.0.0.1:${port}`;

    const createRes = await fetch(`${base}/posts`, {
      method: "POST",
      redirect: "manual",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        title: "Clean Express <script>alert(1)</script>",
        author: "Saptarshi",
        tag: "Node",
        content: "Testing CRUD create, read, edit, and delete.",
      }),
    });
    assert.equal(createRes.status, 302);

    const feedHtml = await (await fetch(`${base}/`)).text();
    assert.match(feedHtml, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
    assert.doesNotMatch(feedHtml, /<script>alert\(1\)<\/script>/);

    const editRes = await fetch(`${base}/posts/3/edit`, {
      method: "POST",
      redirect: "manual",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ title: "Updated Express Guide", content: "Updated body." }),
    });
    assert.equal(editRes.status, 302);
    const detailHtml = await (await fetch(`${base}/posts/3`)).text();
    assert.match(detailHtml, /Updated Express Guide/);

    const delRes = await fetch(`${base}/posts/3/delete`, { method: "POST", redirect: "manual" });
    assert.equal(delRes.status, 302);
    assert.equal((await fetch(`${base}/posts/3`)).status, 404);
  } finally {
    server.closeAllConnections?.();
    await new Promise((resolve) => server.close(resolve));
  }
});
