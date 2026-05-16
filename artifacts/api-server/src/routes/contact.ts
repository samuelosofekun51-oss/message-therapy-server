import { Router, type IRouter } from "express";
import { db, contactMessagesTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  ListContactMessagesResponse,
  CreateContactMessageBody,
  MarkContactMessageReadParams,
  MarkContactMessageReadResponse,
} from "@workspace/api-zod";
import { requireAuth } from "../middlewares/auth";

const router: IRouter = Router();

router.get("/contact", requireAuth, async (_req, res): Promise<void> => {
  const rows = await db.select().from(contactMessagesTable).orderBy(contactMessagesTable.createdAt);
  const mapped = rows.map(m => ({ ...m, createdAt: m.createdAt.toISOString() }));
  res.json(ListContactMessagesResponse.parse(mapped));
});

router.post("/contact", async (req, res): Promise<void> => {
  const parsed = CreateContactMessageBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [msg] = await db.insert(contactMessagesTable).values({
    name: parsed.data.name,
    email: parsed.data.email,
    subject: parsed.data.subject,
    message: parsed.data.message,
    isRead: false,
  }).returning();

  res.status(201).json({ ...msg, createdAt: msg.createdAt.toISOString() });
});

router.patch("/contact/:id/read", requireAuth, async (req, res): Promise<void> => {
  const params = MarkContactMessageReadParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [msg] = await db.update(contactMessagesTable)
    .set({ isRead: true })
    .where(eq(contactMessagesTable.id, params.data.id))
    .returning();

  if (!msg) {
    res.status(404).json({ error: "Message not found" });
    return;
  }

  res.json(MarkContactMessageReadResponse.parse({ ...msg, createdAt: msg.createdAt.toISOString() }));
});

export default router;
