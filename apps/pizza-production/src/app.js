import Fastify from "fastify";
import "dotenv/config";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import {
  serializerCompiler,
  validatorCompiler,
} from "fastify-type-provider-zod";

// Инициализируем и экспортируем app на самом верху, чтобы исключить undefined в тестах
export const app = Fastify({ logger: false }); // Отключаем лишние логи сервера во время тестов

// Настройка подключения к PostgreSQL через Drizzle ORM
const queryClient = postgres(process.env.DATABASE_URL);
export const db = drizzle(queryClient);

// Импортируем роуты и слои логики ПОСЛЕ инициализации базы данных
import { healthRoutes } from "./routes/health.js";
import { stockRoutes } from "./routes/stock.js";
import { ShipmentRepository } from "./db/repository.js";
import { ShipmentService } from "./core/services/shipmentService.js";

// Создаем репозиторий и сервис
export const shipmentRepository = new ShipmentRepository(db);
export const shipmentService = new ShipmentService(shipmentRepository);

// Настраиваем компиляторы валидации Zod
app.setValidatorCompiler(validatorCompiler);
app.setSerializerCompiler(serializerCompiler);

// Декорируем экземпляр fastify, делая сервис доступным внутри контроллеров
app.decorate("shipmentService", shipmentService);

// Регистрируем роуты
app.register(healthRoutes);
app.register(stockRoutes);

// Запуск сервера в обычном режиме (не в режиме тестов)
if (process.argv[1] === import.meta.filename) {
  const start = async () => {
    try {
      await app.listen({ port: 3000, host: "0.0.0.0" });
      console.log("🚀 Сервер успешно запущен на порту 3000");
    } catch (err) {
      app.log.error(err);
      process.exit(1);
    }
  };
  start();
}
