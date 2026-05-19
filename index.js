import "dotenv/config";
import express from "express";
import cors from "cors";
import connectDB from "./config/database.js";
import bookRoutes from "./src/routes/book.routes.js";
import chapterRoutes from "./src/routes/chapter.routes.js";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (_req, res) => {
  res.send("AI Book Generation API is running");
});

app.use("/api/books", bookRoutes);
app.use("/api/chapters", chapterRoutes);

const PORT = process.env.PORT || 5100;

const startServer = async () => {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  }
};

startServer();

export default app;
