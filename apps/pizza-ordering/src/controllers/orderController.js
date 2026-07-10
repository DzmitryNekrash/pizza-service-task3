import {
  pizzaReadySchema,
  checkIngredientsSchema,
} from "../../../api-contracts/src/index.js";

import { request } from "undici"; // Встроенный быстрый HTTP-клиент в Node.js

export async function orderRoutes(fastify, options) {
  // Эндпоинт: Маркировка заказа как "готово" с валидацией по общему контракту
  fastify
    .withTypeProvider()
    .post(
      "/orders/ready",
      { schema: { body: pizzaReadySchema } },
      async (req, reply) => {
        const { pizzaType, amount } = req.body;
        return reply.status(200).send({
          status: "success",
          message: `Order for ${amount} x ${pizzaType} marked as ready`,
        });
      },
    );

  // Эндпоинт: Заказ пиццы, который делает HTTP-вызов ко второму сервису для проверки ингредиентов
  // Эндпоинт: Заказ пиццы, использующий схему контракта для валидации перед HTTP-вызовом
  fastify.post("/orders/create", async (req, reply) => {
    const rawPayload = {
      warehouse: "Main-Warehouse",
      requiredIngredients: [{ id: "ing-001", units: 50 }],
    };

    try {
      // ИСПОЛЬЗУЕМ СХЕМУ: Безопасно валидируем и парсим данные перед отправкой во второй сервис
      const validatedPayload = checkIngredientsSchema.parse(rawPayload);

      // Исполняем требование ТЗ: межсервисный HTTP-вызов к Pizza Production Service (порт 3000)
      const response = await request(
        "http://localhost:3000/stock/check-availability",
        {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(validatedPayload), // Отправляем уже валидированные данные
        },
      );

      const responseData = await response.body.json();

      if (response.statusCode !== 200 || responseData.status === "error") {
        return reply.status(400).send({
          status: "error",
          message:
            "Ингредиентов недостаточно на складе, производство отклонено!",
        });
      }

      return reply.status(201).send({
        status: "success",
        message: "Заказ принят, ингредиенты зарезервированы",
        productionData: responseData,
      });
    } catch (err) {
      // Если Zod выкинул ошибку валидации
      if (err.name === "ZodError") {
        return reply.status(400).send({
          status: "error",
          message: "Данные запроса к контракту невалидны",
          details: err.errors,
        });
      }
      return reply.status(500).send({
        status: "error",
        message: "Второй сервис недоступен: " + err.message,
      });
    }
  });
}
