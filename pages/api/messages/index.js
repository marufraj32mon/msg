import clientPromise from "../../../lib/mongodb";

export default async function handler(req, res) {
  const client = await clientPromise;
  const db = client.db("fb_inbox");

  if (req.method === "GET") {
    const { senderId, pageId } = req.query;

    // Single thread fetch
    if (senderId && pageId) {
      const messages = await db
        .collection("messages")
        .find({ senderId, pageId })
        .sort({ timestamp: 1 })
        .toArray();

      // mark as read
      await db
        .collection("messages")
        .updateMany({ senderId, pageId, isRead: false }, { $set: { isRead: true } });

      return res.status(200).json(messages);
    }

    // Conversation list (grouped by senderId+pageId, latest message)
    const conversations = await db
      .collection("messages")
      .aggregate([
        { $sort: { timestamp: -1 } },
        {
          $group: {
            _id: { senderId: "$senderId", pageId: "$pageId" },
            lastMessage: { $first: "$text" },
            lastTimestamp: { $first: "$timestamp" },
            pageName: { $first: "$pageName" },
            unreadCount: {
              $sum: {
                $cond: [{ $and: [{ $eq: ["$isRead", false] }, { $eq: ["$direction", "in"] }] }, 1, 0],
              },
            },
          },
        },
        { $sort: { lastTimestamp: -1 } },
      ])
      .toArray();

    // Attach contact names
    const contacts = await db.collection("contacts").find({}).toArray();
    const enriched = conversations.map((c) => {
      const contact = contacts.find(
        (ct) => ct.senderId === c._id.senderId && ct.pageId === c._id.pageId
      );
      return {
        senderId: c._id.senderId,
        pageId: c._id.pageId,
        pageName: c.pageName,
        contactName: contact ? contact.name : "Unknown User",
        lastMessage: c.lastMessage,
        lastTimestamp: c.lastTimestamp,
        unreadCount: c.unreadCount,
      };
    });

    return res.status(200).json(enriched);
  }

  return res.status(405).send("Method not allowed");
}
