import { buildReport } from './model.mjs';

async function decode(file, name) {
  try {
    return JSON.parse((await file.text()).replace(/^\uFEFF/, ''));
  } catch {
    throw new Error(`Не удалось прочитать ${name}. Проверьте, что это корректный JSON.`);
  }
}

self.addEventListener('message', async ({ data }) => {
  try {
    const input = await decode(data.file, 'выгрузку');
    const config = data.settings ? await decode(data.settings, 'файл настроек') : {};
    if (!config || Array.isArray(config) || typeof config !== 'object') {
      throw new Error('Настройки должны быть объектом JSON.');
    }
    const report = buildReport(input, { ...config, ...(data.overrides || {}) });
    self.postMessage({ report });
  } catch (error) {
    self.postMessage({ error: error.message || 'Импорт прерван.' });
  }
});
