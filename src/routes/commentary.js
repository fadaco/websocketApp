import { Router } from "express";
import { z } from "zod";
import { commentary } from "../db/schema.js";
import { db } from "../db/db.js";
import { matchIdParamSchema } from "../validation/matches.js";
import { createCommentarySchema } from "../validation/commentary.js";

export const commentaryRouter = Router();

commentaryRouter.get("/", (req, res) => {
  res.json({ message: "Commentary list" });
});

// POST /matches/:id/commentary
commentaryRouter.post("/", async (req, res) => {
    try {
      const params = matchIdParamSchema.parse(req.params);
      const payload = createCommentarySchema.parse(req.body);
      console.log("djdjdj")

    const [created] = await db
      .insert(commentary)
      .values({ matchId: params.id, ...payload })
      .returning();

    if (!created) {
      return res.status(500).json({ error: "Failed to create commentary" });
    }

    res.status(201).json(created);
  } catch (err) {
      console.log(err)
    if (err instanceof z.ZodError) {
      return res.status(400).json({ errors: err.errors });
    }

    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});
