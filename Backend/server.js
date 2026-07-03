import dotenv from "dotenv";
import app from "./app.js";
import connectDatabase from "./config/db.js";
import { ensureDefaultMainAdmin } from "./utils/bootstrapAdmin.js";

dotenv.config();

const port = process.env.PORT || 5000;

await connectDatabase();
await ensureDefaultMainAdmin();

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
