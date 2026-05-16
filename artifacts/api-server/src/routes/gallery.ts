import { Router, type IRouter } from "express";
import { db, galleryImagesTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  ListGalleryImagesResponse,
  CreateGalleryImageBody,
  DeleteGalleryImageParams,
} from "@workspace/api-zod";
import { requireAuth } from "../middlewares/auth";

const router: IRouter = Router();

router.get("/gallery", async (_req, res): Promise<void> => {
  const rows = await db.select().from(galleryImagesTable).orderBy(galleryImagesTable.sortOrder);
  const mapped = rows.map(g => ({ ...g, createdAt: g.createdAt.toISOString() }));
  res.json(ListGalleryImagesResponse.parse(mapped));
});

router.post("/gallery", requireAuth, async (req, res): Promise<void> => {
  const parsed = CreateGalleryImageBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [img] = await db.insert(galleryImagesTable).values({
    imageUrl: parsed.data.imageUrl,
    altText: parsed.data.altText,
    sortOrder: parsed.data.sortOrder ?? 0,
  }).returning();

  res.status(201).json({ ...img, createdAt: img.createdAt.toISOString() });
});

router.delete("/gallery/:id", requireAuth, async (req, res): Promise<void> => {
  const params = DeleteGalleryImageParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [img] = await db.delete(galleryImagesTable).where(eq(galleryImagesTable.id, params.data.id)).returning();
  if (!img) {
    res.status(404).json({ error: "Image not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;
