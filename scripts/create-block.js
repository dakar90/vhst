import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// Получаем путь к текущей директории (для ESM модулей)
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Получаем имя блока из аргументов командной строки
const blockName = process.argv[2];

// Настройки
const blocksDir = path.join(__dirname, '../src/blocks');
const extensions = ['html', 'scss']; // Какие файлы создавать

// Проверка ввода
if (!blockName) {
    console.error('❌ Ошибка: Не указано имя блока.');
    console.log('👉 Пример: npm run create header');
    process.exit(1);
}

// Защита от кривых имен (только буквы, цифры, дефис)
if (!/^[a-z0-9-]+$/.test(blockName)) {
    console.error('❌ Ошибка: Имя блока должно содержать только латинские буквы, цифры и дефис.');
    process.exit(1);
}

const blockPath = path.join(blocksDir, blockName);

// Создаем папку блока
if (fs.existsSync(blockPath)) {
    console.error(`❌ Ошибка: Блок "${blockName}" уже существует!`);
    process.exit(1);
}

fs.mkdirSync(blockPath, { recursive: true });

// Шаблоны содержимого файлов
const templates = {
    html: `<div class="${blockName}">\n    \n</div>`,
    scss: `.${blockName} {\n    // Стили для блока ${blockName}\n    display: block;\n}`
};

// Создаем файлы
extensions.forEach(ext => {
    const fileName = ext === 'scss' ? `_${blockName}.${ext}` : `${blockName}.${ext}`;
    const filePath = path.join(blockPath, fileName);
    
    fs.writeFileSync(filePath, templates[ext]);
    console.log(`✅ Создан файл: ${fileName}`);
});

console.log(`🚀 Блок "${blockName}" успешно создан!`);