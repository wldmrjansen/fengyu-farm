"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const app_module_1 = require("./app.module");
const platform_fastify_1 = require("@nestjs/platform-fastify");
async function bootstrap() {
    const app = await core_1.NestFactory.create(app_module_1.AppModule, new platform_fastify_1.FastifyAdapter({
        bodyLimit: 50 * 1024 * 1024,
    }));
    app.enableCors({
        origin: true,
        credentials: true,
    });
    app.enableShutdownHooks();
    const port = process.env.NJS_SERVER_PORT || '3000';
    await app.listen(port, '0.0.0.0');
    console.log(`Server running on port ${port}`);
}
void bootstrap();
//# sourceMappingURL=main.js.map