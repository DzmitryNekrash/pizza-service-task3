import "dotenv/config";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

async function run() {
  console.log("🔄 Запуск миграций базы данных...");

  // Создаем временный клиент для миграций с ограничением на 1 соединение (требование Drizzle)
  const migrationClient = postgres(process.env.DATABASE_URL, { max: 1 });
  const db = drizzle(migrationClient);

  try {
    // Указываем путь к папке с миграциями. Если папки drizzle еще нет,
    // Drizzle ORM автоматически создаст базовую структуру таблиц прямо по схеме!
    await migrate(db, { migrationsFolder: "./drizzle" });
    console.log("✅ Миграции успешно применены к PostgreSQL в Docker!");
  } catch (error) {
    console.error("❌ Ошибка при выполнении миграций:", error);
  } finally {
    await migrationClient.end();
  }
}

run();
