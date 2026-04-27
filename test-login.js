const { chromium } = require('playwright');
const fs = require('fs');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();

  console.log('Navigating to http://localhost:3000/sign-in...');
  await page.goto('http://localhost:3000/sign-in');
  
  // Wait for the Clerk sign-in form to load
  await page.waitForSelector('input[name="identifier"]', { timeout: 15000 });
  console.log('Clerk loaded. Typing email...');

  await page.fill('input[name="identifier"]', 'learnerabhinavdwivedi@gmail.com');
  await page.click('button.cl-formButtonPrimary');
  
  // Wait for password field
  console.log('Waiting for password field...');
  await page.waitForSelector('input[name="password"]', { timeout: 10000 });
  
  await page.fill('input[name="password"]', 'aBHIC06!');
  await page.click('button.cl-formButtonPrimary');

  // Track redirects and final URL
  console.log('Logging in and waiting for network idle...');
  
  // Take screenshots along the way
  await page.waitForTimeout(2000);
  await page.screenshot({ path: 'artifacts/step1-after-login.png' });
  console.log('Current URL after 2s:', page.url());

  await page.waitForTimeout(3000);
  await page.screenshot({ path: 'artifacts/step2-after-login.png' });
  console.log('Current URL after 5s:', page.url());

  // Check if we hit dashboard or where we landed
  const html = await page.content();
  fs.writeFileSync('artifacts/page-content.html', html);

  await browser.close();
  console.log('Done script.');
})();
