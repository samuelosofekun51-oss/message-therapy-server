import { Router, type IRouter } from "express";
import { db, testimonialsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  ListTestimonialsResponse,
  ListTestimonialsQueryParams,
  CreateTestimonialBody,
  UpdateTestimonialParams,
  UpdateTestimonialBody,
  UpdateTestimonialResponse,
  DeleteTestimonialParams,
} from "@workspace/api-zod";
import { requireAuth } from "../middlewares/auth";

const router: IRouter = Router();

router.get("/testimonials", async (req, res): Promise<void> => {
  const query = ListTestimonialsQueryParams.safeParse(req.query);
  const rows = await db.select().from(testimonialsTable).orderBy(testimonialsTable.createdAt);

  const showAll = query.success && query.data.all === true;
  const filtered = showAll ? rows : rows.filter(t => t.isApproved);

  const mapped = filtered.map(t => ({ ...t, createdAt: t.createdAt.toISOString() }));
  res.json(ListTestimonialsResponse.parse(mapped));
});

router.post("/testimonials", async (req, res): Promise<void> => {
  const parsed = CreateTestimonialBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [testimonial] = await db.insert(testimonialsTable).values({
    customerName: parsed.data.customerName,
    rating: parsed.data.rating,
    comment: parsed.data.comment,
    isApproved: false,
  }).returning();

  res.status(201).json({ ...testimonial, createdAt: testimonial.createdAt.toISOString() });
});

router.patch("/testimonials/:id", requireAuth, async (req, res): Promise<void> => {
  const params = UpdateTestimonialParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateTestimonialBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const data = parsed.data;
  const updateData: Record<string, unknown> = {};
  if (data.isApproved !== undefined) updateData.isApproved = data.isApproved;
  if (data.customerName !== undefined) updateData.customerName = data.customerName;
  if (data.rating !== undefined) updateData.rating = data.rating;
  if (data.comment !== undefined) updateData.comment = data.comment;

  const [testimonial] = await db.update(testimonialsTable)
    .set(updateData)
    .where(eq(testimonialsTable.id, params.data.id))
    .returning();

  if (!testimonial) {
    res.status(404).json({ error: "Testimonial not found" });
    return;
  }

  res.json(UpdateTestimonialResponse.parse({ ...testimonial, createdAt: testimonial.createdAt.toISOString() }));
});

router.delete("/testimonials/:id", requireAuth, async (req, res): Promise<void> => {
  const params = DeleteTestimonialParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [t] = await db.delete(testimonialsTable).where(eq(testimonialsTable.id, params.data.id)).returning();
  if (!t) {
    res.status(404).json({ error: "Testimonial not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;
