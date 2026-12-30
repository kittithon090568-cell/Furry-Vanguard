@echo off
cd /d "%~dp0"
if not exist server\FurryServer.exe %SystemRoot%\Microsoft.NET\Framework64\v4.0.30319\csc.exe /nologo /codepage:65001 /optimize+ /r:System.Web.Extensions.dll /out:server\FurryServer.exe server\FurryServer.cs
echo Friends on the same Wi-Fi can open the address below that starts with 192.168 or 10.
start "" http://localhost:8140/
server\FurryServer.exe 8140 lan
pause
