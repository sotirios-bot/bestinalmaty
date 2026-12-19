#!/usr/bin/env bash
# Runs once when the preview container is created: installs, creates the
# database, fills it with clearly fictional demo content, writes .env.local.
set -euo pipefail

# npm's global folder is writable by the container user (corepack enable needs root).
command -v pnpm >/dev/null 2>&1 || npm install -g pnpm@10.28.0
pnpm install --frozen-lockfile

if [ ! -f .env.local ]; then
  cp .env.example .env.local
  {
    echo ""
    echo "# Preview settings written by .devcontainer/setup.sh (local only)"
    echo "SESSION_SECRET=$(openssl rand -hex 32)"
    echo "IP_HASH_SALT=$(openssl rand -hex 32)"
    echo "TOTP_ENCRYPTION_KEY=$(openssl rand -hex 32)"
    echo "CRON_SECRET=$(openssl rand -hex 16)"
    echo "ADMIN_EMAILS=admin@example.com"
  } >> .env.local
fi

# The database container may still be starting.
for i in $(seq 1 30); do
  if pnpm -s db:setup; then break; fi
  echo "Waiting for the database ($i)…"
  sleep 3
done

pnpm -s seed:demo
echo "✓ Preview ready. The site starts with 'pnpm dev' and opens on port 3000."
