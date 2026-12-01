# HOLLOW CROWN — запуск настоящего Unity Editor и сборка EXE
Уже проверены C#/.NET-ядро и оригинальная логика. Unity Editor требует активированной лицензии. У нас нет права создавать лицензию вместо владельца аккаунта.

## Вариант A — автоматическая сборка GitHub
1. Установите Unity Hub и войдите в свой аккаунт. В Preferences → Licenses добавьте Personal, если соответствуете условиям Unity.
2. По документации GameCI создайте GitHub Actions secrets в настройках приватного репозитория: UNITY_LICENSE (содержимое .ulf, если Personal), UNITY_EMAIL, UNITY_PASSWORD; для Pro — UNITY_SERIAL вместо UNITY_LICENSE. Не отправляйте пароль, ключ или файл лицензии в чат, issue или исходники.
3. Windows: типичный путь Personal-файла C:\\ProgramData\\Unity\\Unity_lic.ulf. Если файла нет, используйте официальные инструкции активации, не подделывайте его.
4. Откройте Actions → Unity native editor, player and visual QA. Выберите запуск на unity-migration или повторите все jobs после настройки secrets.
5. Конвейер проверяет наличие настройки, затем настоящую активацию и тесты Unity, сборку Linux и Windows, запуск Linux Player с графикой на трёх разрешениях. В artifacts появятся HollowCrown-StandaloneWindows64 и Unity-native-runtime-evidence только после соответствующих шагов.
   GitHub CI с Unity Personal может зависеть от особенностей лицензирования/занятого seat; см. документацию GameCI. Не отключайте gate для обхода лицензии.

## Вариант B — локально, без передачи аккаунтных данных в GitHub
На Windows с активированным Unity Hub, установленным Unity 6000.3.0f1 (Windows Build Support), Node 22, .NET SDK 8, Python 3 и Git скачайте ветку unity-migration. Запустите PowerShell-скрипт из корня: 
`powershell -NoProfile -File UnityCompatibility/Build-Local.ps1`
Если Unity установлен не в стандартное место, передайте -UnityExe. Скрипт подготовит ассеты и плагины, запустит редактор для сборки и реальный Windows Player для скриншотов. Логи и EXE находятся в UnityLocalBuild. Это альтернативный вариант; не утверждается, что он уже пройден.
Документация: https://game.ci/docs/github/activation/
