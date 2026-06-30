#!/usr/bin/env node
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const commander_1 = require("commander");
const exportLibrary_1 = require("./exportLibrary");

const program = new commander_1.Command();

program
    .name("perplexport")
    .description("Export Perplexity conversations as markdown files")
    .version("1.0.0")
    .option(
        "-o, --output <directory>",
        "Output directory for conversations",
        "conversation_history"  // дефолт изменён с "." на "conversation_history"
    )
    .option(
        "-d, --done-file <file>",
        "Done file location (tracks which URLs have been downloaded before)",
        "done.json"
    )
    .requiredOption("-e, --email <email>", "Perplexity email")
    .parse();

const options = program.opts();

async function main() {
    await (0, exportLibrary_1.default)({
        outputDir: options.output,
        doneFilePath: options.doneFile,
        email: options.email,
    });
}

main().catch((error) => {
    console.error("Fatal error:", error);
    process.exit(1);
});
