# Piston 3.1.1, pinned, with fixes for its interactive (WebSocket) mode that the IDE terminal uses:
# stop requests reach the program, a dropped connection kills it, the output cap applies, the exit
# event carries the sandbox verdict and usage, and Python/C stdout is line-buffered so output streams.
FROM ghcr.io/engineer-man/piston@sha256:2f66b7456189c4d713aa986d98eccd0b6ee16d26c7ec5f21b30e942756fd127a

COPY interactive.patch /tmp/interactive.patch
RUN patch -p1 -d /piston_api < /tmp/interactive.patch && rm /tmp/interactive.patch
