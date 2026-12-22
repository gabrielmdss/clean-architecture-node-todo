import { env } from './config/env'
import { connectMongo } from '../infra/database/mongo/connection'
import { buildApp } from './app'

async function bootstrap() {
    const { db } = await connectMongo(env.MONGO_URL, env.MONGO_DB);
    const app = buildApp(db);
    await app.listen({ port: env.PORT, host: '0.0.0.0' })
};

bootstrap()