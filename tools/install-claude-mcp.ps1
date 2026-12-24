# Registers the local `interval-corpus` MCP server into Claude Desktop (%APPDATA%\Claude\claude_desktop_config.json)
# and prints setup status for Claude Desktop and Claude Code.
# Usage: powershell -ExecutionPolicy Bypass -File tools/install-claude-mcp.ps1

$ErrorActionPreference = 'Stop'
$RepoRoot = (Resolve-Path (Join-Path (Split-Path -Parent $MyInvocation.MyCommand.Path) '..')).Path
$ServerPath = Join-Path $RepoRoot 'dev\corpus\mcp-server.mjs'
$NodeExe = (Get-Command node -ErrorAction Stop).Source

$ClaudeDir = Join-Path $env:APPDATA 'Claude'
$ConfigPath = Join-Path $ClaudeDir 'claude_desktop_config.json'

if (-not (Test-Path $ClaudeDir)) {
  New-Item -ItemType Directory -Path $ClaudeDir -Force | Out-Null
}

$ConfigJson = @'
import fs from 'node:fs';
const [configPath, nodeExe, serverPath] = process.argv.slice(2);
let cfg = {};
if (fs.existsSync(configPath)) {
  try { cfg = JSON.parse(fs.readFileSync(configPath, 'utf8')); } catch {}
}
if (!cfg.mcpServers || typeof cfg.mcpServers !== 'object') cfg.mcpServers = {};
cfg.mcpServers['interval-corpus'] = {
  command: nodeExe,
  args: [serverPath]
};
fs.writeFileSync(configPath, JSON.stringify(cfg, null, 2) + '\n', 'utf8');
console.log('Updated:', configPath);
'@

$ConfigJson | & $NodeExe --input-type=module - $ConfigPath $NodeExe $ServerPath
Write-Output "==> Registered 'interval-corpus' MCP server for Claude Desktop at: $ConfigPath"
Write-Output "==> Claude Code automatically discovers .mcp.json and CLAUDE.md when opened in: $RepoRoot"
