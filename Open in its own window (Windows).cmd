@echo off
set "F=%~dp0Oak-Hill-Coding.html"
set "F=%F:\=/%"
start "" msedge --app="file:///%F%" || start "" "%~dp0Oak-Hill-Coding.html"
