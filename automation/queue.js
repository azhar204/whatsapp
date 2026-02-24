import { Queue, Worker } from "bullmq";

export  const queue = new Queue("automationQueue", { connection: { host: "127.0.0.1", port: 6379 } });