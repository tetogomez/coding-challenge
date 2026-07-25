import fp from "fastify-plugin";

import { db } from "../database/client.js";

export default fp(async (fastify) => {
  fastify.decorate("db", db);
});