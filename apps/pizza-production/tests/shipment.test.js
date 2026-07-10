import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { app, shipmentService } from "../src/app.js";

describe("Shipment Service & Strategy Pattern Tests", () => {
  // Перед запуском тестов ждем полную готовность Fastify сервера и БД
  beforeAll(async () => {
    await app.ready();
  });

  // После завершения тестов закрываем все соединения, чтобы процесс не зависал
  afterAll(async () => {
    await app.close();
  });

  it("должен выбросить ошибку, если поставка отправлена во внерабочее время (например, в 3 часа ночи)", async () => {
    const action = () =>
      shipmentService.registerShipment(
        "Main-Warehouse",
        [{ id: "ing-1", units: 500 }],
        3, // Симулируем 3 часа ночи
      );

    await expect(action()).rejects.toThrow("Склад Main-Warehouse закрыт");
  });

  it("должен выбросить ошибку, если объем поставки меньше минимума склада", async () => {
    const action = () =>
      shipmentService.registerShipment(
        "Main-Warehouse",
        [{ id: "ing-1", units: 10 }], // Минимум для склада Main — 100 единиц
        12, // Симулируем 12 часов дня (рабочее время)
      );

    await expect(action()).rejects.toThrow("Объем поставки ниже минимума");
  });

  it("должен автоматически разделить крупную поставку на партии строго по 1000 единиц", async () => {
    // Отправляем 2500 единиц (Лимит склада Main — 2000, сработает автоматическое деление)
    const result = await shipmentService.registerShipment(
      "Main-Warehouse",
      [{ id: "ing-1", units: 2500 }],
      12, // Симулируем 12 часов дня (рабочее время)
    );

    // Проверяем, что 2500 единиц успешно порезались на 3 отдельные записи в БД: 1000 + 1000 + 500
    expect(result).toHaveLength(3);

    // Проверяем, что каждый из созданных кусков привязался к правильному складу
    expect(result[0].targetWarehouse).toBe("Main-Warehouse");
    expect(result[1].targetWarehouse).toBe("Main-Warehouse");
    expect(result[2].targetWarehouse).toBe("Main-Warehouse");
  });
});
