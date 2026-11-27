const puppeteer = require('puppeteer');

(async () => {
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  const page = await browser.newPage();

  page.on('console', msg => {
    console.log(`[BROWSER ${msg.type().toUpperCase()}]:`, msg.text());
  });

  page.on('pageerror', err => {
    console.error('[BROWSER PAGE ERROR]:', err);
  });

  console.log('Navigating to http://localhost:3000...');
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle2', timeout: 15000 });

  console.log('Looking for "Tải PDF" button...');
  // Find button with text containing "Tải PDF"
  const buttons = await page.$$('button');
  let downloadPdfBtn = null;
  for (const btn of buttons) {
    const text = await page.evaluate(el => el.innerText, btn);
    if (text && text.includes('Tải PDF')) {
      downloadPdfBtn = btn;
      break;
    }
  }

  if (!downloadPdfBtn) {
    console.error('Could not find "Tải PDF" button!');
    const texts = await page.evaluate(() => Array.from(document.querySelectorAll('button')).map(b => b.innerText));
    console.log('Available buttons:', texts);
    await browser.close();
    process.exit(1);
  }

  console.log('Clicking "Tải PDF" button...');
  await downloadPdfBtn.click();

  // Wait 10 seconds to observe any progress, logs or errors
  console.log('Waiting 10s for PDF export to complete or fail...');
  await new Promise(r => setTimeout(r, 10000));

  await browser.close();
  console.log('Finished test script.');
})();
