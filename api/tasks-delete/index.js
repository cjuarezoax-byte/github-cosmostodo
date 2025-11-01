import { getContainer } from "../Shared/cosmos.js";

export default async function (context, req) {
  try {
    const id = req.query.id;
    const userId = req.query.userId;
    if (!id || !userId) return { status: 400, body: "id y userId requeridos" };

    const container = await getContainer();
    await container.item(id, userId).delete();
    return { status: 204 };
  } catch (err) {
    context.log.error(err);
    return { status: 500, body: err.message };
  }
}
