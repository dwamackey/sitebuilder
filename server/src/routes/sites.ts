import { Router, Response } from "express";
import prisma from "../lib/prisma";
import { authenticate, AuthRequest } from "../middleware/auth";

const router = Router();

router.use(authenticate);

// List user's sites
router.get("/", async (req: AuthRequest, res: Response) => {
  try {
    const sites = await prisma.site.findMany({
      where: { userId: req.userId },
      include: { content: { select: { tagline: true } } },
      orderBy: { updatedAt: "desc" },
    });
    res.json({ sites });
  } catch (error) {
    console.error("List sites error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Create a new site
router.post("/", async (req: AuthRequest, res: Response) => {
  try {
    const { name } = req.body;
    if (!name) {
      res.status(400).json({ error: "Site name is required" });
      return;
    }

    const slug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

    // Ensure unique slug
    let finalSlug = slug;
    let counter = 1;
    while (await prisma.site.findUnique({ where: { slug: finalSlug } })) {
      finalSlug = `${slug}-${counter}`;
      counter++;
    }

    const site = await prisma.site.create({
      data: {
        userId: req.userId!,
        name,
        slug: finalSlug,
        content: { create: {} },
      },
      include: { content: true },
    });

    res.status(201).json({ site });
  } catch (error) {
    console.error("Create site error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Get single site
router.get("/:siteId", async (req: AuthRequest, res: Response) => {
  try {
    const siteId = req.params.siteId as string;
    const site = await prisma.site.findFirst({
      where: { id: siteId, userId: req.userId },
      include: {
        content: true,
        images: { orderBy: { sortOrder: "asc" } },
        chatMessages: { orderBy: { createdAt: "asc" } },
      },
    });

    if (!site) {
      res.status(404).json({ error: "Site not found" });
      return;
    }

    res.json({ site });
  } catch (error) {
    console.error("Get site error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Update site
router.patch("/:siteId", async (req: AuthRequest, res: Response) => {
  try {
    const siteId = req.params.siteId as string;
    const site = await prisma.site.findFirst({
      where: { id: siteId, userId: req.userId },
    });

    if (!site) {
      res.status(404).json({ error: "Site not found" });
      return;
    }

    const { name } = req.body;
    const updated = await prisma.site.update({
      where: { id: site.id },
      data: { name },
    });

    res.json({ site: updated });
  } catch (error) {
    console.error("Update site error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Delete site
router.delete("/:siteId", async (req: AuthRequest, res: Response) => {
  try {
    const siteId = req.params.siteId as string;
    const site = await prisma.site.findFirst({
      where: { id: siteId, userId: req.userId },
    });

    if (!site) {
      res.status(404).json({ error: "Site not found" });
      return;
    }

    await prisma.site.delete({ where: { id: site.id } });
    res.json({ message: "Site deleted" });
  } catch (error) {
    console.error("Delete site error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Get site content
router.get("/:siteId/content", async (req: AuthRequest, res: Response) => {
  try {
    const siteId = req.params.siteId as string;
    const site = await prisma.site.findFirst({
      where: { id: siteId, userId: req.userId },
    });

    if (!site) {
      res.status(404).json({ error: "Site not found" });
      return;
    }

    const content = await prisma.siteContent.findUnique({
      where: { siteId: site.id },
    });

    res.json({ content });
  } catch (error) {
    console.error("Get content error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Update site content
router.put("/:siteId/content", async (req: AuthRequest, res: Response) => {
  try {
    const siteId = req.params.siteId as string;
    const site = await prisma.site.findFirst({
      where: { id: siteId, userId: req.userId },
    });

    if (!site) {
      res.status(404).json({ error: "Site not found" });
      return;
    }

    const content = await prisma.siteContent.upsert({
      where: { siteId: site.id },
      create: { siteId: site.id, ...req.body },
      update: req.body,
    });

    res.json({ content });
  } catch (error) {
    console.error("Update content error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
