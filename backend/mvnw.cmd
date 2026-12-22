@echo off
setlocal EnableExtensions

set "SCRIPT_DIR=%~dp0"
if "%SCRIPT_DIR:~-1%"=="\" set "SCRIPT_DIR=%SCRIPT_DIR:~0,-1%"

set "MAVEN_VERSION=3.9.9"
set "MAVEN_ZIP_URL=https://repo.maven.apache.org/maven2/org/apache/maven/apache-maven/%MAVEN_VERSION%/apache-maven-%MAVEN_VERSION%-bin.zip"
set "MAVEN_BASE=%USERPROFILE%\.m2\wrapper\dists\apache-maven-%MAVEN_VERSION%"
set "MAVEN_HOME=%MAVEN_BASE%\apache-maven-%MAVEN_VERSION%"
set "MAVEN_CMD=%MAVEN_HOME%\bin\mvn.cmd"

if exist "%MAVEN_CMD%" goto run_maven

echo [mvnw] Maven %MAVEN_VERSION% not found locally. Downloading from Maven Central...
if not exist "%MAVEN_BASE%" mkdir "%MAVEN_BASE%"
set "ZIP_PATH=%MAVEN_BASE%\apache-maven-%MAVEN_VERSION%-bin.zip"

powershell -NoProfile -ExecutionPolicy Bypass -Command ^
  "$ProgressPreference = 'SilentlyContinue'; Invoke-WebRequest -Uri '%MAVEN_ZIP_URL%' -OutFile '%ZIP_PATH%'; Expand-Archive -Path '%ZIP_PATH%' -DestinationPath '%MAVEN_BASE%' -Force; Remove-Item '%ZIP_PATH%' -Force"

if errorlevel 1 (
  echo [mvnw] ERROR: Failed to download Maven %MAVEN_VERSION%. Check your internet connection.
  exit /b 1
)

:run_maven
call "%MAVEN_CMD%" %*
exit /b %ERRORLEVEL%
