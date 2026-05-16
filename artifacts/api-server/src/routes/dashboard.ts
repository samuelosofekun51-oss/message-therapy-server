import { Router, type IRouter } from "express";
import { db, bookingsTable, servicesTable, testimonialsTable, contactMessagesTable } from "@workspace/db";
import { eq, count } from "drizzle-orm";
import { GetDashboardStatsResponse } from "@workspace/api-zod";
import { requireAuth } from "../middlewares/auth";

const router: IRouter = Router();

router.get("/dashboard/stats", requireAuth, async (_req, res): Promise<void> => {
  const [{ value: totalBookings }] = await db.select({ value: count() }).from(bookingsTable);
  const [{ value: pendingBookings }] = await db.select({ value: count() }).from(bookingsTable).where(eq(bookingsTable.status, "pending"));
  const [{ value: approvedBookings }] = await db.select({ value: count() }).from(bookingsTable).where(eq(bookingsTable.status, "approved"));
  const [{ value: rejectedBookings }] = await db.select({ value: count() }).from(bookingsTable).where(eq(bookingsTable.status, "rejected"));
  const [{ value: totalServices }] = await db.select({ value: count() }).from(servicesTable);
  const [{ value: totalTestimonials }] = await db.select({ value: count() }).from(testimonialsTable);
  const [{ value: unreadMessages }] = await db.select({ value: count() }).from(contactMessagesTable).where(eq(contactMessagesTable.isRead, false));

  res.json(GetDashboardStatsResponse.parse({
    totalBookings: Number(totalBookings),
    pendingBookings: Number(pendingBookings),
    approvedBookings: Number(approvedBookings),
    rejectedBookings: Number(rejectedBookings),
    totalServices: Number(totalServices),
    totalTestimonials: Number(totalTestimonials),
    unreadMessages: Number(unreadMessages),
  }));
});

export default router;
