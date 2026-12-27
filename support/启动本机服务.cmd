@echo off
setlocal
echo Catbell - http://127.0.0.1:4173/
echo Keep this window open. Press Ctrl+C to stop the local server.
node "%~dp0serve.cjs"
if errorlevel 1 pause

