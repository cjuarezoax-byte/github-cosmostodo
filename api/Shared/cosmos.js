import { CosmosClient } from "@azure/cosmos";

const endpoint = process.env.COSMOS_DB_ENDPOINT;
const key = process.env.COSMOS_DB_KEY;
const databaseId = process.env.COSMOS_DB_DATABASE || "todo";
const containerId = process.env.COSMOS_DB_CONTAINER || "tasks";

if (!endpoint || !key) {
  console.warn("⚠️ COSMOS_DB_ENDPOINT/COSMOS_DB_KEY no configurados. Configúralos en Azure o local.settings.json");
}

const client = new CosmosClient({ endpoint, key });

export async function getContainer() {
  // Crea DB y contenedor si no existen (útil en local)
  const { database } = await client.databases.createIfNotExists({ id: databaseId });
  const { container } = await database.containers.createIfNotExists({
    id: containerId,
    partitionKey: { paths: ["/userId"] }
  });
  return container;
}
