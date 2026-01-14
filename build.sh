#!/bin/bash
# Generate config.js from template using environment variable
sed "s|{{N8N_WEBHOOK_URL}}|${N8N_WEBHOOK_URL}|g" config.template.js > config.js
