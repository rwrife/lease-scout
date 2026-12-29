// Captures README screenshots from the running web build. Usage: npm run dev, then node scripts/screenshots.mjs
import { chromium } from '@playwright/test';

// eslint-disable-next-line no-undef
const url = process.env.APP_URL ?? 'http://localhost:5173';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
await page.goto(url);
async function add(name, rent, fees) {
  await page.getByRole('button', { name: 'Add listing' }).click();
  await page.getByLabel('Address').fill(name);
  await page.getByLabel('Monthly rent').fill(rent);
  if (fees) await page.getByLabel('One-time fees').fill(fees);
  await page.getByRole('button', { name: 'Save' }).click();
}
await add('12 Oak Street', '2000', '');
await add('48 Elm Avenue', '1800', '1200');
await page.screenshot({ path: 'docs/screenshots/listings.png' });
await page.getByRole('button', { name: 'Compare', exact: true }).click();
await page.getByRole('checkbox', { name: '12 Oak Street' }).check();
await page.getByRole('checkbox', { name: '48 Elm Avenue' }).check();
await page.getByLabel('Current lease ends').fill('2027-01-31');
await page.getByLabel('Target move-in').fill('2027-02-05');
await page.screenshot({ path: 'docs/screenshots/compare.png' });
await page.getByRole('button', { name: 'Schedule', exact: true }).click();
await page.getByRole('button', { name: 'Add checklist to listing' }).click();
await page.screenshot({ path: 'docs/screenshots/schedule.png' });
await browser.close();
