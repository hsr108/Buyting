import mongoose from "mongoose";

// Port 27018 is the test MongoDB. The real one is on 27017.
export const connectLogs = async () =>
    (await mongoose.createConnection("mongodb://127.0.0.1:27018/buyting_test").asPromise());

// A log is written just after the answer, so wait up to 5 seconds for it.
export const waitForLog = async (collection, filter) => {
    for (let i = 0; i < 50; i++) {
        const log = await collection.findOne(filter);
        if (log) return log;
        await new Promise((resolve) => setTimeout(resolve, 100));
    }
    return null;
};
