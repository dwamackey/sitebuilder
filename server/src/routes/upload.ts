import { Router, Response } from "express";
import multer from "multer";
import path from "path";
import { randomUUID } from "crypto";
import prisma from "../lib/prisma";
import { authenticate, AuthRequest } from "../middleware/auth";

const storage = multer.diskStorage({
  destination: path.join(__dirname, "../uploads"),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${randomUUID()}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (_req, file, cb) => {
    const allowed = ["image/jpeg", "image/png", "image/gif", "image/webp"];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed"));
    }
  },
});

const router = Router();

router.use(authenticate);

router.post(
  "/",
  upload.single("image"),
  async (req: AuthRequest, res: Response) => {
    try {
      const { siteId, type } = req.body;

      if (!siteId || !type) {
        res.status(400).json({ error: "siteId and type are required" });
        return;
      }

      if (!["logo", "gallery"].includes(type)) {
        res.status(400).json({ error: "type must be 'logo' or 'gallery'" });
        return;
      }

      // Verify site ownership
      const site = await prisma.site.findFirst({
        where: { id: siteId, userId: req.userId },
      });

      if (!site) {
        res.status(404).json({ error: "Site not found" });
        return;
      }

      if (!req.file) {
        res.status(400).json({ error: "No file uploaded" });
        return;
      }

      // Check limits
      const existingCount = await prisma.siteImage.count({
        where: { siteId, type },
      });

      if (type === "logo" && existingCount >= 1) {
        // Replace existing logo
        await prisma.siteImage.deleteMany({ where: { siteId, type: "logo" } });
      }

      if (type === "gallery" && existingCount >= 15) {
        res.status(400).json({ error: "Maximum 15 gallery images allowed" });
        return;
      }

      const url = `/uploads/${req.file.filename}`;
      const image = await prisma.siteImage.create({
        data: {
          siteId,
          type,
          url,
          sortOrder: type === "gallery" ? existingCount : 0,
        },
      });

      res.status(201).json({ image });
    } catch (error) {
      console.error("Upload error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  }
);

export default router;
