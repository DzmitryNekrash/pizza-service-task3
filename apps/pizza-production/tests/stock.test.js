import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { app } from "../src/app.js";

describe("Stock Management API Tests", () => {
  // Ждем инициализации Fastify перед тестами
  beforeAll(async () => {
    await app.ready();
  });

  // Закрываем сервер после тестов
  afterAll(async () => {
    await app.close();
  });

  it("должен вернуть 200 OK при отправке валидных данных поставки", async () => {
    const response = await app.inject({
      method: "POST",
      url: "/stock/shipments",
      payload: {
        targetWarehouse: "Main-Warehouse",
        ingredients: [
          { id: "ing-001", units: 150 },
          { id: "ing-002", units: 50 },
        ],
      },
    });

    expect(response.statusCode).toBe(200);
    const body = JSON.parse(response.body);
    expect(body.status).toBe("success");
  });

  it("должен вернуть 400 Bad Request, если тело запроса невалидно (пропуск полей)", async () => {
    const response = await app.inject({
      method: "POST",
      url: "/stock/shipments",
      payload: {
        // Опущено обязательное поле targetWarehouse
        ingredients: [
          { id: "ing-001", units: -10 }, // Количество не может быть отрицательным
        ],
      },
    });

    expect(response.statusCode).toBe(400);
  });
});
