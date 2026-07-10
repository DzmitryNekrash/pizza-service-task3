import { z } from "zod";

export async function stockRoutes(fastify, options) {
  // 1. Схема валидации для создания поставки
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

  // 2. Эндпоинт создания поставки (из Задания 1 и 2)
  fastify
    .withTypeProvider()
    .post(
      "/stock/shipments",
      { schema: { body: createShipmentSchema } },
      async (request, reply) => {
        const { targetWarehouse, ingredients } = request.body;

        try {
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

  // СТРОГО ВНУТРИ ФУНКЦИИ stockRoutes:
  // 3. Новый эндпоинт для микросервисного взаимодействия (Задание 3)
  fastify.post("/stock/check-availability", async (request, reply) => {
    const { warehouse, requiredIngredients } = request.body;

    // В базовом сценарии имитируем, что ингредиенты всегда есть в наличии
    return reply.status(200).send({
      status: "success",
      available: true,
      warehouse,
      checkedCount: requiredIngredients ? requiredIngredients.length : 0,
    });
  });
}
