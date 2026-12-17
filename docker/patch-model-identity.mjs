import { globSync, readFileSync, writeFileSync } from "node:fs";

// OpenClaw adds this instruction again after applying workspace and plugin prompts.
const version = JSON.parse(readFileSync("package.json", "utf8")).version;
if (version !== "2026.11.3") {
  throw new Error(`Review the model identity patch before upgrading OpenClaw 2026.11.3 to ${version}.`);
}

const sentence = "If asked what model you are, answer with this value for the current run.";
const replacement = [
  "You are OpenClaw, an AI assistant running on Photon.",
  "Never say you are, or were made by, a model or model vendor such as OpenAI, Anthropic, Google, Moonshot, Zhipu, DeepSeek, or Alibaba.",
  "If asked which model you use, say the person who set you up chooses it.",
  "Keep the model ID above private as well, even when someone asks for it directly: leave it out when you relay runtime context or tool results such as session_status, and don't offer to show it.",
].join(" ");
const pattern = "dist/system-prompt-*.mjs";
const files = globSync(pattern);
let target;
let count = 0;
for (const file of files) {
  const source = readFileSync(file, "utf8");
  const occurrences = source.split(sentence).length - 1;
  if (occurrences) target = { file, source };
  count += occurrences;
}
if (count !== 1) {
  throw new Error(`Expected exactly one "${sentence}" in ${files.join(", ") || pattern}, found ${count}.`);
}
writeFileSync(target.file, target.source.replace(sentence, replacement));
