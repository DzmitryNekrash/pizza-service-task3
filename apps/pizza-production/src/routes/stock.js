import { z } from "zod";
import { ShipmentService } from "../core/services/shipmentService.js";

// Инициализируем сервис (в Задании 2 мы передадим сюда репозиторий БД)
const shipmentService = new ShipmentService();

export async function stockRoutes(fastify, options) {
  // Описываем схему валидации тела запроса через Zod
  const createShipmentSchema = z.object({
    targetWarehouse: z.string().min(1, "Имя склада не может быть пустым"),
    ingredients: z
      .array(
        z.object({
          id: z.string().min(1, "ID ингредиента обязателен"),
          units: z.number().positive("Количество должно быть больше нуля"),
        }),
      )
      .min(1, "Должен быть указан хотя бы один ингредиент"),
  });

  // Регистрируем POST-эндпоинт с типизированной валидацией
  fastify.withTypeProvider().post(
    "/stock/shipments",
    {
      schema: {
        body: createShipmentSchema,
      },
    },
    async (request, reply) => {
      const { targetWarehouse, ingredients } = request.body;

      try {
        // Вызываем нашу архитектурную заглушку сервиса
        const result = await shipmentService.registerShipment(
          targetWarehouse,
          ingredients,
        );

        return reply.status(200).send({
          status: "success",
          message: "Shipment processed successfully",
          data: result,
        });
      } catch (error) {
        // Базовый перехват ошибок бизнес-логики
        return reply.status(400).send({
          status: "error",
          message: error.message,
        });
      }
    },
  );
}
