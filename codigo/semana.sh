#!/bin/bash
# Atualização dos dados: baixa as fontes, confere, grava, remonta o site e testa.
# Uso: bash codigo/semana.sh          Para com erro se algo não bater; nada é enviado ao GitHub.
set -e
cd "$(dirname "$0")"
F=$(mktemp -d); trap 'rm -rf "$F"' EXIT
git clone -q --depth 1 https://github.com/daftuyda/UmaTools "$F/ut"
git clone -q --depth 1 https://github.com/shiyuzi-ship-it/umamusumedb "$F/db"
python3 -c "import PIL" 2>/dev/null || pip install -q --break-system-packages pillow
echo "== comparação"; python3 -I atualizar.py --umatools "$F/ut" --umadb "$F/db" --fotos ../fotos
python3 -I atualizar.py --umatools "$F/ut" --umadb "$F/db" --fotos ../fotos --gravar >/dev/null
python3 avaliacao.py "$F/ut"
echo "== segunda conferência (não pode sobrar mudança)"; python3 -I atualizar.py --umatools "$F/ut" --umadb "$F/db" --fotos ../fotos
python3 montar.py; rm -f i18n/pt.js i18n/en.js
node testar.js
