#!/usr/bin/env bash
set -e

APP_ROOT="$(cd "$(dirname "$0")" && pwd)"
REMOTE_HOST="webadmin@edu.med-game.ru"
REMOTE_DIR="/var/www/mysite/front"
REMOTE_BACKUP_ROOT="$REMOTE_DIR/.backup"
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

REQUESTED_BACKUP="${1:-backup_latest}"

echo "========================================="
echo "Восстановление scenarios_front из backup"
echo "========================================="

echo "Запрошен backup: $REQUESTED_BACKUP"

echo "[1/3] Восстановление файлов на сервере..."
expect << EOF
set timeout -1
spawn ssh -o StrictHostKeyChecking=no $REMOTE_HOST "set -e; mkdir -p '$REMOTE_DIR' '$REMOTE_BACKUP_ROOT'; BACKUP_PATH='$REMOTE_BACKUP_ROOT/$REQUESTED_BACKUP'; if [ ! -d '$REMOTE_BACKUP_ROOT/$REQUESTED_BACKUP' ]; then echo 'Ошибка: backup не найден'; exit 1; fi; echo 'Используется backup: $REMOTE_BACKUP_ROOT/$REQUESTED_BACKUP'; find '$REMOTE_DIR' -mindepth 1 -maxdepth 1 ! -name '.backup' -exec rm -rf {} +; find '$REMOTE_BACKUP_ROOT/$REQUESTED_BACKUP' -mindepth 1 -maxdepth 1 -exec mv -t '$REMOTE_DIR' {} + 2>/dev/null || true"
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

echo "[2/3] Права для nginx..."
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

echo "[3/3] Проверка восстановленного front..."
expect << EOF
set timeout 30
spawn ssh -o StrictHostKeyChecking=no $REMOTE_HOST "echo '--- index.html ---'; ls -la $REMOTE_DIR/index.html || echo 'НЕТ index.html'; echo '--- первые файлы в front ---'; ls -la $REMOTE_DIR/ | head -20"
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
echo "Восстановление завершено!"
echo "========================================="
