// Takes the pictures shown on the home page's "VS Code": VS Code Insiders with this repository open and Copilot Chat
// answering a question about it, in Auto (<out>), then the same session in the Agents window (<out>-agents.png). playwright-core must resolve from where the script is run (or set REPO):
//   node scripts/pictures/vscode-shot.mjs [out.png]
// then, for the site:
//   magick out.png -resize 1000x -quality 84 public/pictures/vscode-chat.webp
//   magick out-agents.png -resize 1000x -quality 84 public/pictures/vscode-agents.webp
// It launches Insiders in a throwaway profile with its own HOME (the macOS keychain linked into it, so it can sign in)
// and a copy of the signed-in state from Insiders' own profile, then deletes that copy.
import { _electron } from 'playwright-core';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repo = process.env.REPO ?? path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const out = path.resolve(process.argv[2] ?? path.join(os.tmpdir(), 'vscode-shot.png'));
const PROMPT = process.env.PROMPT ?? 'What does the Sentence component in src/lab/av/inline.tsx render? Keep it short.';
const LINE = Number(process.env.LINE ?? 131);

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'vscode-run-'));
const home = path.join(tmp, 'home');
const data = path.join(tmp, 'user-data');
// The chat may read (or, as an agent, change) the files it's shown: it gets a copy of the repository.
const workspace = path.join(tmp, 'branca.si');

try {
  execFileSync('rsync', ['-a', '--exclude', 'node_modules', '--exclude', 'dist', '--exclude', '.git', '--exclude', '.env*', `${repo}/`, `${workspace}/`]);
  fs.mkdirSync(path.join(home, 'Library'), { recursive: true });
  fs.symlinkSync(path.join(os.homedir(), 'Library/Keychains'), path.join(home, 'Library/Keychains'));
  fs.mkdirSync(path.join(data, 'User/globalStorage'), { recursive: true });
  execFileSync('sqlite3', [
    path.join(os.homedir(), 'Library/Application Support/Code - Insiders/User/globalStorage/state.vscdb'),
    `.backup ${path.join(data, 'User/globalStorage/state.vscdb')}`,
  ]);
  fs.writeFileSync(
    path.join(data, 'User/settings.json'),
    JSON.stringify(
      {
        'workbench.colorTheme': 'Default Dark Modern',
        'workbench.startupEditor': 'none',
        'workbench.tips.enabled': false,
        'security.workspace.trust.enabled': false,
        'editor.minimap.enabled': false,
        'editor.fontSize': 13,
        'window.zoomLevel': 0,
        'telemetry.telemetryLevel': 'off',
        'update.mode': 'none',
        'extensions.ignoreRecommendations': true,
        'git.openRepositoryInParentFolders': 'never',
        // The copy has no node_modules: no type errors from missing packages.
        'typescript.validate.enable': false,
        'javascript.validate.enable': false,
        'problems.decorations.enabled': false,
      },
      null,
      2,
    ),
  );

  const app = await _electron.launch({
    executablePath: '/Applications/Visual Studio Code - Insiders.app/Contents/MacOS/Code - Insiders',
    args: [
      `--user-data-dir=${data}`,
      `--extensions-dir=${path.join(tmp, 'extensions')}`,
      '--skip-release-notes',
      '--skip-welcome',
      '--disable-workspace-trust',
      workspace,
      path.join(workspace, 'src/lab/av/inline.tsx'),
    ],
    env: { ...process.env, HOME: home },
    timeout: 60_000,
  });
  const page = await app.firstWindow();
  await page.waitForSelector('.monaco-workbench', { timeout: 60_000 });
  await app.evaluate(({ BrowserWindow }) => {
    const window = BrowserWindow.getAllWindows().find((candidate) => candidate.isVisible()) ?? BrowserWindow.getAllWindows()[0];
    window?.setSize(1600, 1000);
    window?.center();
  });
  await page.waitForTimeout(6000);

  // Close anything that opened by itself, then open the file at the home page's sentence, and the chat.
  await page.keyboard.press('Escape');
  await page.locator('.editor-instance .monaco-editor .view-lines').first().click({ force: true });
  await page.keyboard.press('Control+G');
  await page.waitForTimeout(500);
  await page.keyboard.type(String(LINE));
  await page.keyboard.press('Enter');
  await page.waitForTimeout(1000);
  await page.keyboard.press('Control+Meta+I');
  await page.waitForTimeout(4000);
  // Widen the chat: drag the edge between the editor and the chat to the left.
  const chat = await page.locator('.part.auxiliarybar').boundingBox();
  if (chat) {
    await page.mouse.move(chat.x - 1, chat.y + chat.height / 2);
    await page.mouse.down();
    await page.mouse.move(chat.x - 1 - 240, chat.y + chat.height / 2, { steps: 12 });
    await page.mouse.up();
    await page.waitForTimeout(800);
  }
  await page.screenshot({ path: out.replace(/\.png$/, '-before.png') });

  if (!process.env.NO_SEND) {
    await page.locator('.interactive-input-part .monaco-editor .view-lines').first().click({ force: true });
    await page.keyboard.type(PROMPT, { delay: 10 });
    await page.keyboard.press('Enter');
    // Wait for the answer to finish (the stop button goes away), at most a minute and a half.
    await page.waitForTimeout(3000);
    for (let waited = 0; waited < 90_000; waited += 1500) {
      const busy = await page.locator('.interactive-session .chat-response-loading, .codicon-stop-circle, .codicon-debug-stop').count();
      if (!busy) break;
      await page.waitForTimeout(1500);
    }
    await page.waitForTimeout(2000);
  }
  await page.screenshot({ path: out });
  console.log('Wrote', out);

  // The Agents window: opened from the command palette, it lists the session that just ran.
  const opened = app.waitForEvent('window', { timeout: 60_000 });
  await page.keyboard.press('Meta+Shift+P');
  await page.waitForTimeout(600);
  await page.keyboard.type(process.env.AGENTS_COMMAND ?? 'Open Agents Window', { delay: 15 });
  await page.waitForTimeout(1200);
  await page.screenshot({ path: out.replace(/\.png$/, '-palette.png') });
  await page.keyboard.press('Enter');
  const agents = await opened;
  await agents.waitForLoadState('domcontentloaded');
  await app.evaluate(({ BrowserWindow }) => {
    const windows = BrowserWindow.getAllWindows().filter((candidate) => candidate.isVisible());
    const window = windows[windows.length - 1];
    window?.setSize(1600, 1000);
    window?.center();
    window?.focus();
  });
  await agents.waitForTimeout(8000);
  // Open the session that just ran, if it's listed.
  const session = agents.getByText(/Sentence component|Sentence/).first();
  if (await session.count()) {
    await session.click().catch(() => {});
    await agents.waitForTimeout(4000);
  }
  // An idea typed into the new session's box, not sent.
  await agents.locator('.monaco-editor .view-lines').last().click({ force: true }).catch(() => {});
  await agents.keyboard.type(process.env.IDEA ?? 'Add a page for my film list: 112 DVDs, one per scroll, sorted by director', { delay: 12 });
  await agents.waitForTimeout(800);
  const agentsOut = out.replace(/\.png$/, '-agents.png');
  await agents.screenshot({ path: agentsOut });
  console.log('Wrote', agentsOut);
  await app.close();
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}
