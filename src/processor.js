import { readFile, writeFile } from 'fs/promises';
import { relative, basename, dirname } from 'path';
import { getFileStats } from './scanner.js';
import { formatDate, sanitizeForMarkdown } from './utils.js';

/**
 * Processes and combines markdown files into a single document
 * @param {Array<string>} filePaths - Array of markdown file paths
 * @param {string} sourceDir - Original source directory path
 * @param {string} outputPath - Path where the combined file will be saved
 * @returns {Promise<Object>} Processing results with stats
 */
export async function processMarkdownFiles(filePaths, sourceDir, outputPath) {
  console.log(`Processing ${filePaths.length} markdown files...`);
  
  const processedFiles = [];
  const skippedFiles = [];
  let totalContentLength = 0;
  
  // Create document header
  const documentHeader = createDocumentHeader(filePaths, sourceDir);
  let combinedContent = documentHeader;
  
  // Create table of contents
  const tocEntries = [];
  
  // Sort files by path for consistent ordering
  const sortedFiles = filePaths.sort();
  
  for (let i = 0; i < sortedFiles.length; i++) {
    const filePath = sortedFiles[i];
    const relativePath = relative(sourceDir, filePath);
    
    console.log(`Processing (${i + 1}/${sortedFiles.length}): ${relativePath}`);
    
    try {
      const fileContent = await processSingleFile(filePath, sourceDir);
      if (fileContent) {
        combinedContent += fileContent;
        totalContentLength += fileContent.length;
        processedFiles.push(filePath);
        
        // Add to table of contents
        const fileName = basename(filePath);
        const folderPath = dirname(relativePath);
        tocEntries.push({
          title: fileName,
          path: relativePath,
          folder: folderPath !== '.' ? folderPath : null
        });
      }
    } catch (error) {
      console.warn(`Skipping ${relativePath}: ${error.message}`);
      skippedFiles.push({ path: filePath, error: error.message });
    }
  }
  
  // Insert table of contents after header
  const tocContent = createTableOfContents(tocEntries);
  const headerEndIndex = combinedContent.indexOf('\n---\n') + 5;
  combinedContent = combinedContent.slice(0, headerEndIndex) + tocContent + combinedContent.slice(headerEndIndex);
  
  // Write the combined file
  await writeFile(outputPath, combinedContent, 'utf8');
  
  const results = {
    outputPath,
    processedFiles: processedFiles.length,
    skippedFiles: skippedFiles.length,
    totalFiles: filePaths.length,
    totalContentLength,
    skippedDetails: skippedFiles
  };
  
  console.log(`✅ Successfully created: ${outputPath}`);
  console.log(`📊 Processed: ${results.processedFiles}/${results.totalFiles} files`);
  if (results.skippedFiles > 0) {
    console.log(`⚠️  Skipped: ${results.skippedFiles} files`);
  }
  
  return results;
}

/**
 * Processes a single markdown file and returns formatted content
 * @param {string} filePath - Path to the markdown file
 * @param {string} sourceDir - Source directory for relative path calculation
 * @returns {Promise<string>} Formatted file content
 */
async function processSingleFile(filePath, sourceDir) {
  const content = await readFile(filePath, 'utf8');
  const stats = await getFileStats(filePath);
  const relativePath = relative(sourceDir, filePath);
  const fileName = basename(filePath);
  
  // Create section header
  const sectionHeader = createSectionHeader(fileName, relativePath, stats.modified);
  
  // Process the content - adjust heading levels to prevent conflicts
  const processedContent = adjustMarkdownHeadings(content);
  
  return `${sectionHeader}\n\n${processedContent}\n\n---\n\n`;
}

/**
 * Creates the document header with metadata
 * @param {Array<string>} filePaths - Array of file paths
 * @param {string} sourceDir - Source directory
 * @returns {string} Formatted document header
 */
function createDocumentHeader(filePaths, sourceDir) {
  const timestamp = formatDate(new Date());
  const folderName = basename(sourceDir);
  
  return `# Combined Markdown Document

**Generated on:** ${timestamp}  
**Source Directory:** \`${sourceDir}\`  
**Files Processed:** ${filePaths.length}  
**Total Folders Scanned:** ${countUniqueFolders(filePaths, sourceDir)}

---

`;
}

/**
 * Creates a table of contents from processed files
 * @param {Array<Object>} tocEntries - Array of TOC entry objects
 * @returns {string} Formatted table of contents
 */
function createTableOfContents(tocEntries) {
  if (tocEntries.length === 0) return '';
  
  let toc = '## Table of Contents\n\n';
  
  // Group by folder
  const groupedEntries = groupByFolder(tocEntries);
  
  for (const [folder, entries] of Object.entries(groupedEntries)) {
    if (folder && folder !== 'root') {
      toc += `- **${folder}/**\n`;
      for (const entry of entries) {
        const anchor = createMarkdownAnchor(entry.title);
        toc += `  - [${entry.title}](#${anchor})\n`;
      }
    } else {
      for (const entry of entries) {
        const anchor = createMarkdownAnchor(entry.title);
        toc += `- [${entry.title}](#${anchor})\n`;
      }
    }
  }
  
  return toc + '\n---\n\n';
}

/**
 * Creates a section header for each file
 * @param {string} fileName - Name of the file
 * @param {string} relativePath - Relative path from source directory
 * @param {Date} modifiedDate - File modification date
 * @returns {string} Formatted section header
 */
function createSectionHeader(fileName, relativePath, modifiedDate) {
  const anchor = createMarkdownAnchor(fileName);
  return `## ${fileName} {#${anchor}}

*Source:* \`${relativePath}\`  
*Modified:* ${formatDate(modifiedDate)}`;
}

/**
 * Adjusts markdown heading levels to prevent conflicts with document structure
 * @param {string} content - Original markdown content
 * @returns {string} Content with adjusted heading levels
 */
function adjustMarkdownHeadings(content) {
  // Convert all headings to be at least level 3 (###) to preserve document structure
  return content.replace(/^(#{1,6})\s/gm, (match, hashes) => {
    const level = hashes.length;
    const newLevel = Math.min(level + 2, 6); // Ensure we don't exceed 6 levels
    return '#'.repeat(newLevel) + ' ';
  });
}

/**
 * Creates a markdown-compatible anchor from a filename
 * @param {string} filename - The filename to convert
 * @returns {string} Markdown anchor string
 */
function createMarkdownAnchor(filename) {
  return filename
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

/**
 * Groups TOC entries by folder
 * @param {Array<Object>} entries - TOC entries
 * @returns {Object} Grouped entries by folder
 */
function groupByFolder(entries) {
  const grouped = {};
  
  for (const entry of entries) {
    const folder = entry.folder || 'root';
    if (!grouped[folder]) {
      grouped[folder] = [];
    }
    grouped[folder].push(entry);
  }
  
  return grouped;
}

/**
 * Counts unique folders in the file paths
 * @param {Array<string>} filePaths - Array of file paths
 * @param {string} sourceDir - Source directory
 * @returns {number} Number of unique folders
 */
function countUniqueFolders(filePaths, sourceDir) {
  const folders = new Set();
  
  for (const filePath of filePaths) {
    const relativePath = relative(sourceDir, filePath);
    const folderPath = dirname(relativePath);
    if (folderPath !== '.') {
      folders.add(folderPath);
    }
  }
  
  return folders.size + 1; // +1 for the root directory
}