import mongoose from "mongoose";

let cachedConnectionPromise = null;

const connectDB = async () => {
    if (mongoose.connection.readyState === 1) {
        return mongoose.connection;
    }

    if (!process.env.MONGO_URI) {
        throw new Error("MONGO_URI is missing");
    }

    if (!cachedConnectionPromise) {
        cachedConnectionPromise = mongoose
            .connect(process.env.MONGO_URI)
            .then((conn) => {
                console.log("✅ Mongo DB connected successfully");
                return conn;
            })
            .catch((error) => {
                cachedConnectionPromise = null;
                console.log("❌ Mongo DB connection error", error);
                throw error;
            });
    }

    return cachedConnectionPromise;
};

export default connectDB;