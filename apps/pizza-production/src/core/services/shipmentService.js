import { warehouseStrategies } from "../strategies/warehouseStrategies.js";

export class ShipmentService {
  constructor(repository) {
    this.repository = repository; // Внедряем зависимость репозитория
  }

  async registerShipment(
    targetWarehouse,
    ingredients,
    forcedHourForTest = null,
  ) {
    const strategy = warehouseStrategies[targetWarehouse];
    if (!strategy) {
      throw new Error(`Склад '${targetWarehouse}' не поддерживается.`);
    }

    // Считаем общее количество единиц во всей поставке
    const totalUnits = ingredients.reduce((sum, ing) => sum + ing.units, 0);

    // Получаем текущий час (или берем переданный из тестов для симуляции времени)
    const currentHour =
      forcedHourForTest !== null ? forcedHourForTest : new Date().getHours();

    // Проверяем бизнес-правила через стратегию конкретного склада
    const needsSplitting = strategy.validate(totalUnits, currentHour);

    const savedShipments = [];

    if (needsSplitting) {
      // Алгоритм дробления: режем массив ингредиентов на чанки/партии максимум по 1000 единиц
      let currentBatch = [];
      let currentBatchUnits = 0;

      for (const ingredient of ingredients) {
        let unitsLeft = ingredient.units;

        while (unitsLeft > 0) {
          const spaceInCurrentBatch = 1000 - currentBatchUnits;
          const unitsToTake = Math.min(unitsLeft, spaceInCurrentBatch);

          currentBatch.push({ id: ingredient.id, units: unitsToTake });
          currentBatchUnits += unitsToTake;
          unitsLeft -= unitsToTake;

          // Если чанк заполнился до 1000 единиц, сохраняем его в базу через репозиторий
          if (currentBatchUnits === 1000) {
            const shipment = await this.repository.createShipment(
              targetWarehouse,
              currentBatch,
            );
            savedShipments.push(shipment);
            currentBatch = [];
            currentBatchUnits = 0;
          }
        }
      }

      // Сохраняем остаток, если он есть
      if (currentBatch.length > 0) {
        const shipment = await this.repository.createShipment(
          targetWarehouse,
          currentBatch,
        );
        savedShipments.push(shipment);
      }
    } else {
      // Если дробление не требуется, просто сохраняем одну поставку как есть
      const shipment = await this.repository.createShipment(
        targetWarehouse,
        ingredients,
      );
      savedShipments.push(shipment);
    }

    return savedShipments;
  }
}
