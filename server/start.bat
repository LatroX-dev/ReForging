@echo off
setlocal
cd /d "%~dp0" || exit /b 1
java SetupServer.java
if errorlevel 1 exit /b 1
java @user_jvm_args.txt @libraries/net/neoforged/neoforge/26.1.2.130/win_args.txt nogui %*
exit /b %errorlevel%
