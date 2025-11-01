import { getContainer } from "../Shared/cosmos.js";

export default async function (context, req) {
  try {
    const id = req.query.id;
    const { isDone, title, userId } = req.body || {};
    if (!id || !userId) return { status: 400, body: "id y userId requeridos" };

    const container = await getContainer();
    const { resource: current } = await container.item(id, userId).read();
    if (!current) return { status: 404, body: "No encontrado" };
    if (current.userId !== userId) return { status: 403, body: "Forbidden" };

    if (typeof isDone === "boolean") current.isDone = isDone;
    if (typeof title === "string" && title.trim()) current.title = title.trim();

    const { resource } = await container.items.upsert(current);
    return { status: 200, body: resource };
  } catch (err) {
    context.log.error(err);
    return { status: 500, body: err.message };
  }
}
