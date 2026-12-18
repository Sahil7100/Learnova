import dotenv from "dotenv";
import app from "../src/app.js";
import connectDB from "../src/db/index.js";

dotenv.config();

export default async function handler(req, res) {
    await connectDB();
    return app(req, res);
}
