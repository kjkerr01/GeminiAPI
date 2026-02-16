const { chromium } = require('playwright-extra');
const stealth = require('puppeteer-extra-plugin-stealth')();

// Tell playwright to use the stealth plugin
chromium.use(stealth);

(async () => {
    // 1. Path to store your session data (so you stay logged in)
    const userDataDir = './gemini_session';

    // 2. Launch browser with stealth settings
    const browser = await chromium.launchPersistentContext(userDataDir, {
        headless: false, // Set to true once you have logged in manually
        args: [
            '--disable-blink-features=AutomationControlled',
            '--no-sandbox',
            '--disable-infobars'
        ]
    });

    const page = await browser.newPage();

    // 3. Go to the Gemini Web UI
    await page.goto('https://gemini.google.com/app', { waitUntil: 'networkidle' });

    // --- MANUAL STEP ---
    // If it's your first time, the script will stay open. 
    // Log in manually in the window that pops up.
    // -------------------

    console.log("Browser is ready. Keeping open for interaction...");

    // Example: Function to send a prompt and get a response
    async function askGemini(prompt) {
        // Find the input box (Google often changes these selectors, 
        // but 'div[contenteditable="true"]' is the current standard)
        const inputSelector = 'div[contenteditable="true"]';
        await page.waitForSelector(inputSelector);
        await page.fill(inputSelector, prompt);
        await page.keyboard.press('Enter');

        // Wait for Gemini to stop "thinking" (the stop button disappears)
        await page.waitForSelector('button[aria-label="Stop generating"]', { state: 'detached', timeout: 60000 });

        // Scrape the last response
        const responses = await page.locator('.model-response-text').allInnerTexts();
        return responses[responses.length - 1];
    }

    // You can now wrap this in an Express API or a simple loop
    // const answer = await askGemini("What is the CSS selector for a login button?");
    // console.log("Gemini says:", answer);

})();
