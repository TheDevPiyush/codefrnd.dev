import type { ErrorRequestHandler, RequestHandler } from "express";
import { ZodError } from "zod";
import { ErrorCode, type ApiErrorBody } from "@codefrnd/shared";
import { AppError } from "../lib/errors";

export const notFoundHandler: RequestHandler = (req, res) => {
  const body: ApiErrorBody = {
    error: { code: ErrorCode.NotFound, message: `No route for ${req.method} ${req.path}` },
  };
  res.status(404).json(body);
};

export const errorHandler: ErrorRequestHandler = (err: unknown, req, res, _next) => {
  let status = 500;
  let body: ApiErrorBody = { error: { code: ErrorCode.Internal, message: "Something went wrong" } };

  if (err instanceof AppError) {
    status = err.status;
    body = { error: { code: err.code, message: err.message, details: err.details } };
  } else if (err instanceof ZodError) {
    status = 400;
    body = {
      error: { code: ErrorCode.ValidationFailed, message: "Invalid input", details: err.issues },
    };
  } else if (isBodyParserError(err)) {
    status = err.status;
    const code = err.status === 413 ? ErrorCode.PayloadTooLarge : ErrorCode.BadRequest;
    body = { error: { code, message: err.message } };
  } else {
    req.log.error({ err }, "Unhandled error");
  }

  res.status(status).json(body);
};

function isBodyParserError(err: unknown): err is { status: number; message: string } {
  return (
    typeof err === "object" &&
    err !== null &&
    "type" in err &&
    "status" in err &&
    typeof err.status === "number" &&
    err.status < 500
  );
}
