#!/usr/bin/env bash
set -e

# Деплой scenarios_front на прод (edu.med-game.ru) по FTP — вместо ручной заливки
# через FileZilla. Использует curl (есть из коробки на macOS, без брю-пакетов).
#
# Почему не просто "перетащить в FileZilla":
#   - FileZilla частично сравнивает файлы по размеру и может НЕ перезаписать
#     index.html, если новый и старый весят одинаково (внутри меняется только
#     хеш бандла в <script src>, а сама длина файла может совпасть) — снаружи
#     выглядит как "залил, а изменений нет". curl всегда перезаписывает файл
#     целиком, такого не бывает.
#   - Частые обрывы соединения ("too many connections") на некоторых хостингах
#     роняют передачу мультитредово/параллельно. Этот скрипт заливает
#     последовательно, с повтором при сбое.
#   - В конце — проверка по HTTP: реально ли отдаётся именно тот бандл, что
#     только что залили (сравнение хеша из index.html с локальным dist).
#
# Настройка:
#   cp deploy-ftp.local.env.example deploy-ftp.local.env
#   впишите туда FTP_HOST/FTP_USER/FTP_PASSWORD/FTP_REMOTE_DIR
#   ./deploy-ftp.sh            — собрать и залить
#   ./deploy-ftp.sh --no-build — залить уже собранный dist/ как есть
#   ./deploy-ftp.sh --check    — только проверить прод по HTTP, ничего не заливать

APP_ROOT="$(cd "$(dirname "$0")" && pwd)"
DIST_DIR="$APP_ROOT/dist"

FTP_HOST=""
FTP_PORT="21"
FTP_USER=""
FTP_PASSWORD=""
# Каталог на FTP-сервере, куда указывает домен edu.med-game.ru (часто это
# просто корень аккаунта — но может быть и подпапка, зависит от хостинга).
FTP_REMOTE_DIR="/"
# Публичный URL для проверки после заливки.
CHECK_URL="https://edu.med-game.ru/front/"

LOCAL_ENV="$APP_ROOT/deploy-ftp.local.env"
if [ -f "$LOCAL_ENV" ]; then
  set -a
  # shellcheck disable=SC1090
  source "$LOCAL_ENV"
  set +a
fi

if [ -z "$FTP_HOST" ] || [ -z "$FTP_USER" ]; then
  echo "Ошибка: не задан FTP_HOST/FTP_USER." >&2
  echo "  Заполните deploy-ftp.local.env (см. deploy-ftp.local.env.example)." >&2
  exit 1
fi

if [ -z "$FTP_PASSWORD" ]; then
  if [ -t 0 ]; then
    read -rs -p "Пароль FTP для $FTP_USER@$FTP_HOST: " FTP_PASSWORD
    echo ""
  else
    echo "Ошибка: не задан FTP_PASSWORD (и не в интерактивном режиме, чтобы спросить)." >&2
    exit 1
  fi
fi

FTP_BASE="ftp://${FTP_HOST}:${FTP_PORT}$(printf '%s' "$FTP_REMOTE_DIR" | sed 's:/*$::')"

check_remote() {
  echo "========================================="
  echo "Проверка прода: $CHECK_URL"
  echo "========================================="
  local html
  html="$(curl -s "$CHECK_URL")"
  local hash
  hash="$(printf '%s' "$html" | grep -o 'index-[a-zA-Z0-9]*\.js' | head -1)"
  if [ -z "$hash" ]; then
    echo "Не нашла в index.html ссылку на index-*.js — проверьте вручную."
    return 1
  fi
  echo "На сервере сейчас: $hash"
  local local_hash
  local_hash="$(ls "$DIST_DIR"/assets/ 2>/dev/null | grep -o '^index-[a-zA-Z0-9]*\.js' | head -1)"
  if [ -n "$local_hash" ]; then
    echo "В локальном dist/: $local_hash"
    if [ "$hash" = "$local_hash" ]; then
      echo "Совпадает — прод обновлён."
    else
      echo "НЕ совпадает — на проде не тот билд."
    fi
  fi
  local code
  code="$(curl -s -o /dev/null -w '%{http_code}' "${CHECK_URL%/}/assets/$hash")"
  echo "HTTP-код при запросе бандла: $code"
}

if [ "${1:-}" = "--check" ]; then
  check_remote
  exit 0
fi

if [ "${1:-}" != "--no-build" ]; then
  echo "[1/4] Сборка (npm run build)..."
  cd "$APP_ROOT"
  npm run build
fi

if [ ! -d "$DIST_DIR" ]; then
  echo "Ошибка: папка dist не найдена (используйте без --no-build или соберите вручную)." >&2
  exit 1
fi

echo "[2/4] Заливка файлов по FTP (curl, последовательно, с повтором при сбое)..."
cd "$DIST_DIR"

FAILED_FILES=()
TOTAL=0
OK=0

upload_one() {
  local rel="$1"
  local remote_path="$FTP_BASE/$rel"
  local attempt=1
  local max_attempts=3
  while [ "$attempt" -le "$max_attempts" ]; do
    if curl -s --ftp-create-dirs -T "$rel" \
         --user "${FTP_USER}:${FTP_PASSWORD}" \
         "$remote_path" ; then
      return 0
    fi
    echo "  Попытка $attempt/$max_attempts не удалась для $rel, повтор..."
    attempt=$((attempt + 1))
    sleep 1
  done
  return 1
}

# index.html грузим ПОСЛЕДНИМ — чтобы прод не начал отдавать ссылку на новый
# бандл раньше, чем сам бандл реально долетит (страховка от гонки в момент деплоя).
INDEX_FILES=()
while IFS= read -r -d '' f; do
  rel="${f#./}"
  TOTAL=$((TOTAL + 1))
  if [ "$rel" = "index.html" ]; then
    INDEX_FILES+=("$rel")
    continue
  fi
  if upload_one "$rel"; then
    OK=$((OK + 1))
    printf '  OK   %s\n' "$rel"
  else
    FAILED_FILES+=("$rel")
    printf '  FAIL %s\n' "$rel"
  fi
done < <(find . -type f -print0)

for rel in "${INDEX_FILES[@]}"; do
  if upload_one "$rel"; then
    OK=$((OK + 1))
    printf '  OK   %s (последним)\n' "$rel"
  else
    FAILED_FILES+=("$rel")
    printf '  FAIL %s\n' "$rel"
  fi
done

echo "[3/4] Итог заливки: $OK/$TOTAL файлов."
if [ "${#FAILED_FILES[@]}" -gt 0 ]; then
  echo "Не удалось залить (${#FAILED_FILES[@]}):"
  printf '  - %s\n' "${FAILED_FILES[@]}"
  echo "Повторите ./deploy-ftp.sh --no-build, чтобы дозалить недостающее."
fi

echo "[4/4] Проверка по HTTP..."
check_remote

if [ "${#FAILED_FILES[@]}" -gt 0 ]; then
  exit 1
fi

echo "========================================="
echo "Деплой по FTP завершён."
echo "========================================="
