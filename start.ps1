$root = Split-Path -Parent $MyInvocation.MyCommand.Path
Start-Process -FilePath "php" -ArgumentList "-S","127.0.0.1:8080","-t","$root\backend\public","$root\backend\public\router.php" -WorkingDirectory $root
Set-Location "$root\frontend"
npm run dev
