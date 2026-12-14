@echo off
setlocal
pushd "%~dp0" || exit /b 1
where node >nul 2>nul || goto :node
node -e "process.exit(+process.versions.node.split('.')[0] >= 24 ? 0 : 1)" || goto :node
if not exist "node_modules\web-push\package.json" (
  call npm ci --ignore-scripts --no-audit --no-fund || goto :failed
)
call npm run preview -- --open
if errorlevel 1 goto :failed
popd
exit /b 0
:node
echo Please install Node.js 24 LTS with npm and run this file again.
:failed
pause
popd
exit /b 1
