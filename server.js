import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function sanitizeText(val, maxLen) {
  if (typeof val !== "string") return "";
  return val.trim().slice(0, maxLen);
}

export function createApp() {
  const app = express();
  app.set("view engine", "ejs");
  app.set("views", path.join(__dirname, "views"));
  app.use(express.static(path.join(__dirname, "public")));
  app.use(express.urlencoded({ extended: true, limit: "64kb" }));

  let nextId = 3;
  const posts = [
    {
      id: 1,
      title: "Why HTTP Status Codes Matter in API Design",
      author: "Saptarshi Sadhu",
      tag: "Backend",
      content: "Returning 201 Created, 400 Bad Request, 401 Unauthorized, and 404 Not Found accurately makes frontend error handling predictable and cuts debugging time in half.",
      createdAt: "2026-12-10",
    },
    {
      id: 2,
      title: "Mental Model for PostgreSQL JOINs",
      author: "Saptarshi Sadhu",
      tag: "SQL",
      content: "Think of INNER JOIN as set intersection, LEFT JOIN as keeping every row from your primary table, and LEFT JOIN + WHERE right.id IS NULL as the cleanest anti-join pattern.",
      createdAt: "2026-12-12",
    },
  ];

  app.get("/", (req, res) => {
    const activeTag = sanitizeText(req.query.tag, 32);
    const filtered = activeTag
      ? posts.filter((p) => p.tag.toLowerCase() === activeTag.toLowerCase())
      : posts;
    const tags = [...new Set(posts.map((p) => p.tag))];
    res.render("index", { posts: filtered, tags, activeTag });
  });

  app.get("/posts/new", (_req, res) => {
    res.render("editor", { post: null, error: null });
  });

  app.post("/posts", (req, res) => {
    const title = sanitizeText(req.body.title, 140);
    const author = sanitizeText(req.body.author, 80) || "Saptarshi Sadhu";
    const tag = sanitizeText(req.body.tag, 32) || "General";
    const content = sanitizeText(req.body.content, 4000);
    if (!title || !content) {
      return res.status(400).render("editor", { post: { title, author, tag, content }, error: "Title and content are required." });
    }
    posts.unshift({
      id: nextId++,
      title,
      author,
      tag,
      content,
      createdAt: new Date().toISOString().slice(0, 10),
    });
    return res.redirect("/");
  });

  app.get("/posts/:id", (req, res) => {
    const post = posts.find((p) => p.id === Number(req.params.id));
    if (!post) return res.status(404).send("Post not found");
    return res.render("post", { post });
  });

  app.get("/posts/:id/edit", (req, res) => {
    const post = posts.find((p) => p.id === Number(req.params.id));
    if (!post) return res.status(404).send("Post not found");
    return res.render("editor", { post, error: null });
  });

  app.post("/posts/:id/edit", (req, res) => {
    const post = posts.find((p) => p.id === Number(req.params.id));
    if (!post) return res.status(404).send("Post not found");
    const title = sanitizeText(req.body.title, 140);
    const author = sanitizeText(req.body.author, 80) || post.author;
    const tag = sanitizeText(req.body.tag, 32) || post.tag;
    const content = sanitizeText(req.body.content, 4000);
    if (!title || !content) {
      return res.status(400).render("editor", { post: { ...post, title, author, tag, content }, error: "Title and content are required." });
    }
    post.title = title;
    post.author = author;
    post.tag = tag;
    post.content = content;
    return res.redirect(`/posts/${post.id}`);
  });

  app.post("/posts/:id/delete", (req, res) => {
    const idx = posts.findIndex((p) => p.id === Number(req.params.id));
    if (idx === -1) return res.status(404).send("Post not found");
    posts.splice(idx, 1);
    return res.redirect("/");
  });

  return app;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const port = Number(process.env.PORT || 3003);
  const host = process.env.HOST || "127.0.0.1";
  createApp().listen(port, host, () => {
    console.log(`Capstone 3 Blog Web App listening at http://${host}:${port}`);
  });
}
