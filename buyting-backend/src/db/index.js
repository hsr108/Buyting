import mongoose from "mongoose";

// MongoDB only keeps activity logs and waiting sign-ups, so the shop opens without it.
// After the first connection, the driver reconnects by itself.
const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
        console.log("✅ MongoDB connected");
    } catch (error) {
        console.error("MongoDB is not reachable. The shop works without it. Next try in 10 seconds:", error.message);
        setTimeout(connectDB, 10_000);
    }
};

export default connectDB;
