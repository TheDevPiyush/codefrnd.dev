import {
  CreateRuntimeProfileSchema,
  LAB_LIMIT_CEILING,
  LAB_VIEWER_LEASE,
  RunRequestSchema,
  RunStdinSchema,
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
  readRunLog,
  renewRunViewer,
  sendRunControl,
  startRun,
  subscribeToRun,
  updateRuntimeProfile,
} from "./lab.service";

export const labRouter = Router();

// Covers the longest run any profile allows, plus time waiting in the queue.
const STREAM_TIMEOUT_MS =
  LAB_LIMIT_CEILING.compileTimeoutMs + LAB_LIMIT_CEILING.sessionTimeoutMs + 60_000;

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

labRouter.post("/runs/:id/stdin", rateLimit("lab-stdin", 600, 60), async (req, res) => {
  const runId = z.uuid().parse(req.params.id);
  const input = RunStdinSchema.parse(req.body);
  await sendRunControl(
    profileOf(req).id,
    runId,
    "data" in input ? { type: "stdin", data: input.data } : { type: "eof" },
  );
  res.status(204).end();
});

labRouter.post("/runs/:id/stop", async (req, res) => {
  await sendRunControl(profileOf(req).id, z.uuid().parse(req.params.id), { type: "stop" });
  res.status(204).end();
});

// Streams a run's events. `after` resumes from the last seq a client saw after a reconnect.
labRouter.get("/runs/:id/events", async (req, res) => {
  const runId = z.uuid().parse(req.params.id);
  const after = z.coerce.number().int().min(0).default(0).parse(req.query.after);
  await getRunState(profileOf(req).id, runId);

  res.writeHead(200, {
    "Content-Type": "text/event-stream",
    "Cache-Control": "no-cache, no-transform",
    Connection: "keep-alive",
    "X-Accel-Buffering": "no",
  });

  let closed = false;
  let lastSeq = after;
  const send = (event: RunEvent) => {
    if (closed || event.seq <= lastSeq) return;
    lastSeq = event.seq;
    res.write(`id: ${event.seq}\ndata: ${JSON.stringify(event)}\n\n`);
    if (event.type === "finished") close();
  };

  // Subscribe before reading the log so nothing published in between is lost; seq drops repeats.
  let replaying = true;
  const live: RunEvent[] = [];
  const unsubscribe = await subscribeToRun(runId, (event) => {
    if (replaying) live.push(event);
    else send(event);
  });
  // Keeps the connection open through proxies and tells the worker someone is still watching.
  const heartbeat = setInterval(() => {
    res.write(": ping\n\n");
    void renewRunViewer(runId);
  }, LAB_VIEWER_LEASE.renewMs);
  const timeout = setTimeout(() => {
    send({
      seq: Number.MAX_SAFE_INTEGER,
      type: "finished",
      result: {
        outcome: "error",
        message: "The code runner took too long to respond.",
        exitCode: null,
        signal: null,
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

  for (const event of await readRunLog(runId, after)) send(event);
  replaying = false;
  for (const event of live) send(event);
});
