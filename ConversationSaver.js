"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ConversationSaver = void 0;

class ConversationSaver {
    constructor(page) {
        this.page = page;
        this.resolve = (_) => { };
    }

    async initialize() {
        this.page.on("response", async (response) => {
            const url = response.url();
            if (
                response.request().method() === "GET" &&
                url.includes("/rest/thread/") &&
                url.includes("limit=100")
            ) {
                const threadId = url.split("/rest/thread/")[1].split("?")[0];
                if (threadId === "list_recent") {
                    return;
                }
                try {
                    const data = await response.json();
                    if (this.resolve) {
                        this.resolve({
                            id: threadId,
                            conversation: data,
                        });
                    }
                } catch (error) {
                    console.error("Error parsing JSON:", error);
                }
            }
        });
    }

    async loadThreadFromURL(url) {
        const pagePromise = new Promise((resolve) => {
            this.resolve = resolve;
        });
        await this.page.goto(url);
        const threadData = await pagePromise;
        this.resolve = (_) => { };
        return threadData;
    }
}
exports.ConversationSaver = ConversationSaver;
