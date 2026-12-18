import mongoose from "mongoose";

const connectDB = async () => {
    try {
        if(!process.env.MONGO_URI){
        throw new Error("Mongo_URI is missing")
        }

        await mongoose.connect(process.env.MONGO_URI)

        console.log("✅ Mongo DB connected successfully")
    } catch (error) {
        console.log("❌ Mongo DB connection error", error)
        process.exit(1)
    }
}

export default connectDB;