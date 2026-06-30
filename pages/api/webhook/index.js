import clientPromise from "../../../lib/mongodb";

const VERIFY_TOKEN = process.env.WEBHOOK_VERIFY_TOKEN;

export default async function handler(req, res) {
  if (req.method === "GET") {
    // Facebook webhook verification
    const mode = req.query["hub.mode"];
    const token = req.query["hub.verify_token"];
    const challenge = req.query["hub.challenge"];

    if (mode === "subscribe" && token === VERIFY_TOKEN) {
      console.log("Webhook verified");
      return res.status(200).send(challenge);
    } else {
      return res.status(403).send("Forbidden");
    }
  }

  if (req.method === "POST") {
    const body = req.body;

    try {
      const client = await clientPromise;
      const db = client.db("fb_inbox");

      if (body.object === "page") {
        for (const entry of body.entry) {
          const pageId = entry.id;
          const messagingEvents = entry.messaging || [];

          for (const event of messagingEvents) {
            // Skip echo of our own sent messages duplicating (optional)
            if (event.message && !event.message.is_echo) {
              const senderId = event.sender.id;
              const messageText = event.message.text || "[Non-text content]";
              const timestamp = event.timestamp || Date.now();

              // Get page info to attach page name
              const pageInfo = await db
                .collection("pages")
                .findOne({ pageId });

              await db.collection("messages").insertOne({
                pageId,
                pageName: pageInfo ? pageInfo.pageName : "Unknown Page",
                senderId,
                text: messageText,
                direction: "in",
                timestamp: new Date(timestamp),
                isRead: false,
              });

              // Try to fetch & store sender's name (only if not already saved)
              const existingContact = await db
                .collection("contacts")
                .findOne({ senderId, pageId });

              if (!existingContact && pageInfo) {
                try {
                  const fetch = (await import("node-fetch")).default;
                  const profileRes = await fetch(
                    `https://graph.facebook.com/${senderId}?fields=first_name,last_name&access_token=${pageInfo.pageAccessToken}`
                  );
                  const profileData = await profileRes.json();
                  await db.collection("contacts").insertOne({
                    senderId,
                    pageId,
                    name:
                      profileData.first_name
                        ? `${profileData.first_name} ${profileData.last_name || ""}`.trim()
                        : "Unknown User",
                  });
                } catch (e) {
                  console.error("Could not fetch profile", e);
                }
              }
            }
          }
        }
      }

      return res.status(200).send("EVENT_RECEIVED");
    } catch (error) {
      console.error("Webhook error:", error);
      return res.status(500).send("Server error");
    }
  }

  return res.status(405).send("Method not allowed");
}
console.log("Query:", req.query);
console.log("VERIFY_TOKEN:", process.env.WEBHOOK_VERIFY_TOKEN);
