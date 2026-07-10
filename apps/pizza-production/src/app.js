import Fastify from "fastify";
import {
  serializerCompiler,
  validatorCompiler,
} from "fastify-type-provider-zod";
import { healthRoutes } from "./routes/health.js";
import { stockRoutes } from "./routes/stock.js";

// Создаем экземпляр Fastify с логированием для удобства отладки
export const app = Fastify({ logger: true });

// Подключаем компиляторы Zod для валидации схем (Бонусные баллы)
app.setValidatorCompiler(validatorCompiler);
app.setSerializerCompiler(serializerCompiler);

// Регистрируем наши слои контроллеров (роуты)
app.register(healthRoutes);
app.register(stockRoutes);

// Запуск сервера (только если файл запущен напрямую, а не импортирован тестами)
if (process.argv[1] === import.meta.filename) {
  const start = async () => {
    try {
      await app.listen({ port: 3000, host: "0.0.0.0" });
      app.log.info("Сервер успешно запущен на порту 3000");
    } catch (err) {
      app.log.error(err);
      process.exit(1);
    }
  };
  start();
}
