import { getContainer } from "../Shared/cosmos.js";

export default async function (context, req) {
  try {
    const userId = req.query.userId;
    const showDone = req.query.showDone !== "0";
    if (!userId) return { status: 400, body: "userId requerido" };

    const container = await getContainer();
    const querySpec = {
      query: `SELECT c.id, c.title, c.userId, c.isDone, c.insertedAt
              FROM c WHERE c.userId = @uid ${showDone ? "" : "AND c.isDone = false"} ORDER BY c.insertedAt DESC`,
      parameters: [{ name: "@uid", value: userId }]
    };
    const { resources } = await container.items.query(querySpec).fetchAll();
    return { status: 200, body: resources };
  } catch (err) {
    context.log.error(err);
    return { status: 500, body: err.message };
  }
}
