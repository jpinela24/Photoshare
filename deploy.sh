#!/usr/bin/env bash
#
# Deploy PhotoShare on the Docker host, and prove it actually landed.
#
# Run this ON the machine that runs the containers, from anywhere:
#
#     ./deploy.sh
#
# The reason this script exists is that the obvious one-liner —
#
#     git pull && docker compose up -d --build
#
# fails silently in a way that looks like success. If the build half never
# runs, the checkout is on the new commit while the container keeps serving the
# old binary, and every obvious check agrees that the deploy worked: git log is
# right, `const appVersion` in main.go is right, the source on disk is right.
# Only the running process is stale.
#
# So this script finishes by asking the *running server* what version it is and
# comparing that to the source it was built from. Anything less proves nothing.
#
# Exit codes: 0 deployed and verified · 1 preflight/build failure · 2 version
# mismatch (the dangerous case — build did not land).

set -euo pipefail

SERVICE="${SERVICE:-photoshare}"        # compose service name
APP_PORT="${APP_PORT:-8080}"            # port INSIDE the container
BRANCH="${BRANCH:-main}"
TIMEOUT="${TIMEOUT:-90}"                # seconds to wait for the server to answer

cd "$(dirname "$0")"

say()  { printf '\n\033[1m==> %s\033[0m\n' "$*"; }
fail() { printf '\n\033[31mFAILED: %s\033[0m\n' "$*" >&2; exit "${2:-1}"; }

# ── Preflight ───────────────────────────────────────────────────────────────
# Catch the two ways this has actually gone wrong: run on the wrong machine
# (no Docker), or run with local edits that the pull would clobber.

command -v docker >/dev/null 2>&1 || fail \
  "docker not found. Run this on the machine that runs the containers, not from your laptop."

docker compose version >/dev/null 2>&1 || fail \
  "'docker compose' not available (v2 plugin required)."

[ -f docker-compose.yml ] || fail "no docker-compose.yml beside this script."

if ! git diff --quiet || ! git diff --cached --quiet; then
  fail "the working tree has uncommitted changes. Commit or stash them first — a pull would overwrite them."
fi

# ── Pull ────────────────────────────────────────────────────────────────────

say "Pulling $BRANCH"
git fetch --quiet origin "$BRANCH"
before="$(git rev-parse HEAD)"
# Fast-forward only: a merge commit created by a deploy script is a mess nobody
# asked for, and a diverged checkout is something a human should look at.
git merge --ff-only "origin/$BRANCH" || fail \
  "cannot fast-forward to origin/$BRANCH — the checkout has diverged. Resolve it by hand."
after="$(git rev-parse HEAD)"

if [ "$before" = "$after" ]; then
  echo "already at $(git rev-parse --short HEAD) — rebuilding anyway, in case a previous deploy stopped half-way"
else
  echo "$(git rev-parse --short "$before") → $(git rev-parse --short "$after")"
fi

# The version the source says it is. This is what the running server has to
# agree with by the end.
expected="$(grep -oE 'const appVersion = "[0-9]+\.[0-9]+\.[0-9]+"' main.go | grep -oE '[0-9]+\.[0-9]+\.[0-9]+')"
[ -n "$expected" ] || fail "could not read appVersion from main.go"
echo "source says: v$expected"

# ── Build and restart ───────────────────────────────────────────────────────

say "Building and restarting"
docker compose up -d --build || fail "build failed — nothing was deployed, the old container is still running"

# ── Verify against the running server ───────────────────────────────────────
#
# /api/platform is unauthenticated and returns {"version":"x.y.z",...}. Asked
# from inside the container, it bypasses any reverse proxy or TLS in front.

say "Verifying the running server"
actual=""
for _ in $(seq 1 "$TIMEOUT"); do
  actual="$(docker compose exec -T "$SERVICE" \
    wget -qO- "http://localhost:$APP_PORT/api/platform" 2>/dev/null \
    | grep -oE '"version":"[0-9]+\.[0-9]+\.[0-9]+"' \
    | grep -oE '[0-9]+\.[0-9]+\.[0-9]+' || true)"
  [ -n "$actual" ] && break
  sleep 1
done

[ -n "$actual" ] || fail \
  "the server never answered on port $APP_PORT within ${TIMEOUT}s. Check: docker compose logs $SERVICE"

if [ "$actual" != "$expected" ]; then
  fail "the running server reports v$actual but the source is v$expected.
The build did not land — this is exactly the silent half-deploy this script exists to catch.
Try: docker compose build --no-cache $SERVICE && docker compose up -d $SERVICE" 2
fi

say "Deployed and verified: v$actual"
docker compose ps --format 'table {{.Service}}\t{{.Status}}' 2>/dev/null || docker compose ps
