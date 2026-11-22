import {
  CreateRuntimeProfileSchema,
  LAB_LIMIT_CEILING,
  RunRequestSchema,
  UpdateRuntimeProfileSchema,
  type RunEvent,
} from "@codefrnd/shared";
import { Router } from "express";
import { z } from "zod";
import { profileOf, requirePermission, requireProfile } from "../../middleware/auth";
import { rateLimit } from "../../middleware/rate-limit";
import {
  createRuntimeProfile,
  getLabUsage,
  getRunState,
  listRuntimeProfiles,
  startRun,
  subscribeToRun,
  updateRuntimeProfile,
} from "./lab.service";

export const labRouter = Router();

// Covers the longest run any profile allows, plus time waiting in the queue.
const STREAM_TIMEOUT_MS =
  LAB_LIMIT_CEILING.compileTimeoutMs + LAB_LIMIT_CEILING.runTimeoutMs + 60_000;

labRouter.get("/profiles", requirePermission("lab:manageLimits"), async (_req, res) => {
  res.json(await listRuntimeProfiles());
});

labRouter.post("/profiles", requirePermission("lab:manageLimits"), async (req, res) => {
  await createRuntimeProfile(profileOf(req), CreateRuntimeProfileSchema.parse(req.body));
  res.status(201).end();
});

labRouter.patch("/profiles/:id", requirePermission("lab:manageLimits"), async (req, res) => {
  const id = z.string().max(64).parse(req.params.id);
  await updateRuntimeProfile(profileOf(req), id, UpdateRuntimeProfileSchema.parse(req.body));
  res.status(204).end();
});

labRouter.use(requireProfile);

labRouter.get("/usage", async (req, res) => {
  res.json(await getLabUsage(profileOf(req).id));
});

// Coarse abuse guard only; the per-user limit from the runtime profile is enforced in startRun.
labRouter.post("/runs", rateLimit("lab-run-ceiling", 600, 60), async (req, res) => {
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
        usage: null,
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
