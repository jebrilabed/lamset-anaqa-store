import app from "./app.js";
import { env } from "./config/env.js";
import { connectDatabase } from "./config/db.js";
import { ensureInitialData } from "./seed/seedData.js";

async function startServer() {
  await connectDatabase();
  await ensureInitialData();

  app.listen(env.port, () => {
    console.log(`Lamset Anaqa API server running on http://localhost:${env.port}`);
  });
}

startServer().catch((error) => {
  console.error("Failed to start server:", error);
  process.exit(1);
});
