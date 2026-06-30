#!/usr/bin/env node
"use strict";
/**
 * rerender-all.js — перечитывает все JSON из conversation_history
 * и заново генерирует .md файлы из текущей версии renderConversation.
 *
 * Использование:
 *   node dist/rerender-all.js [inputDir]
 */
Object.defineProperty(exports, "__esModule", { value: true });
const fs_1 = require("fs");
const path_1 = require("path");
const renderConversation_1 = require("./renderConversation");

async function rerenderAll(inputDir) {
    let entries;
    try {
        entries = await fs_1.promises.readdir(inputDir);
    } catch {
        console.error(`Cannot read directory: ${inputDir}`);
        process.exit(1);
    }

    const jsonFiles = entries.filter(
        (f) => f.endsWith(".json") && f !== "all_conversations.json"
    );

    console.log(`Re-rendering ${jsonFiles.length} conversations from ${inputDir}...`);

    for (const file of jsonFiles) {
        const filePath = (0, path_1.join)(inputDir, file);
        const id = (0, path_1.basename)(file, ".json");
        try {
            const content = await fs_1.promises.readFile(filePath, "utf-8");
            const parsed = JSON.parse(content);
            const markdown = (0, renderConversation_1.default)(parsed);
            await fs_1.promises.writeFile(
                (0, path_1.join)(inputDir, `${id}.md`),
                markdown
            );
            console.log(`Re-rendered: ${id}.md`);
        } catch (err) {
            console.warn(`Skipping ${file}: ${err}`);
        }
    }

    console.log("Done re-rendering.");
}

const inputDir = process.argv[2] || "conversation_history";
rerenderAll(inputDir).catch((err) => {
    console.error("Rerender error:", err);
    process.exit(1);
});
