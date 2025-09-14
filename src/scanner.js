import { readdir, stat } from 'fs/promises';
import { join, extname } from 'path';

/**
 * Recursively scans a directory for markdown files
 * @param {string} dirPath - The directory path to scan
 * @param {Array<string>} foundFiles - Accumulator for found files
 * @returns {Promise<Array<string>>} Array of markdown file paths
 */
export async function scanDirectory(dirPath, foundFiles = []) {
  try {
    const entries = await readdir(dirPath);
    
    for (const entry of entries) {
      const fullPath = join(dirPath, entry);
      
      try {
        const stats = await stat(fullPath);
        
        if (stats.isDirectory()) {
          // Skip common directories that shouldn't contain documentation
          const skipDirs = ['node_modules', '.git', '.DS_Store', 'dist', 'build', '.next', '.vscode'];
          if (!skipDirs.includes(entry)) {
            await scanDirectory(fullPath, foundFiles);
          }
        } else if (stats.isFile() && isMarkdownFile(entry)) {
          foundFiles.push(fullPath);
        }
      } catch (fileError) {
        console.warn(`Warning: Could not access ${fullPath} - ${fileError.message}`);
        continue;
      }
    }
    
    return foundFiles;
  } catch (error) {
    console.error(`Error scanning directory ${dirPath}:`, error.message);
    return foundFiles;
  }
}

/**
 * Checks if a file is a markdown file based on extension
 * @param {string} filename - The filename to check
 * @returns {boolean} True if the file is a markdown file
 */
function isMarkdownFile(filename) {
  const markdownExtensions = ['.md', '.markdown', '.mdown', '.mkd', '.mkdn'];
  const ext = extname(filename).toLowerCase();
  return markdownExtensions.includes(ext);
}

/**
 * Gets file statistics including size and modification date
 * @param {string} filePath - Path to the file
 * @returns {Promise<Object>} File statistics object
 */
export async function getFileStats(filePath) {
  try {
    const stats = await stat(filePath);
    return {
      size: stats.size,
      modified: stats.mtime,
      isReadable: true
    };
  } catch (error) {
    return {
      size: 0,
      modified: new Date(),
      isReadable: false,
      error: error.message
    };
  }
}

/**
 * Validates that a directory exists and is accessible
 * @param {string} dirPath - Directory path to validate
 * @returns {Promise<boolean>} True if directory is valid and accessible
 */
export async function validateDirectory(dirPath) {
  try {
    const stats = await stat(dirPath);
    return stats.isDirectory();
  } catch (error) {
    return false;
  }
}