#!/bin/bash
# Install openclaw CLI globally
npm install -g openclaw

# Install the WeChat plugin manually
openclaw plugins install "@tencent-weixin/openclaw-weixin"

# Enable the plugin
openclaw config set plugins.entries.openclaw-weixin.enabled true

# Set mode as recommended in PRD
openclaw config set agents.mode per-channel-per-peer

echo "Please run 'openclaw channels login --channel openclaw-weixin' to scan QR code and login"
echo "Then run 'openclaw gateway restart' to apply changes"
