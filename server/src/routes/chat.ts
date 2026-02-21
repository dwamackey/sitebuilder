import { Router, Response } from "express";
import prisma from "../lib/prisma";
import anthropic from "../lib/anthropic";
import { authenticate, AuthRequest } from "../middleware/auth";
import { buildSystemPrompt } from "../lib/ai/system-prompt";
import { parseContentUpdates } from "../lib/ai/parse-response";

const router = Router();

router.use(authenticate);

router.post("/", async (req: AuthRequest, res: Response) => {
  try {
    const { siteId, message } = req.body;

    if (!siteId || !message) {
      res.status(400).json({ error: "siteId and message are required" });
      return;
    }

    // Verify site ownership
    const site = await prisma.site.findFirst({
      where: { id: siteId, userId: req.userId },
      include: {
        content: true,
        chatMessages: { orderBy: { createdAt: "asc" } },
      },
    });

    if (!site) {
      res.status(404).json({ error: "Site not found" });
      return;
    }

    // Save user message
    await prisma.chatMessage.create({
      data: { siteId, role: "user", content: message },
    });

    // Build messages for Claude
    const messages = site.chatMessages.map((m) => ({
      role: m.role as "user" | "assistant",
      content: m.content,
    }));
    messages.push({ role: "user", content: message });

    // Set up streaming response
    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.setHeader("Transfer-Encoding", "chunked");
    res.setHeader("Cache-Control", "no-cache");

    const systemPrompt = buildSystemPrompt({
      name: site.name,
      content: site.content as Record<string, unknown> | null,
    });

    // Stream from Claude
    let fullResponse = "";

    const stream = anthropic.messages.stream({
      model: "claude-sonnet-4-20250514",
      max_tokens: 4096,
      system: systemPrompt,
      messages,
    });

    stream.on("text", (text) => {
      fullResponse += text;
      res.write(text);
    });

    stream.on("end", async () => {
      // Parse and save content updates
      const updates = parseContentUpdates(fullResponse);

      if (updates) {
        const { generatedContent, ...flatFields } = updates;
        await prisma.siteContent.upsert({
          where: { siteId },
          create: {
            siteId,
            ...flatFields,
            generatedContent: generatedContent
              ? (generatedContent as object)
              : undefined,
          },
          update: {
            ...flatFields,
            generatedContent: generatedContent
              ? (generatedContent as object)
              : undefined,
          },
        });
      }

      // Save assistant message
      await prisma.chatMessage.create({
        data: {
          siteId,
          role: "assistant",
          content: fullResponse,
          contentSnapshot: updates ? (updates as object) : undefined,
        },
      });

      res.end();
    });

    stream.on("error", (error) => {
      console.error("Claude stream error:", error);
      if (!res.headersSent) {
        res.status(500).json({ error: "AI service error" });
      } else {
        res.end();
      }
    });
  } catch (error) {
    console.error("Chat error:", error);
    if (!res.headersSent) {
      res.status(500).json({ error: "Internal server error" });
    }
  }
});

export default router;
