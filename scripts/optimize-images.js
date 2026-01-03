import fs from 'fs';
import path from 'path';
import sharp from 'sharp';
import { optimize } from 'svgo';
import { fileURLToPath } from 'url';

// Настройка путей
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const srcFolder = path.join(__dirname, '../src/img');

// Настройки качества
const QUALITY = {
    jpeg: 80,
    png: 80,
    webp: 80,
    avif: 65 // AVIF эффективнее, можно ставить качество ниже
};

// Рекурсивный обход папок
function getFiles(dir) {
    let results = [];
    const list = fs.readdirSync(dir);
    list.forEach(file => {
        file = path.join(dir, file);
        const stat = fs.statSync(file);
        if (stat && stat.isDirectory()) {
            results = results.concat(getFiles(file));
        } else {
            results.push(file);
        }
    });
    return results;
}

async function processImages() {
    console.log('🖼  Начинаю обработку изображений...');
    
    if (!fs.existsSync(srcFolder)) {
        console.error('❌ Папка src/img не найдена!');
        return;
    }

    const files = getFiles(srcFolder);
    
    // Флаг --force заставит пересоздать все картинки заново
    const forceRebuild = process.argv.includes('--force');

    for (const file of files) {
        const ext = path.extname(file).toLowerCase();
        const dir = path.dirname(file);
        const name = path.basename(file, ext);

        // 1. Обработка растра (JPG/PNG) -> WebP, AVIF
        if (['.jpg', '.jpeg', '.png'].includes(ext)) {
            
            // Генерация WebP
            const webpPath = path.join(dir, `${name}.webp`);
            if (forceRebuild || !fs.existsSync(webpPath)) {
                await sharp(file)
                    .webp({ quality: QUALITY.webp })
                    .toFile(webpPath);
                console.log(`✨ WebP: ${name}.webp`);
            }

            // Генерация AVIF
            const avifPath = path.join(dir, `${name}.avif`);
            if (forceRebuild || !fs.existsSync(avifPath)) {
                await sharp(file)
                    .avif({ quality: QUALITY.avif })
                    .toFile(avifPath);
                console.log(`🚀 AVIF: ${name}.avif`);
            }
        }

        // 2. Обработка SVG (Минификация)
        // Внимание: перезаписывает исходный файл, как gulp-svgmin!
        if (ext === '.svg') {
            try {
                const data = fs.readFileSync(file, 'utf8');
                const result = optimize(data, {
                    path: file,
                    plugins: [
                        {
                            name: 'preset-default',
                            params: {
                                overrides: {
                                    removeViewBox: false, // Не ломаем масштабирование
                                    removeUnknownsAndDefaults: false
                                },
                            },
                        },
                    ],
                });
                
                // Перезаписываем только если есть результат и он отличается (экономия записи SSD)
                if (result.data && result.data !== data) {
                    fs.writeFileSync(file, result.data);
                    console.log(`🔧 SVG Optimized: ${name}.svg`);
                }
            } catch (err) {
                console.error(`❌ Ошибка SVG ${file}:`, err.message);
            }
        }
    }
    console.log('✅ Обработка завершена!');
}

processImages();