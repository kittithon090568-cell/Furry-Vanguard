@echo off
cd /d "%~dp0"
if not exist server\FurryServer.exe %SystemRoot%\Microsoft.NET\Framework64\v4.0.30319\csc.exe /nologo /codepage:65001 /optimize+ /r:System.Web.Extensions.dll /out:server\FurryServer.exe server\FurryServer.cs
start "" http://localhost:8140/
server\FurryServer.exe 8140
pause
