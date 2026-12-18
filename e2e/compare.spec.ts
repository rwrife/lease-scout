import { test, expect, type Page } from '@playwright/test';

async function add(page: Page, name: string, rent: string, fees: string, mobile: boolean) {
  await (mobile ? page.getByRole('button', { name: 'Add', exact: true }) : page.getByRole('button', { name: 'Add listing' })).click();
  await page.getByLabel('Address').fill(name);
  await page.getByLabel('Monthly rent').fill(rent);
  if (fees) await page.getByLabel('One-time fees').fill(fees);
  await page.getByRole('button', { name: 'Save' }).click();
  if (mobile) await page.getByRole('button', { name: 'Back' }).click();
}

test('compare sorts by true cost, shows offer and gap banner', async ({ page }, info) => {
  const mobile = info.project.name === 'android';
  await page.goto('/');
  await add(page, 'Pricey Place', '2000', '', mobile);
  await add(page, 'Fee Heavy', '1800', '1200', mobile);
  await page.getByRole('button', { name: 'Compare', exact: true }).click();
  await page.getByRole('checkbox', { name: 'Pricey Place' }).check();
  await page.getByRole('checkbox', { name: 'Fee Heavy' }).check();
  const first = page.locator('tbody tr').first();
  await expect(first).toContainText('Fee Heavy');
  await expect(first).toContainText('$1900');

  await page.getByRole('combobox').selectOption({ label: 'Pricey Place' });
  await page.getByLabel('Offer rent').fill('2000');
  await page.getByLabel('Free months').fill('2');
  await page.getByRole('button', { name: 'Add offer' }).click();
  await expect(page.locator('tbody tr').first()).toContainText('24-month offer');

  await page.getByLabel('Current lease ends').fill('2027-01-31');
  await page.getByLabel('Target move-in').fill('2027-02-05');
  await expect(page.getByRole('status')).toContainText('Gap: 5 day(s)');
  await page.screenshot({ path: `e2e-screenshots/${info.project.name}-compare.png` });
});
