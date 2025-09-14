import { basename } from 'path';

/**
 * Formats a date into a readable string
 * @param {Date} date - The date to format
 * @returns {string} Formatted date string
 */
export function formatDate(date) {
  return date.toLocaleString('en-US', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  });
}

/**
 * Formats a timestamp for use in filenames (no spaces or special chars)
 * @param {Date} date - The date to format
 * @returns {string} Filename-safe timestamp
 */
export function formatTimestampForFilename(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');
  
  return `${year}${month}${day}-${hours}${minutes}${seconds}`;
}

/**
 * Generates an output filename based on the source folder and file count
 * @param {string} sourceDir - Source directory path
 * @param {number} fileCount - Number of files processed
 * @returns {string} Generated output filename
 */
export function generateOutputFilename(sourceDir, fileCount) {
  const folderName = sanitizeForFilename(basename(sourceDir));
  const timestamp = formatTimestampForFilename(new Date());
  
  return `combined-${folderName}-${timestamp}-${fileCount}files.md`;
}

/**
 * Sanitizes a string for use in filenames
 * @param {string} str - String to sanitize
 * @returns {string} Filename-safe string
 */
export function sanitizeForFilename(str) {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .substring(0, 50) // Limit length
    || 'untitled'; // Fallback if empty
}

/**
 * Sanitizes text for markdown content (escapes special characters)
 * @param {string} text - Text to sanitize
 * @returns {string} Markdown-safe text
 */
export function sanitizeForMarkdown(text) {
  return text
    .replace(/\\/g, '\\\\')
    .replace(/\*/g, '\\*')
    .replace(/\[/g, '\\[')
    .replace(/\]/g, '\\]')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)')
    .replace(/~/g, '\\~')
    .replace(/`/g, '\\`')
    .replace(/>/g, '\\>')
    .replace(/#/g, '\\#')
    .replace(/\+/g, '\\+')
    .replace(/-/g, '\\-')
    .replace(/\./g, '\\.')
    .replace(/!/g, '\\!')
    .replace(/\|/g, '\\|');
}

/**
 * Formats file size in human-readable format
 * @param {number} bytes - File size in bytes
 * @returns {string} Human-readable file size
 */
export function formatFileSize(bytes) {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

/**
 * Creates a progress indicator for console output
 * @param {number} current - Current progress
 * @param {number} total - Total items
 * @param {number} width - Width of progress bar (default: 20)
 * @returns {string} Progress bar string
 */
export function createProgressBar(current, total, width = 20) {
  const percentage = Math.floor((current / total) * 100);
  const filled = Math.floor((current / total) * width);
  const empty = width - filled;
  
  const bar = '█'.repeat(filled) + '░'.repeat(empty);
  return `[${bar}] ${percentage}% (${current}/${total})`;
}

/**
 * Validates that a path is safe to work with (not system directories)
 * @param {string} path - Path to validate
 * @returns {boolean} True if path is safe
 */
export function isPathSafe(path) {
  const unsafePaths = [
    '/System',
    '/bin',
    '/sbin',
    '/usr/bin',
    '/usr/sbin',
    '/Library/System',
    '/private'
  ];
  
  const normalizedPath = path.toLowerCase();
  return !unsafePaths.some(unsafePath => 
    normalizedPath.startsWith(unsafePath.toLowerCase())
  );
}

/**
 * Truncates text to a specified length with ellipsis
 * @param {string} text - Text to truncate
 * @param {number} maxLength - Maximum length
 * @returns {string} Truncated text
 */
export function truncateText(text, maxLength = 100) {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength - 3) + '...';
}

/**
 * Capitalizes the first letter of a string
 * @param {string} str - String to capitalize
 * @returns {string} Capitalized string
 */
export function capitalize(str) {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Pluralizes a word based on count
 * @param {number} count - The count
 * @param {string} singular - Singular form
 * @param {string} plural - Plural form (optional, defaults to singular + 's')
 * @returns {string} Correctly pluralized word
 */
export function pluralize(count, singular, plural = null) {
  if (count === 1) return singular;
  return plural || (singular + 's');
}

/**
 * Creates a human-readable summary of processing results
 * @param {Object} results - Processing results object
 * @returns {string} Human-readable summary
 */
export function createProcessingSummary(results) {
  const { processedFiles, skippedFiles, totalFiles, totalContentLength } = results;
  
  let summary = `\n📄 Processing Summary:\n`;
  summary += `   • Successfully processed: ${processedFiles} ${pluralize(processedFiles, 'file')}\n`;
  
  if (skippedFiles > 0) {
    summary += `   • Skipped: ${skippedFiles} ${pluralize(skippedFiles, 'file')}\n`;
  }
  
  summary += `   • Total content: ${formatFileSize(totalContentLength)}\n`;
  summary += `   • Success rate: ${Math.round((processedFiles / totalFiles) * 100)}%\n`;
  
  return summary;
}