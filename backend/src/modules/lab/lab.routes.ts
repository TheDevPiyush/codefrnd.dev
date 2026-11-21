import { RunRequestSchema, type RunEvent } from "@codefrnd/shared";
import { Router } from "express";
import { z } from "zod";
import { profileOf, requireProfile } from "../../middleware/auth";
import { rateLimit } from "../../middleware/rate-limit";
import { getRunState, startRun, subscribeToRun } from "./lab.service";

export const labRouter = Router();
labRouter.use(requireProfile);

const STREAM_TIMEOUT_MS = 60_000;

labRouter.post("/runs", rateLimit("lab-run", 30, 60), async (req, res) => {
  const request = RunRequestSchema.parse(req.body);
  const runId = await startRun(profileOf(req).id, request);
  res.status(202).json({ runId });
});

labRouter.get("/runs/:id", async (req, res) => {
  res.json(await getRunState(profileOf(req).id, z.uuid().parse(req.params.id)));
});

labRouter.get("/runs/:id/events", async (req, res) => {
  const runId = z.uuid().parse(req.params.id);
  const userId = profileOf(req).id;
  await getRunState(userId, runId);

  res.writeHead(200, {
    "Content-Type": "text/event-stream",
    "Cache-Control": "no-cache, no-transform",
    Connection: "keep-alive",
    "X-Accel-Buffering": "no",
  });

  let closed = false;
  const send = (event: RunEvent) => {
    if (!closed) res.write(`data: ${JSON.stringify(event)}\n\n`);
    if (event.status === "finished") close();
  };

  const unsubscribe = await subscribeToRun(runId, send);
  const heartbeat = setInterval(() => res.write(": ping\n\n"), 15_000);
  const timeout = setTimeout(() => {
    send({
      status: "finished",
      result: {
        outcome: "error",
        message: "The code runner took too long to respond.",
        compile: null,
        run: null,
        durationMs: 0,
      },
    });
  }, STREAM_TIMEOUT_MS);

  function close() {
    if (closed) return;
    closed = true;
    clearInterval(heartbeat);
    clearTimeout(timeout);
    unsubscribe();
    res.end();
  }
  req.on("close", close);

  // Re-read after subscribing: the run may have finished before the subscription was active.
  const { userId: _owner, ...current } = await getRunState(userId, runId);
  send(current);
});
