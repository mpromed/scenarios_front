#!/usr/bin/env bash
set -e

# Секреты не хранятся в репозитории.
# Удобно: скопируйте deploy.local.env.example → deploy.local.env, впишите пароль, затем ./deploy.sh
# Только проверка на сервере (ничего не удаляет, не заливает, не меняет права):
#   ./deploy.sh check
# Лучше: SSH-ключ для webadmin@edudev.med-game.ru (без пароля в файлах).
#
# --- Соответствие внутренней документации по серверу ---
# На хосте структура: /var/www/mysite/
#   - файлы платформы — в корне mysite (проект platform; этот скрипт их НЕ трогает);
#   - сценарный фронт — каталог front/ (именно сюда заливается dist);
#   - constructor — каталог constructor/ (этот скрипт его НЕ трогает).
# Ручной аналог из каталога со сборкой:
#   scp -r * webadmin@edudev.med-game.ru:/var/www/mysite/front/
# Здесь делается то же: сборка → dist → очистка только mysite/front → scp -r * в front.

APP_ROOT="$(cd "$(dirname "$0")" && pwd)"
# REMOTE_HOST="webadmin@edudev.med-game.ru"
REMOTE_HOST="mpromed_platf@edudev.med-game.ru"


REMOTE_DIR="/var/www/mysite/front"
REMOTE_BACKUP_ROOT="$REMOTE_DIR/.backup"
# родительские каталоги должны иметь o+x (или nginx не «дойдёт» до front → 403)
REMOTE_PARENT="/var/www/mysite"
REMOTE_WWW="/var/www"

DEPLOY_LOCAL_ENV="$APP_ROOT/deploy.local.env"
if [ -f "$DEPLOY_LOCAL_ENV" ]; then
  set -a
  # shellcheck disable=SC1090
  source "$DEPLOY_LOCAL_ENV"
  set +a
fi

load_deploy_password() {
  if [ -n "${DEPLOY_SSH_PASSWORD:-}" ]; then
    PASSWORD="$DEPLOY_SSH_PASSWORD"
    return
  fi
  local secret_file="$APP_ROOT/.deploy/ssh_password"
  if [ -f "$secret_file" ]; then
    PASSWORD="$(tr -d '\r\n' <"$secret_file")"
    return
  fi
  if [ -t 0 ]; then
    read -rs -p "Пароль SSH для $REMOTE_HOST: " PASSWORD
    echo ""
    return
  fi
  echo "Ошибка: не задан пароль для SSH." >&2
  echo "  Заполните deploy.local.env (DEPLOY_SSH_PASSWORD=...) или export DEPLOY_SSH_PASSWORD=..." >&2
  exit 1
}

load_deploy_password
if [ -z "$PASSWORD" ]; then
  echo "Ошибка: пароль пустой." >&2
  exit 1
fi

if [ "${1:-}" = "check" ]; then
  echo "========================================="
  echo "Проверка сервера (только чтение: без rm, scp, chmod)"
  echo "Хост: $REMOTE_HOST"
  echo "Каталог: $REMOTE_DIR"
  echo "========================================="
  expect << EOF
set timeout 90
spawn ssh -o StrictHostKeyChecking=no $REMOTE_HOST "set +e; echo '=== Хост / время ==='; hostname; date; echo '=== Цепочка каталогов ==='; ls -ld $REMOTE_WWW $REMOTE_PARENT $REMOTE_DIR 2>&1; echo '=== index.html ==='; ls -la $REMOTE_DIR/index.html 2>&1 || echo INDEX_MISSING; echo '=== Содержимое front (до 35 строк) ==='; ls -la $REMOTE_DIR 2>&1 | head -35; echo '=== Объём диска ==='; df -h $REMOTE_WWW 2>&1 | head -5; echo '=== nginx error.log (последние 40 строк) ==='; tail -40 /var/log/nginx/error.log 2>&1 || echo NO_ACCESS_error_log; echo '=== nginx access.log (последние 25 строк) ==='; tail -25 /var/log/nginx/access.log 2>&1 || echo NO_ACCESS_access_log"
expect {
    "password:" {
        send "$PASSWORD\r"
        exp_continue
    }
    "yes/no" {
        send "yes\r"
        exp_continue
    }
    eof
}
EOF
  echo "========================================="
  echo "Проверка завершена."
  echo "========================================="
  exit 0
fi

echo "========================================="
echo "Деплой scenarios_front на сервер"
echo "========================================="

