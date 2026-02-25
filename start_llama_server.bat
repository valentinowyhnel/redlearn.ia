@echo off
echo Démarrage du serveur Llama.cpp avec MiniMax-M2.5...
echo.

REM Vérifier si le modèle existe
if not exist "models\MiniMax-M2.5-GGUF\UD-Q3_K_XL\MiniMax-M2.5-UD-Q3_K_XL-00001-of-00004.gguf" (
    echo ❌ Modèle non trouvé. Veuillez d'abord exécuter python setup_llamacpp.py
    pause
    exit /b 1
)

REM Vérifier si llama-server.exe existe
if not exist "llama-server.exe" (
    echo ❌ llama-server.exe non trouvé.
    echo Veuillez télécharger les binaires Llama.cpp depuis:
    echo https://github.com/ggml-org/llama.cpp/releases
    pause
    exit /b 1
)

echo 🚀 Démarrage du serveur sur http://localhost:8001
echo Appuyez sur Ctrl+C pour arrêter
echo.

llama-server.exe ^
    --model "models\MiniMax-M2.5-GGUF\UD-Q3_K_XL\MiniMax-M2.5-UD-Q3_K_XL-00001-of-00004.gguf" ^
    --alias "MiniMax-M2.5" ^
    --host 0.0.0.0 ^
    --port 8001 ^
    --ctx-size 16384 ^
    --temp 1.0 ^
    --top-p 0.95 ^
    --top-k 40 ^
    --n-gpu-layers 0 ^
    --threads 4

pause
