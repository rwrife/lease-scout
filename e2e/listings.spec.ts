import { test, expect } from '@playwright/test';

test('add a listing, see it in the list and detail, advance status', async ({ page }, info) => {
  const shot = (n: string) => page.screenshot({ path: `e2e-screenshots/${info.project.name}-${n}.png` });
  await page.goto('/');
  await expect(page.getByText('No listings yet').first()).toBeVisible();

  await (info.project.name === 'desktop'
    ? page.getByRole('button', { name: 'Add listing' })
    : page.getByRole('button', { name: 'Add', exact: true })).click();
  await page.getByLabel('Address').fill('12 Elm Street');
  await page.getByLabel('Monthly rent').fill('1800');
  await page.getByLabel('Utilities per month').fill('100');
  await page.getByLabel('One-time fees').fill('600');
  await page.getByRole('button', { name: 'Save' }).click();

  await expect(page.getByRole('region', { name: 'Listing detail' })).toContainText('12 Elm Street');
  await expect(page.getByRole('region', { name: 'Listing detail' })).toContainText('$1950/mo');
  await shot('detail');

  await page.getByRole('button', { name: 'Mark contacted' }).click();
  await expect(page.getByRole('region', { name: 'Listing detail' })).toContainText('contacted');

  if (info.project.name === 'android') await page.getByRole('button', { name: 'Back' }).click();
  await expect(page.getByRole('list', { name: 'Listings' })).toContainText('12 Elm Street');
  await shot('list');
});

test('desktop context menu deletes a listing', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  await page.goto('/');
  await page.getByRole('button', { name: 'Add listing' }).click();
  await page.getByLabel('Address').fill('Delete Me');
  await page.getByLabel('Monthly rent').fill('1000');
  await page.getByRole('button', { name: 'Save' }).click();
  await page.getByRole('button', { name: /Delete Me/ }).click({ button: 'right' });
  await page.getByRole('menuitem', { name: 'Delete' }).click();
  await expect(page.getByRole('button', { name: /Delete Me/ })).toHaveCount(0);
});
