/**
 * Подставляет body вопроса 10699 из payload-файла в полный JSON ответа API,
 * не изменяя остальные вопросы и поля.
 *
 * Использование (из корня репозитория Job):
 *   node scenarios_front/scripts/merge-test1023-question10699-body.cjs \
 *     путь/к/test-1023-api-response.json \
 *     [путь/к/payload-update-question-10699-body.json] \
 *     [путь/к/выходу.json]
 *
 * По умолчанию payload: scenarios_front/payload-update-question-10699-body.json
 * По умолчанию выход: рядом с входом, имя *-with-10699-body.json
 */
const fs = require('fs');
const path = require('path');

const apiPath = process.argv[2];
if (!apiPath) {
  console.error('Укажите путь к JSON с полным ответом API (с data.questions).');
  process.exit(1);
}

const repoRoot = path.resolve(__dirname, '..', '..');
const defaultPayload = path.join(repoRoot, 'scenarios_front', 'payload-update-question-10699-body.json');
const payloadPath = process.argv[3] ? path.resolve(process.argv[3]) : defaultPayload;

const raw = JSON.parse(fs.readFileSync(path.resolve(apiPath), 'utf8'));
const payload = JSON.parse(fs.readFileSync(payloadPath, 'utf8'));

const root = raw.data !== undefined ? raw : { data: raw };
const questions = root.data && root.data.questions;
if (!Array.isArray(questions)) {
  console.error('В JSON не найден массив data.questions (или корневой questions).');
  process.exit(1);
}

const q = questions.find((x) => x.id === 10699);
if (!q) {
  console.error('Вопрос с id 10699 не найден в массиве questions.');
  process.exit(1);
}

q.body = payload.body;

const inAbs = path.resolve(apiPath);
const outPath =
  process.argv[4] ||
  inAbs.replace(/\.json$/i, '') + '-with-10699-body.json';

const output = raw.data !== undefined ? raw : root;
fs.writeFileSync(outPath, JSON.stringify(output, null, 2), 'utf8');
console.log('Готово:', outPath);
