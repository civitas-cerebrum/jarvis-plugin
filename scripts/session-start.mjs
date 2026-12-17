#!/usr/bin/env node
/**
 * Cross-platform SessionStart hook (replaces the old POSIX shell one-liners).
 *  1. Verify SoX is installed.
 *  2. Install npm dependencies into CLAUDE_PLUGIN_DATA when package.json changed.
 *  3. Build dist/ if missing.
 */
import { execFileSync, execSync } from 'node:child_process';
import { existsSync, readFileSync, copyFileSync, mkdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';

const isWindows = process.platform === 'win32';
const root = process.env.CLAUDE_PLUGIN_ROOT || process.cwd();
const data = process.env.CLAUDE_PLUGIN_DATA;

// 1. SoX
try {
  execFileSync('sox', ['--version'], { stdio: 'ignore', timeout: 5000 });
} catch {
  const hint = isWindows
    ? 'winget install ChrisBagwell.SoX (then reopen the terminal)'
    : 'brew install sox';
  console.log(`❌ SoX not found. Install with: ${hint}`);
  process.exit(1);
}

// 2. Dependencies
if (data) {
  mkdirSync(data, { recursive: true });
  const src = join(root, 'package.json');
  const dst = join(data, 'package.json');
  const same = existsSync(dst) && readFileSync(src, 'utf8') === readFileSync(dst, 'utf8');
  if (!same) {
    try {
      copyFileSync(src, dst);
      execSync('npm install', { cwd: data, stdio: 'inherit' });
    } catch (err) {
      rmSync(dst, { force: true });
      console.log(`❌ npm install failed: ${err.message}`);
      process.exit(1);
    }
  }
}

// 3. Build
if (!existsSync(join(root, 'dist', 'main.js'))) {
  try {
    execSync('npx tsc', { cwd: root, stdio: 'inherit' });
  } catch (err) {
    console.log(`❌ build failed: ${err.message}`);
    process.exit(1);
  }
}
