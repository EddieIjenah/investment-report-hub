import { readFileSync } from "fs";
import path from "path";
import { marked } from "marked";

// content/reports/<file> のMarkdownを読み、HTMLに変換する（ビルド時に静的生成）
export function renderReport(reportFile: string): string {
  const filePath = path.join(process.cwd(), "content", "reports", reportFile);
  const md = readFileSync(filePath, "utf-8");
  return marked.parse(md) as string;
}
