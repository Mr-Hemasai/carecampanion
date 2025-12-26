import fs from 'fs/promises';
import process from 'node:process';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const srcDir = path.join(__dirname, '../src');

// Map of path aliases to their relative paths from src
const pathAliases = {
  '@/components/': '../../components/',
  '@/hooks/': '../../hooks/',
  '@/contexts/': '../../contexts/',
  '@/lib/': '../../lib/',
  '@/pages/': '../../pages/',
  '@/services/': '../../services/'
};

// File extensions to process
const fileExtensions = ['.js', '.jsx', '.ts', '.tsx'];

async function processFile(filePath) {
  try {
    const content = await fs.readFile(filePath, 'utf8');
    let updatedContent = content;
    let hasChanges = false;

    // Replace all path aliases with relative paths
    for (const [alias, relativePath] of Object.entries(pathAliases)) {
      const regex = new RegExp(`from\s+['"]${alias}([^'"]+)['"]`, 'g');
      const newContent = updatedContent.replace(regex, (_match, p1) => {
        // Determine the correct file extension
        let extension = '';
        const importPath = p1.split('/').pop();
        if (!importPath.includes('.')) {
          // If no extension is specified, try to find the file
          const possibleExtensions = path.extname(filePath).includes('x') ? ['.jsx', '.js'] : ['.js', '.jsx'];
          extension = possibleExtensions[0]; // Default to the first one
        }
        
        hasChanges = true;
        return `from '${relativePath}${p1}${extension}'`;
      });
      
      if (newContent !== updatedContent) {
        updatedContent = newContent;
      }
    }

    if (hasChanges) {
      await fs.writeFile(filePath, updatedContent, 'utf8');
      console.log(`✅ Updated imports in ${path.relative(process.cwd(), filePath)}`);
    }
  } catch (error) {
    console.error(`❌ Error processing ${filePath}:`, error.message);
  }
}

async function processDirectory(directory) {
  try {
    const entries = await fs.readdir(directory, { withFileTypes: true });
    
    for (const entry of entries) {
      const fullPath = path.join(directory, entry.name);
      
      if (entry.isDirectory()) {
        // Skip node_modules and other non-source directories
        if (!['node_modules', '.next', '.git', 'dist', 'build'].includes(entry.name)) {
          await processDirectory(fullPath);
        }
      } else if (fileExtensions.includes(path.extname(entry.name).toLowerCase())) {
        await processFile(fullPath);
      }
    }
  } catch (error) {
    console.error(`Error processing directory ${directory}:`, error.message);
  }
}

// Run the script
console.log('🚀 Starting to update import paths...');
processDirectory(srcDir)
  .then(() => console.log('✨ All import paths have been updated!'))
  .catch(error => console.error('❌ An error occurred:', error));
