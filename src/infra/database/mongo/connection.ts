import { MongoClient } from "mongodb";

export async function connectMongo(url: string, dbName: string) {
    const client = new MongoClient(url);
    await client.connect();
    return { client, db: client.db(dbName) }
}