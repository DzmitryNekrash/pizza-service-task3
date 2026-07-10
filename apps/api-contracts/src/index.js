import { z } from "zod";

// Схема для отправки информации об изготовленных пиццах (Задание 3, пункт 1)
export const pizzaReadySchema = z.object({
  pizzaType: z.string().min(1, "Тип пиццы обязателен"),
  amount: z.number().positive("Количество должно быть больше нуля"),
});

// Схема для проверки доступности ингредиентов на складе (Задание 3, пункт 3)
export const checkIngredientsSchema = z.object({
  warehouse: z.string().min(1),
  requiredIngredients: z.array(
    z.object({
      id: z.string().min(1),
      units: z.number().positive(),
    }),
  ),
});
