import {expect, test} from '@playwright/test';
import {warBrowserChunks, warSource, warTurns} from '../war-acceptance.ts';
import {warOptions} from '../war-example.ts';

test('adapted WAR matches all archived card pairs, retries and fresh runs', async ({page}) => {
  test.setTimeout(60000);
  await page.addInitScript(() => {
    Math.random = () => 0;
  });
  await page.goto('/');
  page.once('dialog', (dialog) => void dialog.accept());
  await page.locator('#example').selectOption('war');
  await expect(page.locator('#document-dialect')).toHaveText(`Dialect: ${warOptions.dialect}`);
  await expect(page.locator('#source')).toHaveValue(warSource);
  const status = page.locator('#status');
  const output = page.locator('#console-output');
  const input = page.locator('#input-value');

  for (let run = 0; run < 2; run++) {
    await page.locator('#run').click();
    let paper = '';
    for (const [index, {prompt, answer}] of warTurns.entries()) {
      paper += warBrowserChunks[index];
      await expect(status).toHaveText('Waiting for input');
      await expect(page.locator('#input-prompt')).toHaveText(prompt || 'Program input');
      await expect.poll(() => output.textContent()).toBe(paper);
      await input.fill(answer);
      await input.press('Enter');
      paper += answer + '\n';
    }
    await expect(status).toHaveText('Finished');
    await expect.poll(() => output.textContent()).toBe(paper + warBrowserChunks[warTurns.length]);
  }
});
