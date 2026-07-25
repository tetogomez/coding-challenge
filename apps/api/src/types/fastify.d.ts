import { db } from "../database/client.js";

declare module "fastify" {
  interface FastifyInstance {
    db: typeof db;
  }
}