const { test, expect } = require('@playwright/test');

test('Prometheus Group Careers flow', async ({page}) => {
  
  // Step 1: Go to Google
  await page.goto('https://www.google.com');
  
  // Step 1.1: Handle any Google popups (sign in, not interested, stay signed out, cookies, etc.)
  await page.waitForTimeout(5000); // Wait 2 seconds
  await dismissGooglePopups(page);
  
  await page.reload();
  await page.waitForLoadState('domcontentloaded');
  
  // Step 2: Search "Prometheus Group"
  await page.keyboard.type('Prometheus Group');
  await page.keyboard.press('Enter');
  
  await page.waitForTimeout(5000);
  await page.pause();
  
  console.log("CAPTCHA cleared. Continuing...");
  
  // Wait until search results are rendered
  await page.waitForSelector('#search a h3', { timeout: 20000 });
  
  // Step 3: Verify search results contain "Prometheus Group"
  const prometheusResult = page.locator('#search a:has-text("Prometheus Group")');
  await expect(prometheusResult.first()).toBeVisible();
  
  // Step 4: Click on the "Careers" link
  const careersLink = page.locator('a:has-text("Careers")').first();
  await careersLink.waitFor({ state: 'visible' });
  await careersLink.click();
  
  // Wait for navigation
  await page.waitForLoadState('domcontentloaded');
  
  // Step 5: Verify 4 accordion dropdowns exist and can open/close
  const accordions = page.locator('.parent-link.has-dropdown');
  const count = await accordions.count();
  expect(count).toBeGreaterThanOrEqual(4);
  
  let i = 0;
  let interacted = 0;
  while(i < count && interacted < 4) {
    const acc = accordions.nth(i);
    if (await acc.isVisible()) {
      const textContent = await acc.textContent();
      console.log(textContent);
      await acc.click();
      await expect(acc).toContainText(/.+/);
      await page.waitForTimeout(3000);
      await acc.click();
      interacted++;
    }
    i++;
  }

  // Step 6: Validate "Senior SDET" job is present
  const jobVisible = await page.locator('text=Senior Software Developer in Test').isVisible();
  expect(jobVisible).toBeTruthy();
  
});

async function dismissGooglePopups(page) {
  try {
    // Step 1: Try pressing Escape to close overlays
    await page.keyboard.press('Escape').catch(() => {});
    
    // Step 2: Check if "Stay signed out" button exists specifically
    const staySignedOutBtn = page.locator('promo-button-text:has-text("Stay signed out")');
    if (await staySignedOutBtn.count() > 0) {
      console.log("Clicking promo button: Stay signed out");
      await staySignedOutBtn.first().click({ force: true });
      await page.waitForTimeout(500);
      return; 
    }
    
    // Step 3: Optionally check for other known safe popups
    const notInterestedBtn = page.locator('button:has-text("Not interested")');
    if (await notInterestedBtn.count() > 0) {
      console.log("Clicking Not interested button");
      await notInterestedBtn.first().click({ force: true });
      await page.waitForTimeout(500);
      return;
    }
    
  } catch(error) {
    console.warn("Popup dismissal skipped:", error.message);
  }
}