#!/bin/sh
# Production boot: migrations → optional job-applications backfill → Nest.
set -e

if [ "${SKIP_MIGRATIONS}" != "true" ]; then
  echo "Running migrations..."
  node ./node_modules/typeorm/cli.js migration:run -d dist/config/database.config.js
fi

if [ "${RUN_JOB_APPLICATIONS_BACKFILL}" = "1" ]; then
  echo "Backfilling job applications..."
  node dist/scripts/backfill-job-applications.js
fi

echo "Starting Nest..."
exec node dist/main
