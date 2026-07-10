// Базовый класс стратегии (интерфейс)
class BaseWarehouseStrategy {
  constructor(name, startHour, endHour, minUnits, maxUnits) {
    this.name = name;
    this.startHour = startHour; // Например, 8 (08:00)
    this.endHour = endHour; // Например, 20 (20:00)
    this.minUnits = minUnits;
    this.maxUnits = maxUnits;
  }

  validate(totalUnits, currentHour) {
    // 1. Проверка рабочих часов
    if (currentHour < this.startHour || currentHour >= this.endHour) {
      throw new Error(
        `Склад ${this.name} закрыт. Рабочее время: с ${this.startHour}:00 до ${this.name === "East" ? "16" : this.endHour}:00`,
      );
    }
    // 2. Проверка минимального лимита
    if (totalUnits < this.minUnits) {
      throw new Error(
        `Объем поставки ниже минимума для склада ${this.name} (${this.minUnits} ед.)`,
      );
    }
    // 3. Возвращаем true, если лимит превышен и требуется дробление
    return totalUnits > this.maxUnits;
  }
}

// Конкретные стратегии для разных складов
export const warehouseStrategies = {
  "Main-Warehouse": new BaseWarehouseStrategy(
    "Main-Warehouse",
    8,
    22,
    100,
    2000,
  ),
  "West-Warehouse": new BaseWarehouseStrategy(
    "West-Warehouse",
    6,
    18,
    50,
    1500,
  ),
  "East-Warehouse": new BaseWarehouseStrategy(
    "East-Warehouse",
    9,
    16,
    200,
    3000,
  ),
};
