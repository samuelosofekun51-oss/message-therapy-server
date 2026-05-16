import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import servicesRouter from "./services";
import bookingsRouter from "./bookings";
import testimonialsRouter from "./testimonials";
import contactRouter from "./contact";
import galleryRouter from "./gallery";
import dashboardRouter from "./dashboard";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(servicesRouter);
router.use(bookingsRouter);
router.use(testimonialsRouter);
router.use(contactRouter);
router.use(galleryRouter);
router.use(dashboardRouter);

export default router;