cd "$APP_ROOT"

echo "[1/6] Сборка проекта..."
npm run build

if [ ! -d "$APP_ROOT/dist" ]; then
  echo "Ошибка: папка dist не найдена после сборки!"
  exit 1
fi

echo "[2/6] Создание backup текущего front на сервере..."
expect << EOF
set timeout -1
spawn ssh -o StrictHostKeyChecking=no $REMOTE_HOST "set -e; mkdir -p '$REMOTE_DIR' '$REMOTE_BACKUP_ROOT/backup_latest'; find '$REMOTE_BACKUP_ROOT/backup_latest' -mindepth 1 -maxdepth 1 -exec rm -rf {} + 2>/dev/null || true; find '$REMOTE_DIR' -mindepth 1 -maxdepth 1 ! -name '.backup' -exec mv -t '$REMOTE_BACKUP_ROOT/backup_latest' {} + 2>/dev/null || true; echo 'backup_latest' > '$REMOTE_BACKUP_ROOT/.last_backup'; echo 'Backup created: $REMOTE_BACKUP_ROOT/backup_latest'"
expect {
    "password:" {
        send "$PASSWORD\r"
        exp_continue
    }
    "yes/no" {
        send "yes\r"
        exp_continue
    }
    eof
}
EOF

echo "[3/6] Загрузка файлов (как в доке: из dist — scp -r * → $REMOTE_DIR/)..."
expect << EOF
set timeout -1
spawn bash -c "cd '$APP_ROOT/dist' && scp -r -o StrictHostKeyChecking=no * $REMOTE_HOST:$REMOTE_DIR/"
expect {
    "password:" {
        send "$PASSWORD\r"
        exp_continue
    }
    "yes/no" {
        send "yes\r"
        exp_continue
    }
    eof
}
EOF

echo "[4/6] Права для nginx (front + по возможности родители; без o+x на путь — 403)..."
expect << EOF
set timeout -1
spawn ssh -o StrictHostKeyChecking=no $REMOTE_HOST "chmod -R a+rX $REMOTE_DIR; chmod a+rx $REMOTE_PARENT 2>/dev/null || true; chmod a+rx $REMOTE_WWW 2>/dev/null || true; true"
expect {
    "password:" {
        send "$PASSWORD\r"
        exp_continue
    }
    "yes/no" {
        send "yes\r"
        exp_continue
    }
    eof
}
EOF

echo "[5/6] Проверка (файлы и права на цепочку каталогов)..."
expect << EOF
set timeout 30
spawn ssh -o StrictHostKeyChecking=no $REMOTE_HOST "echo '--- index.html ---'; ls -la $REMOTE_DIR/index.html || echo 'НЕТ index.html'; echo '--- каталоги (должны быть drwxr-xr-x или хотя бы ...x для others) ---'; ls -ld $REMOTE_WWW $REMOTE_PARENT $REMOTE_DIR; echo '--- первые файлы в front ---'; ls -la $REMOTE_DIR/ | head -15"
expect {
    "password:" {
        send "$PASSWORD\r"
        exp_continue
    }
    "yes/no" {
        send "yes\r"
        exp_continue
    }
    eof
}
EOF

echo "[6/6] Последний backup на сервере:"
expect << EOF
set timeout 30
spawn ssh -o StrictHostKeyChecking=no $REMOTE_HOST "echo '--- last backup ---'; cat $REMOTE_BACKUP_ROOT/.last_backup 2>/dev/null || echo 'backup не найден'; echo '--- backups (последние 5) ---'; ls -1dt $REMOTE_BACKUP_ROOT/backup_* 2>/dev/null | head -5"
expect {
    "password:" {
        send "$PASSWORD\r"
        exp_continue
    }
    "yes/no" {
        send "yes\r"
        exp_continue
    }
    eof
}
EOF

echo "========================================="
echo "Деплой завершён успешно!"
echo "========================================="
echo ""
echo "Если в браузере всё ещё 403 Forbidden:"
echo "  1) Убедитесь, что в nginx root для этого домена указано именно: $REMOTE_DIR"
echo "  2) Один раз на сервере под sudo (если webadmin не может chmod родителей):"
echo "       sudo chmod 755 /var /var/www $REMOTE_PARENT"
echo "       sudo chown -R www-data:www-data $REMOTE_DIR"
echo "       sudo systemctl reload nginx"
echo "  3) Лог ошибки: sudo tail -20 /var/log/nginx/error.log"
echo ""
