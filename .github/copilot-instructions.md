# Copilot Instructions for Markdown Scruncher

## Output
Be concise. Straight to the point. Use bullet points and short sentences.

## Project Overview

Markdown Scruncher is a Node.js CLI tool that recursively scans directories for markdown files and combines them into a single, well-organized document. The architecture follows a clean separation of concerns with four main modules in `src/`.

## Architecture & Data Flow

### Core Components
- **`src/index.js`** - CLI orchestrator, argument parsing, error handling
- **`src/scanner.js`** - Recursive file discovery with safety filters  
- **`src/processor.js`** - Content transformation and document assembly
- **`src/utils.js`** - Shared utilities for formatting, validation, file naming

### Processing Pipeline
1. **Validate** input directory (`scanner.validateDirectory`)
2. **Scan** recursively for `.md` files (`scanner.scanDirectory`) 
3. **Process** each file with heading adjustments (`processor.processMarkdownFiles`)
4. **Combine** with TOC generation and metadata (`processor.createTableOfContents`)
5. **Output** to `./data/` with timestamped filename (`utils.generateOutputFilename`)

## Key Patterns & Conventions

### ES Modules Structure
All files use ES modules (`"type": "module"` in package.json). Import/export syntax throughout:
```js
import { scanDirectory } from './scanner.js';
export async function processMarkdownFiles(filePaths, sourceDir, outputPath) { /* */ }
```

### Error Handling Strategy
- **Graceful degradation**: Continue processing if individual files fail
- **Detailed logging**: Console warnings for skipped files with reasons
- **Safety first**: Block system directories via `utils.isPathSafe()`
- **Comprehensive reporting**: Return `skippedDetails` array with error contexts

### Output Filename Convention
Auto-generated format: `combined-{folder-name}-{timestamp}-{file-count}files.md`
- Uses `utils.sanitizeForFilename()` for folder names
- Timestamp format: `YYYYMMDD-HHMMSS` via `utils.formatTimestampForFilename()`

### Heading Level Management
Critical pattern in `processor.adjustMarkdownHeadings()`:
```js
content.replace(/^(#{1,6})\s/gm, (match, hashes) => {
  const level = hashes.length;
  const newLevel = Math.min(level + 2, 6); // Shift all headings down 2 levels
  return '#'.repeat(newLevel) + ' ';
});
```
This prevents conflicts with document structure (H1 = doc title, H2 = file sections).

### Directory Filtering
Scanner automatically skips: `['node_modules', '.git', '.DS_Store', 'dist', 'build', '.next', '.vscode']`
Extend this list in `scanner.js` for new ignore patterns.

## Development Workflows

### Testing the Tool
```bash
# Test on current project
npm run scrunch .

# Test with nested structure
mkdir -p test-dir/{docs,guides,notes}
echo "# Test File" > test-dir/test.md
echo "# Guide" > test-dir/guides/guide.md
npm run scrunch test-dir
```

### Debug Mode
Set `DEBUG=true` for stack traces:
```bash
DEBUG=true npm run scrunch ./docs
```

### Adding New File Extensions
Modify `isMarkdownFile()` in `scanner.js`:
```js
const markdownExtensions = ['.md', '.markdown', '.mdown', '.mkd', '.mkdn'];
```

## Integration Points

### CLI Interface
- Entry point: `src/index.js` with shebang `#!/usr/bin/env node`
- Arguments: Single directory path, `--help`, `--version`
- Exit codes: 0 (success), 1 (error/usage)

### File System Operations
- All async using `fs/promises` (readFile, writeFile, readdir, stat, mkdir)
- Path operations via Node.js `path` module (join, relative, basename, dirname)
- Safety validation prevents processing system directories

### Output Generation
- Creates `./data/` directory if missing (`mkdir({ recursive: true })`)
- Table of contents organized by folder structure
- File metadata includes source path and modification timestamp
- Content preservation with heading level adjustments

## Project-Specific Guidelines

### When Adding Features
1. **Scanner extensions**: Modify `scanDirectory()` for new file types or filtering
2. **Output formats**: Extend `processor.js` with new document templates  
3. **CLI options**: Add argument parsing in `index.js` main function
4. **Utilities**: Add shared functions to `utils.js` (formatting, validation, etc.)

### Performance Considerations
- Files processed synchronously in sequence (not parallel) for consistent ordering
- Large file handling via streaming (though not currently implemented)
- Memory usage tracked via `totalContentLength` in processing results

### Error Handling Patterns
Always continue processing and collect errors:
```js
try {
  const fileContent = await processSingleFile(filePath, sourceDir);
  processedFiles.push(filePath);
} catch (error) {
  console.warn(`Skipping ${relativePath}: ${error.message}`);
  skippedFiles.push({ path: filePath, error: error.message });
}
```

### Documentation Standards
- JSDoc comments for all exported functions
- Console output with emoji indicators (🚀 📂 ✅ ⚠️ ❌)
- Detailed help text in `showHelp()` function