import Fastify from "fastify";
import {
  serializerCompiler,
  validatorCompiler,
} from "fastify-type-provider-zod";
import { orderRoutes } from "./controllers/orderController.js";

const app = Fastify({ logger: false });

app.setValidatorCompiler(validatorCompiler);
app.setSerializerCompiler(serializerCompiler);

app.register(orderRoutes);

const start = async () => {
  try {
    // Этот сервис запускаем на порту 3001, чтобы он не конфликтовал с первым (порт 3000)
    await app.listen({ port: 3001, host: "0.0.0.0" });
    console.log("Pizza Ordering Service успешно запущен на порту 3001");
  } catch (err) {
    process.exit(1);
  }
};
start();
