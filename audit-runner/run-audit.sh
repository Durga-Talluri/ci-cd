#!/bin/bash

# Script to run Lighthouse audit
# Usage: ./run-audit.sh <url> [output-path]

URL=$1
OUTPUT_PATH=${2:-/tmp/lighthouse-report.json}

if [ -z "$URL" ]; then
  echo "Error: URL is required"
  echo "Usage: ./run-audit.sh <url> [output-path]"
  exit 1
fi

echo "Running Lighthouse audit for: $URL"

lighthouse "$URL" \
  --output=json \
  --output-path="$OUTPUT_PATH" \
  --chrome-flags="--headless --no-sandbox --disable-gpu" \
  --quiet

if [ $? -eq 0 ]; then
  echo "Audit completed successfully. Report saved to: $OUTPUT_PATH"
  cat "$OUTPUT_PATH"
else
  echo "Error: Lighthouse audit failed"
  exit 1
fi

