"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.login = void 0;

async function login(page, email) {
    console.log("Navigating to Perplexity...");
    await page.goto("https://www.perplexity.ai/");

    // Принимаем cookies если баннер появился
    async function acceptCookies(page) {
    const selectors = [
        "button::-p-text('Accept All Cookies')",
        "button::-p-text('Allow all')",
        "button::-p-text('Only necessary')",
        "button::-p-text('Accept all')",
        "button::-p-text('I agree')",
    ];

    for (const selector of selectors) {
        try {
      await page.waitForSelector(selector, { timeout: 2000 });
      await page.click(selector);
      console.log(`Cookie banner clicked: ${selector}`);
      return true;
        } catch {}
    }

    console.log("No cookie banner found, continuing...");
    return false;
    }

    // Ждём поле email и вводим
    await page.waitForSelector('input[type="email"]', { timeout: 30000 });
    await page.type('input[type="email"]', email);

    // Нажимаем кнопку входа
    await page.click("button::-p-text('Continue with email')");
    await page.waitForNavigation({ timeout: 30000 });

    // Ждём поле для кода из письма
    await page.waitForSelector('input', {
        timeout: 30000,
    });
    console.log(
        "Check your email and enter code in the window.\nWaiting for you to enter the email code and login to succeed..."
    );

    // Ждём навигации после ввода кода
    await page.waitForNavigation({ timeout: 120000 });

    // Ждём главный инпут — подтверждение успешного входа
    await page.waitForSelector("#ask-input", { timeout: 120000 });
    console.log("Successfully logged in");
}
exports.login = login;
