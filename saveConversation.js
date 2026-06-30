"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ConversationSaver = void 0;

class ConversationSaver {
    constructor(page) {
        this.page = page;
    }

    async initialize() {}

    async loadThreadFromURL(url) {
        const responsePromise = this.page.waitForResponse(
            (response) =>
                response.request().method() === "GET" &&
                response.url().includes("/rest/thread/"),
            { timeout: 30000 }
        );

        await this.page.goto(url, { waitUntil: "domcontentloaded" });

        const response = await responsePromise;
        const conversation = await response.json();

        const id =
            url.match(/\/search\/([^/?]+)/)?.[1] ||
            url.match(/\/rest\/thread\/([^/?]+)/)?.[1] ||
            "unknown";

        return {
            id,
            conversation,
        };
    }
}

exports.ConversationSaver = ConversationSaver;