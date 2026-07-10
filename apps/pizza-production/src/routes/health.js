export async function healthRoutes(fastify, options) {
  // Эндпоинт возвращает текстовый ответ "OK" со статусом 200
  fastify.get("/health", async (request, reply) => {
    return reply.status(200).send("OK");
  });
}
