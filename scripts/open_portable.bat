@echo off
chcp 65001 >nul
setlocal
set "ROOT=%~dp0"
if exist "%ROOT%index.html" (
  set "SERVE_DIR=%ROOT%."
) else if exist "%ROOT%..\dist\index.html" (
  set "SERVE_DIR=%ROOT%..\dist"
) else (
  echo [错误] 未找到 index.html，请确认已运行构建或脚本位于 dist 目录下。
  pause
  exit /b 1
)

if not defined A4_HUB_PORT set "A4_HUB_PORT=4178"
echo.
echo ====================================================================
echo   A4 虚实融合文献知识库 · 本地离线启动器
echo   目录："%SERVE_DIR%"
echo   提示：使用期间请保持本窗口开启，关闭窗口即停止本地预览。
echo ====================================================================
echo.

python -c "from http.server import ThreadingHTTPServer" >nul 2>nul
if %errorlevel%==0 (
  python -c "import http.server as http, os, webbrowser; os.chdir(os.environ['SERVE_DIR']); server=http.ThreadingHTTPServer(('127.0.0.1',int(os.environ['A4_HUB_PORT'])),http.SimpleHTTPRequestHandler); url='http://127.0.0.1:{}/'.format(server.server_port); print(url,flush=True); webbrowser.open(url); server.serve_forever()"
  if errorlevel 1 pause
  goto :eof
)

echo 未检测到 Python，正在使用 Windows 内置 PowerShell 启动静态服务...
powershell -NoProfile -Command "$ErrorActionPreference='Stop'; $dir=(Resolve-Path -LiteralPath $env:SERVE_DIR).Path; $prefix=$dir.TrimEnd([char]92)+[char]92; $l=New-Object System.Net.HttpListener; $port=[int]$env:A4_HUB_PORT; $url=('http://127.0.0.1:{0}/' -f $port); $l.Prefixes.Add($url); $l.Start(); Write-Host $url; Start-Process $url; $mime=@{'.html'='text/html; charset=utf-8';'.js'='application/javascript; charset=utf-8';'.css'='text/css; charset=utf-8';'.json'='application/json; charset=utf-8';'.svg'='image/svg+xml';'.png'='image/png';'.jpg'='image/jpeg';'.webp'='image/webp';'.pdf'='application/pdf';'.ico'='image/x-icon'}; while($l.IsListening){ $c=$l.GetContext(); try { $rel=[Uri]::UnescapeDataString($c.Request.Url.AbsolutePath.TrimStart('/')); if(-not $rel){$rel='index.html'}; $fp=[IO.Path]::GetFullPath($prefix+$rel); if($fp.StartsWith($prefix,[StringComparison]::OrdinalIgnoreCase) -and (Test-Path -LiteralPath $fp -PathType Leaf)){ $ext=[IO.Path]::GetExtension($fp).ToLower(); $c.Response.ContentType=if($mime.ContainsKey($ext)){$mime[$ext]}else{'application/octet-stream'}; $b=[IO.File]::ReadAllBytes($fp); $c.Response.ContentLength64=$b.Length; $c.Response.OutputStream.Write($b,0,$b.Length) } else { $c.Response.StatusCode=404 }; } catch { Write-Warning $_.Exception.Message } finally { $c.Response.Close() } }"
if errorlevel 1 pause
