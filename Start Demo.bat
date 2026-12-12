@echo off
title Green Tech Lab - keep this window open while presenting
cd /d "%~dp0"

rem Find Python (the "py" launcher, then "python")
set "PY="
where py >nul 2>nul && set "PY=py"
if not defined PY where python >nul 2>nul && set "PY=python"
if not defined PY goto nopython

echo.
echo   Green Tech Lab is starting...
echo   Your browser will open at http://localhost:8000
echo.
echo   Keep this window OPEN while you present.
echo   Close it when you are done.
echo.

rem Open the browser 2 seconds after the server starts
start "" cmd /c "timeout /t 2 /nobreak >nul & start http://localhost:8000/"

%PY% -m http.server 8000 --bind 127.0.0.1
if errorlevel 1 goto failed
goto :eof

:nopython
echo.
echo   Python was not found. Just double-click index.html instead.
pause
goto :eof

:failed
echo.
echo   Could not start the local server. Just double-click index.html instead.
pause
