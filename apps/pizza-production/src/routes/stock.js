import { z } from "zod";

export async function stockRoutes(fastify, options) {
  const createShipmentSchema = z.object({
    targetWarehouse: z.string().min(1),
    ingredients: z
      .array(
        z.object({
          id: z.string().min(1),
          units: z.number().positive(),
        }),
      )
      .min(1),
  });

  fastify
    .withTypeProvider()
    .post(
      "/stock/shipments",
      { schema: { body: createShipmentSchema } },
      async (request, reply) => {
        const { targetWarehouse, ingredients } = request.body;

        try {
          // Вызываем реальный сервис, внедренный через декоратор Fastify
          const result = await fastify.shipmentService.registerShipment(
            targetWarehouse,
            ingredients,
          );
          return reply.status(200).send({ status: "success", data: result });
        } catch (error) {
          return reply
            .status(400)
            .send({ status: "error", message: error.message });
        }
      },
    );
}
