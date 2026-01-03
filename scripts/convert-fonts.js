import fs from 'fs';
import ttf2woff2 from 'ttf2woff2';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const srcFolder = path.join(__dirname, '../src/fonts');

if (!fs.existsSync(srcFolder)) {
    console.log('Папка src/fonts не найдена, пропускаем.');
    process.exit(0);
}

fs.readdirSync(srcFolder).forEach(file => {
  if (file.endsWith('.ttf')) {
    const inputPath = path.join(srcFolder, file);
    const input = fs.readFileSync(inputPath);
    const output = ttf2woff2(input);
    const outputPath = inputPath.replace('.ttf', '.woff2');
    
    fs.writeFileSync(outputPath, output);
    console.log('Конвертировано: ' + file + ' -> .woff2');
  }
});
