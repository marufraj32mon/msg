import clientPromise from "../../../lib/mongodb";

export default async function handler(req, res) {
  const client = await clientPromise;
  const db = client.db("fb_inbox");

  if (req.method === "GET") {
    const pages = await db
      .collection("pages")
      .find({}, { projection: { pageAccessToken: 0 } }) // token client e pathai na
      .toArray();
    return res.status(200).json(pages);
  }

  if (req.method === "POST") {
    const { pageId, pageName, pageAccessToken } = req.body;

    if (!pageId || !pageName || !pageAccessToken) {
      return res.status(400).json({ error: "pageId, pageName, pageAccessToken sob lagbe" });
    }

    await db.collection("pages").updateOne(
      { pageId },
      { $set: { pageId, pageName, pageAccessToken } },
      { upsert: true }
    );

    return res.status(200).json({ success: true });
  }

  if (req.method === "DELETE") {
    const { pageId } = req.body;
    await db.collection("pages").deleteOne({ pageId });
    return res.status(200).json({ success: true });
  }

  return res.status(405).send("Method not allowed");
}
