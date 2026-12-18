#!/bin/sh
set -eu
cd "$(dirname "$0")"
java SetupServer.java
exec java @user_jvm_args.txt @libraries/net/neoforged/neoforge/26.1.2.130/unix_args.txt nogui "$@"
