"use strict";
Object.defineProperty(exports, "__esModule", { value: true });

const fs_1 = require("fs");
const path_1 = require("path");
const child_process_1 = require("child_process");
const util_1 = require("util");
const puppeteer_extra_1 = require("puppeteer-extra");
const StealthPlugin = require("puppeteer-extra-plugin-stealth");

const ConversationSaver_1 = require("./ConversationSaver");
const listConversations_1 = require("./listConversations");
const login_1 = require("./login");
const renderConversation_1 = require("./renderConversation");
const utils_1 = require("./utils");

const execFileAsync = (0, util_1.promisify)(child_process_1.execFile);

async function exportLibrary(options) {
  puppeteer_extra_1.default.use(StealthPlugin());

  await fs_1.promises.mkdir(options.outputDir, { recursive: true });

  const doneFile = await (0, utils_1.loadDoneFile)(options.doneFilePath);

  const browser = await puppeteer_extra_1.default.launch({
    headless: false,
    executablePath: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  });

  try {
    const page = await browser.newPage();
    await (0, login_1.login)(page, options.email);
    const conversations = await (0, listConversations_1.getConversations)(page, doneFile);

    const conversationSaver = new ConversationSaver_1.ConversationSaver(page);
    await conversationSaver.initialize();

    for (const conversation of conversations) {
      const threadData = await conversationSaver.loadThreadFromURL(conversation.url);

      await fs_1.promises.writeFile(
        (0, path_1.join)(options.outputDir, `${threadData.id}.json`),
        JSON.stringify(threadData.conversation, null, 2)
      );

      const markdown = (0, renderConversation_1.default)(threadData.conversation);
      await fs_1.promises.writeFile(
        (0, path_1.join)(options.outputDir, `${threadData.id}.md`),
        markdown
      );

      doneFile.processedUrls.push(conversation.url);
      await (0, utils_1.saveDoneFile)(doneFile, options.doneFilePath);
      await (0, utils_1.sleep)(2000);
    }
  } finally {
    await browser.close();
  }

  const mergeScript = (0, path_1.join)(__dirname, "..", "merge.js");
  await execFileAsync("node", [mergeScript, options.outputDir]);
}

exports.default = exportLibrary;