# Markdown Scruncher

Recursively combines markdown files from a directory into a single organized document.

## Installation

```bash
git clone https://github.com/joe-watkins/markdown-scruncher.git
cd markdown-scruncher
```

## Usage

```bash
npm run scrunch /path/to/your/markdown/folder
```

## Features

- Recursive directory scanning
- Table of contents generation  
- Smart heading level adjustment
- File metadata inclusion
- Safety filters for system directories

## Output

Files are saved to `./data/` with format: `combined-{folder-name}-{timestamp}-{file-count}files.md`

## Requirements

- Node.js v18+