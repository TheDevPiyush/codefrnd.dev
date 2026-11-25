#!/bin/sh
# Gives isolate its own cgroup (v2) subtree to put each box in, then starts the worker unprivileged.
# A cgroup that delegates controllers can't hold processes itself, so this process moves to a leaf.
set -eu

cd /sys/fs/cgroup
mkdir -p isolate/init
echo $$ > isolate/init/cgroup.procs
echo "+cpuset +cpu +io +memory +pids" > cgroup.subtree_control
echo "+cpuset +cpu +io +memory +pids" > isolate/cgroup.subtree_control
cd /app

exec setpriv --reuid=lab --regid=lab --init-groups "$@"
