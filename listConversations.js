"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getConversations = exports.scrollToBottomOfConversations = void 0;
const utils_1 = require("./utils");

/**
 * Скроллит библиотеку чатов до конца.
 *
 * ВАЖНО: не останавливается при первом совпадении с doneFile.processedUrls.
 * Старая логика обрывала скролл слишком рано, из-за чего getConversations
 * возвращал неполный список и второй элемент в очереди оказывался "битым" —
 * без свежего сетевого ответа /rest/thread/, на котором
 * ConversationSaver.loadThreadFromURL висел вечно.
 *
 * Вместо этого считаем количество найденных ссылок и ждём, пока оно
 * не перестанет расти N раундов подряд (стабилизация).
 */
async function scrollToBottomOfConversations(page, doneFile, options = {}) {
    const stableRoundsRequired = options.stableRoundsRequired ?? 5;
    const scrollDelayMs = options.scrollDelayMs ?? 4000;
    const maxIterations = options.maxIterations ?? 500; // защита от бесконечного цикла

    let previousCount = -1;
    let stableRounds = 0;
    let iteration = 0;

    while (stableRounds < stableRoundsRequired && iteration < maxIterations) {
        iteration++;

        const state = await page.evaluate(() => {
            const links = Array.from(document.querySelectorAll('a[href*="/search/"]'));
            const container = document.querySelector("div.scrollable-container");
            return {
                count: links.length,
                scrollHeight: container ? container.scrollHeight : document.body.scrollHeight,
                scrollTop: container ? container.scrollTop : document.documentElement.scrollTop,
            };
        });

        console.log(
            `[scroll ${iteration}] count=${state.count}, prev=${previousCount}, stable=${stableRounds}, height=${state.scrollHeight}, top=${state.scrollTop}`
        );

        if (state.count === previousCount) {
            stableRounds++;
        } else {
            stableRounds = 0;
            previousCount = state.count;
        }

        await page.evaluate(() => {
            const container = document.querySelector("div.scrollable-container");
            if (container) {
                container.scrollTo(0, container.scrollHeight);
            } else {
                window.scrollTo(0, document.body.scrollHeight);
            }
        });

        await (0, utils_1.sleep)(scrollDelayMs);
    }

    if (iteration >= maxIterations) {
        console.warn(
            `[scroll warning] hit maxIterations=${maxIterations} without stabilizing — list may be incomplete`
        );
    }

    console.log(
        `[scroll done] final count=${previousCount}, stableRounds=${stableRounds}, iterations=${iteration}`
    );
}
exports.scrollToBottomOfConversations = scrollToBottomOfConversations;

async function getConversations(page, doneFile) {
    console.log("Navigating to library...");
    await page.goto("https://www.perplexity.ai/library", { waitUntil: "domcontentloaded" });

    await page.waitForSelector('a[href*="/search/"]', { timeout: 30000 });
    await scrollToBottomOfConversations(page, doneFile);

    const conversations = await page.evaluate(() => {
        const items = Array.from(document.querySelectorAll('a[href*="/search/"]'));
        const seen = new Set();

        return items
            .map((item) => ({
                title: item.textContent?.trim() || "Untitled",
                url: item.href,
            }))
            .filter((conv) => {
                if (seen.has(conv.url)) return false;
                seen.add(conv.url);
                return true;
            });
    });

    console.log(`[conversations] total=${conversations.length}`);

    // Список в DOM идёт от новых к старым; .reverse() даёт порядок
    // "от старых непосещённых к новым" для предсказуемого прогресса.
    const newConversations = conversations
        .filter((conv) => !doneFile.processedUrls.includes(conv.url))
        .reverse();

    console.log(
        `[conversations] new=${newConversations.length} (already processed=${
            conversations.length - newConversations.length
        })`
    );

    return newConversations;
}
exports.getConversations = getConversations;
