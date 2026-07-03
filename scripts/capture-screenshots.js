const puppeteer = require('puppeteer');
const path = require('path');
const fs = require('fs');

const BASE = 'http://localhost:3000';
const OUT = path.join(__dirname, '..', 'docs', 'screenshots');

async function login(page, email, password) {
  await page.goto(`${BASE}/login`, { waitUntil: 'networkidle2' });
  await page.click('input[type="email"]', { clickCount: 3 });
  await page.type('input[type="email"]', email);
  await page.click('input[type="password"]', { clickCount: 3 });
  await page.type('input[type="password"]', password);
  await page.click('button[type="submit"]');
  await page.waitForFunction(() => window.location.pathname.includes('/dashboard'), { timeout: 15000 });
  await page.waitForSelector('.card', { timeout: 10000 });
}

async function capture() {
  fs.mkdirSync(OUT, { recursive: true });

  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 800 });

  // Login page
  await page.goto(`${BASE}/login`, { waitUntil: 'networkidle2' });
  await new Promise((r) => setTimeout(r, 800));
  await page.screenshot({ path: path.join(OUT, 'login-page.png'), fullPage: false });

  // Admin dashboard
  await login(page, 'admin@iitr.ac.in', 'admin123');
  await new Promise((r) => setTimeout(r, 1500));
  await page.screenshot({ path: path.join(OUT, 'dashboard-overview.png'), fullPage: false });

  // Scroll to analytics charts
  await page.evaluate(() => window.scrollTo(0, 500));
  await new Promise((r) => setTimeout(r, 800));
  await page.screenshot({ path: path.join(OUT, 'dashboard-analytics.png'), fullPage: false });

  await page.evaluate(() => window.scrollTo(0, 1100));
  await new Promise((r) => setTimeout(r, 800));
  await page.screenshot({ path: path.join(OUT, 'dashboard-charts.png'), fullPage: false });

  // Assets page
  await page.goto(`${BASE}/assets`, { waitUntil: 'networkidle2' });
  await new Promise((r) => setTimeout(r, 1000));
  await page.screenshot({ path: path.join(OUT, 'assets-browse.png'), fullPage: false });

  // Admin requests
  await page.goto(`${BASE}/admin/requests`, { waitUntil: 'networkidle2' });
  await new Promise((r) => setTimeout(r, 1000));
  await page.screenshot({ path: path.join(OUT, 'admin-requests.png'), fullPage: false });

  await browser.close();
  console.log('Screenshots saved to', OUT);
}

capture().catch((err) => {
  console.error(err);
  process.exit(1);
});
