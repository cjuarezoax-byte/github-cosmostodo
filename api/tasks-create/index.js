import { getContainer } from "../Shared/cosmos.js";
import { randomUUID } from "crypto";

export default async function (context, req) {
  try {
    const { title, userId } = req.body || {};
    if (!title || !userId) return { status: 400, body: "title y userId requeridos" };
    const container = await getContainer();
    const now = new Date().toISOString();
    const item = { id: randomUUID(), title, userId, isDone: false, insertedAt: now };
    const { resource } = await container.items.create(item, { disableAutomaticIdGeneration: true });
    return { status: 201, body: resource };
  } catch (err) {
    context.log.error(err);
    return { status: 500, body: err.message };
  }
}
