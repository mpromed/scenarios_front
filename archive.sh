#!/usr/bin/env bash
set -euo pipefail

# Путь к проекту (можно передать первым аргументом)
PROJECT_DIR="${1:-$HOME/Documents/Documents - MacBook Pro/Job/scenarios_front}"
DIST_DIR="$PROJECT_DIR/dist"

if [[ ! -d "$DIST_DIR" ]]; then
  echo "Ошибка: папка dist не найдена: $DIST_DIR"
  exit 1
fi

cd "$PROJECT_DIR"

# Имя архива: dist_YYYYMMDD_HHMMSS.zip
ARCHIVE_NAME="dist-403.zip"

# Отключаем AppleDouble/ресурсные форки при архивировании
export COPYFILE_DISABLE=1

# Создаём архив без мусора macOS
zip -r "$ARCHIVE_NAME" "dist" \
  -x "__MACOSX/*" \
  -x "*.DS_Store" \
  -x "*/.DS_Store" \
  -x "*/._*" \
  -x "._*" \
  -x ".Spotlight-V100/*" \
  -x ".Trashes/*"

echo "Готово: $PROJECT_DIR/$ARCHIVE_NAME"