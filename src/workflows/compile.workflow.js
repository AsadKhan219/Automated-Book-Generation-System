import fs from "fs/promises";
import path from "path";

/**
 * Combine all approved chapters into a single .txt file.
 */
export const writeBookToFile = async (book, chapters) => {
  const outputDir = path.join(process.cwd(), "output");
  await fs.mkdir(outputDir, { recursive: true });

  const safeTitle = book.title.replace(/[^a-z0-9]/gi, "_").toLowerCase();
  const fileName = `${book._id}_${safeTitle}.txt`;
  const filePath = path.join(outputDir, fileName);

  let fileContent = `${book.title}\n${"=".repeat(book.title.length)}\n\n`;
  fileContent += `Outline:\n${book.outline}\n\n`;
  fileContent += `${"=".repeat(40)}\n\n`;

  for (const chapter of chapters) {
    fileContent += `Chapter ${chapter.order}: ${chapter.title}\n`;
    fileContent += `${"-".repeat(40)}\n`;
    fileContent += `${chapter.content}\n\n`;
  }

  await fs.writeFile(filePath, fileContent, "utf-8");

  return filePath;
};
