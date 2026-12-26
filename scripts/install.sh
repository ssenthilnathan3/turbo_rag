#!/usr/bin/env bash
set -euo pipefail

REPOSITORY="https://github.com/ssenthilnathan3/turbo_rag.git"
BRANCH="master"

usage() {
  echo "Usage: $0 <bench-directory> <site> [--skip-restart]"
  echo "Example: $0 ~/frappe-bench erp.example.com"
}

if [[ $# -lt 2 ]]; then
  usage
  exit 1
fi

BENCH_DIR="$(cd "$1" && pwd)"
SITE="$2"
SKIP_RESTART="${3:-}"

cd "$BENCH_DIR"

if [[ ! -d apps/turbo_rag ]]; then
  bench get-app --branch "$BRANCH" turbo_rag "$REPOSITORY"
else
  echo "apps/turbo_rag already exists; using the installed checkout"
fi

bench --site "$SITE" install-app turbo_rag
bench --site "$SITE" migrate
bench build --app turbo_rag
bench --site "$SITE" enable-scheduler

if [[ "$SKIP_RESTART" != "--skip-restart" ]]; then
  bench restart
fi

cat <<EOF

Turbo RAG is installed on $SITE.

Next steps:
  1. Pull the Ollama models:
       ollama pull nomic-embed-text
       ollama pull llama3.1
  2. Open /app/turbovec-settings and configure allowed apps.
  3. Create TurboVec App Index records for the DocTypes to index.
  4. Open /app/turbo-rag to ask questions.
EOF
