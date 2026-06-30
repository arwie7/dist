#!/usr/bin/env node
"use strict";
/**
 * merge.js — объединяет все JSON-файлы из conversation_history
 * в один all_conversations.json в корне проекта.
 *
 * Использование:
 *   node dist/merge.js [inputDir]
 *
 * inputDir по умолчанию: conversation_history
 */
Object.defineProperty(exports, "__esModule", { value: true });
const fs_1 = require("fs");
const path_1 = require("path");
const { basename } = path_1;

async function merge(inputDir) {
    const allConversations = [];
    const outputFile = (0, path_1.join)(process.cwd(), "all_conversations.json");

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

    console.log(`Merging ${jsonFiles.length} JSON files from ${inputDir}...`);

    for (const file of jsonFiles) {
        const filePath = (0, path_1.join)(inputDir, file);
        try {
            const content = await fs_1.promises.readFile(filePath, "utf-8");
            const parsed = JSON.parse(content);
            const id = basename(filePath, ".json");
            allConversations.push({ id, ...parsed });
        } catch (err) {
            console.warn(`Skipping ${file}: ${err}`);
        }
    }

    await fs_1.promises.writeFile(outputFile, JSON.stringify(allConversations, null, 2));
    console.log(`Saved ${allConversations.length} conversations to ${outputFile}`);
}

const inputDir = process.argv[2] || "conversation_history";
merge(inputDir).catch((err) => {
    console.error("Merge error:", err);
    process.exit(1);
});
