const { test, expect } = require('@playwright/test');

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

test.describe('The Checkpoint', () => {
  test('intel gates persuasion; bribe is one-use and replay resets the scene', async ({ page }) => {
    const scene = page.locator('[data-scene="checkpoint"]');
    const intel = scene.locator('[data-condition="intel"]');
    const persuade = scene.locator('[data-choice="persuade"]');
    const bribe = scene.locator('[data-choice="bribe"]');
    const replay = scene.locator('[data-replay]');

    await expect(persuade).toBeDisabled();
    await intel.check();
    await expect(persuade).toBeEnabled();
    await persuade.click();
    await expect(scene.locator('[data-speaker]')).toHaveText('Mara · checks the relay');
    await expect(scene.locator('[data-response]')).toContainText('Trust +1');
    await expect(persuade).toHaveAttribute('aria-pressed', 'true');

    await bribe.click();
    await expect(scene.locator('[data-response]')).toContainText('offer fails');
    await expect(bribe).toBeDisabled();
    await expect(bribe).toHaveAttribute('aria-pressed', 'true');

    await replay.click();
    await expect(scene.locator('[data-line]')).toContainText('Sector 4 is sealed');
    await expect(scene.locator('[data-response]')).toContainText('Find the relay intel');
    await expect(intel).not.toBeChecked();
    await expect(persuade).toBeDisabled();
    await expect(bribe).toBeEnabled();
    await expect(replay).toBeHidden();
  });

  test('bluff produces an escalating danger outcome', async ({ page }) => {
    const scene = page.locator('[data-scene="checkpoint"]');
    await scene.locator('[data-choice="bluff"]').click();
    await expect(scene.locator('[data-speaker]')).toHaveText('Mara · hand near the alarm');
    await expect(scene.locator('[data-response]')).toContainText('Combat or a stealth alert');
    await expect(scene.locator('[data-response]')).toHaveAttribute('data-tone', 'danger');
  });
});

test('Static on the Line keeps the council and solo-investigation outcomes distinct', async ({ page }) => {
  const scene = page.locator('[data-scene="static-line"]');
  const response = scene.locator('[data-response]');
  const replay = scene.locator('[data-replay]');

  await scene.locator('[data-choice="council"]').click();
  await expect(response).toContainText('black-market lead closes');
  await expect(response).toHaveAttribute('data-tone', 'good');
  await replay.click();

  await scene.locator('[data-choice="alone"]').click();
  await expect(response).toContainText('hidden vendor route stays open');
  await expect(response).toHaveAttribute('data-tone', 'warning');
});

test('Eira switches to the selected contextual bark', async ({ page }) => {
  const player = page.locator('[data-bark-player]');
  const cases = [
    ['idle', 'Eira · Idle', 'at least tell me there’s a plan'],
    ['hurt', 'Eira · Low health', 'Give me five seconds'],
    ['loot', 'Eira · Finds something', 'something useful'],
    ['stealth', 'Eira · Stealth failed', 'Subtle. Really subtle.']
  ];

  for (const [key, speaker, line] of cases) {
    const button = player.locator(`[data-bark="${key}"]`);
    await button.click();
    await expect(player.locator('[data-bark-speaker]')).toHaveText(speaker);
    await expect(player.locator('[data-bark-line]')).toContainText(line);
    await expect(button).toHaveAttribute('aria-pressed', 'true');
  }
});

test('The Last Stop presents a distinct response and consequence for every choice', async ({ page }) => {
  const scene = page.locator('[data-scene="last-stop"]');
  const branches = [
    ['timetable', 'lets you onto the hidden platform'],
    ['ask', 'A later scene becomes available.'],
    ['control', 'This route is closed for now.']
  ];

  for (const [key, consequence] of branches) {
    await scene.locator(`[data-choice="${key}"]`).click();
    await expect(scene.locator('[data-response]')).toContainText(consequence);
    await scene.locator('[data-replay]').click();
  }
});

test('The Orchard Below presents a distinct consequence for each seed decision', async ({ page }) => {
  const scene = page.locator('[data-scene="orchard-below"]');
  const branches = [
    ['safe', 'The rare strain—and its history—are lost.'],
    ['rare', 'Some villagers resent the risk'],
    ['share', 'trust grows across both groups']
  ];

  for (const [key, consequence] of branches) {
    await scene.locator(`[data-choice="${key}"]`).click();
    await expect(scene.locator('[data-response]')).toContainText(consequence);
    await scene.locator('[data-replay]').click();
  }
});

test('Room 14 counts unique clues, reveals the conclusion, and clears progress', async ({ page }) => {
  const board = page.locator('[data-investigation]');
  const status = board.locator('[data-evidence-status]');
  const progress = board.locator('[data-evidence-progress]');
  const interpretation = board.locator('[data-evidence-line]');
  const clear = board.locator('[data-clear-clues]');

  await expect(status).toHaveText('Clues examined: 0 of 3');
  await expect(progress).toHaveJSProperty('value', 0);
  await expect(clear).toBeHidden();

  const blanket = board.locator('[data-clue="blanket"]');
  await blanket.click();
  await expect(status).toHaveText('Clues examined: 1 of 3');
  await expect(progress).toHaveJSProperty('value', 1);
  await expect(blanket).toHaveAttribute('aria-pressed', 'true');
  await blanket.click();
  await expect(status).toHaveText('Clues examined: 1 of 3');

  await board.locator('[data-clue="tokens"]').click();
  await expect(status).toHaveText('Clues examined: 2 of 3');
  await board.locator('[data-clue="slate"]').click();
  await expect(status).toHaveText('Clues examined: 3 of 3');
  await expect(progress).toHaveJSProperty('value', 3);
  await expect(interpretation).toContainText('suggest this room was a refuge');
  await expect(clear).toBeVisible();

  await clear.click();
  await expect(status).toHaveText('Clues examined: 0 of 3');
  await expect(progress).toHaveJSProperty('value', 0);
  await expect(interpretation).toHaveText('Select an object to look closer and build your interpretation.');
  await expect(clear).toBeHidden();
  await expect(board.locator('[data-clue]')).toHaveCount(3);
  for (const clue of await board.locator('[data-clue]').all()) {
    await expect(clue).toHaveAttribute('aria-pressed', 'false');
  }
});
