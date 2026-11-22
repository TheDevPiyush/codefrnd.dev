# The lab worker plus everything it needs to run user code: the isolate sandbox and one toolchain
# per language in lab/src/languages.ts. Build context is the repo root (the worker uses shared/).
ARG DEBIAN=debian:trixie-slim@sha256:a72b4433de1cf7d6bae0c4cee74d0547f58601a643b3375f070c51600d63b6b2

FROM ${DEBIAN} AS isolate
RUN apt-get update \
  && apt-get install -y --no-install-recommends gcc libc6-dev make libcap-dev libseccomp-dev
ADD --checksum=sha256:2a2102aaf10efdb1d2eedcaaafe343a838407e2e21bca8594f8d74cf22915628 \
  https://github.com/ioi/isolate/archive/refs/tags/v2.7.tar.gz /tmp/isolate.tar.gz
RUN tar -xzf /tmp/isolate.tar.gz -C /tmp && make -C /tmp/isolate-2.7 isolate

FROM oven/bun:1.4.3-debian AS bun

FROM ${DEBIAN}
ENV NODE_ENV=production
RUN apt-get update \
  && apt-get install -y --no-install-recommends \
    libcap2 libseccomp2 \
    python3 gcc g++ libc6-dev openjdk-25-jdk-headless sqlite3 \
  && rm -rf /var/lib/apt/lists/*

COPY --from=isolate /tmp/isolate-2.7/isolate /usr/local/bin/isolate
COPY lab/isolate.cf /usr/local/etc/isolate
# isolate is setuid root so the worker itself can run unprivileged.
RUN chmod 4755 /usr/local/bin/isolate \
  && mkdir -p /var/local/lib/isolate \
  && useradd --system --no-create-home lab
COPY --from=bun /usr/local/bin/bun /usr/local/bin/bun

WORKDIR /app
COPY package.json bun.lock ./
COPY frontend/package.json frontend/
COPY backend/package.json backend/
COPY shared/package.json shared/
COPY lab/package.json lab/
RUN bun install --frozen-lockfile --production --filter @codefrnd/lab
COPY shared shared
COPY lab lab

ENTRYPOINT ["/app/lab/entrypoint.sh"]
CMD ["bun", "lab/src/worker.ts"]
