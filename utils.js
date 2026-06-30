"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sleep = exports.saveDoneFile = exports.loadDoneFile = void 0;
const fs_1 = require("fs");

async function loadDoneFile(doneFilePath) {
    try {
        const content = await fs_1.promises.readFile(doneFilePath, "utf-8");
        return JSON.parse(content);
    } catch (error) {
        console.error(`Error loading done file ${doneFilePath}:`, error);
        return { processedUrls: [] };
    }
}
exports.loadDoneFile = loadDoneFile;

async function saveDoneFile(doneFile, doneFilePath) {
    await fs_1.promises.writeFile(doneFilePath, JSON.stringify(doneFile, null, 2));
}
exports.saveDoneFile = saveDoneFile;

async function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}
exports.sleep = sleep;
