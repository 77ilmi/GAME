@echo off
chcp 65001 > nul
title 퐁신퐁신 팬케이크 베이커리
echo ========================================================
echo   퐁신퐁신 팬케이크 베이커리 (Fluffy Pancake Maker)
echo   반죽 굽기 & 초코펜 그리기 게임을 실행합니다...
echo ========================================================
echo.
echo [1] 웹 브라우저에서 게임을 즉시 실행합니다.
start "" "%~dp0pancake\index.html"
echo.
echo 게임이 브라우저 창에서 열렸습니다. 귀여운 팬케이크를 만들어보세요!
timeout /t 3 > nul
