import clientPromise from "../../../lib/mongodb";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).send("Method not allowed");
  }

  const { pageId, senderId, text } = req.body;

  if (!pageId || !senderId || !text) {
    return res.status(400).json({ error: "pageId, senderId, text sob lagbe" });
  }

  try {
    const client = await clientPromise;
    const db = client.db("fb_inbox");

    const pageInfo = await db.collection("pages").findOne({ pageId });
    if (!pageInfo) {
      return res.status(404).json({ error: "Page token paowa jay nai" });
    }

    const fetch = (await import("node-fetch")).default;
    const fbRes = await fetch(
      `https://graph.facebook.com/v21.0/me/messages?access_token=${pageInfo.pageAccessToken}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recipient: { id: senderId },
          message: { text },
        }),
      }
    );

    const fbData = await fbRes.json();

    if (fbData.error) {
      console.error("FB send error:", fbData.error);
      return res.status(500).json({ error: fbData.error.message });
    }

    // Save outgoing message in DB
    await db.collection("messages").insertOne({
      pageId,
      pageName: pageInfo.pageName,
      senderId,
      text,
      direction: "out",
      timestamp: new Date(),
      isRead: true,
    });

    return res.status(200).json({ success: true });
  } catch (error) {
    console.error("Send error:", error);
    return res.status(500).json({ error: "Server error" });
  }
}
