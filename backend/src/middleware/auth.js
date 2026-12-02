import jwt from "jsonwebtoken";

export function requireAuth(req, res, next) {
  const header = req.headers.authorization;
  if (typeof header !== "string" || !/^Bearer \S+$/.test(header)) {
    return res.status(401).json({ error: { message: "Unauthorized" } });
  }

  try {
    const payload = jwt.verify(header.slice(7), process.env.JWT_SECRET);
    if (typeof payload !== "object" || typeof payload.sub !== "string") {
      return res.status(401).json({ error: { message: "Unauthorized" } });
    }
    req.user = { id: payload.sub };
    next();
  } catch {
    return res.status(401).json({ error: { message: "Unauthorized" } });
  }
}
