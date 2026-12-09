import express from "express";
import cors from "cors";
import eventRoutes from "./routes/event-routes.js";
import authRoutes from "./routes/auth-routes.js";

const app = express();

app.use(cors({
  origin(origin, callback) {
    callback(null, Boolean(origin && origin === process.env.CORS_ORIGIN));
  },
}));
app.use(express.json());

// Sprint 7: Sunucu calisiyor mu?
app.get("/health", (_req, res) => {
  res.json({
    status: "ok",
    time: new Date().toISOString(),
    student: "2321032015",
  });
});

app.use("/auth", authRoutes);
app.use("/events", eventRoutes);

// Eslesmeyen adreslerin hepsine ortak hata bicimi.
app.use((_req, res) => {
  return res.status(404).json({
    error: { message: "Route not found" },
  });
});

app.use((error, _req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }
  if (error.type === "entity.parse.failed") {
    return res.status(400).json({ error: { message: "Invalid JSON" } });
  }
  console.error("API isteği başarısız.", error.name);
  res.status(500).json({ error: { message: "Server error" } });
});

export default app;
