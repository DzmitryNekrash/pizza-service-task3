export class ShipmentService {
  // Заглушка метода регистрации поставки, которая всегда успешна
  async registerShipment(targetWarehouse, ingredients) {
    // В Задании 2 здесь появится паттерн Стратегия и проверка часов работы
    return {
      success: true,
      processedWarehouse: targetWarehouse,
      totalIngredientsReceived: ingredients.length,
    };
  }
}
