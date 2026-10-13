#!/bin/bash
# Vercel Ignore Command: Skip preview builds for Dependabot and other bot branches
# Exit 0 = Skip Build
# Exit 1 = Proceed with Build

echo "VERCEL_GIT_COMMIT_REF: ${VERCEL_GIT_COMMIT_REF}"

if [[ "${VERCEL_GIT_COMMIT_REF}" =~ ^dependabot/ ]]; then
  echo "🛑 Dependabot PR branch detected (${VERCEL_GIT_COMMIT_REF}) - skipping Vercel preview build."
  exit 0
fi

echo "✅ Branch '${VERCEL_GIT_COMMIT_REF}' is allowed. Proceeding with Vercel build."
exit 1
