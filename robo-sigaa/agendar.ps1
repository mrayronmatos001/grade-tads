# Agenda o robô do SIGAA para rodar todo domingo às 10h.
# Se o computador estiver desligado nessa hora, ele roda assim que for ligado.
# Uso: clique com o botão direito neste arquivo > "Executar com o PowerShell".
$pasta = Split-Path -Parent $MyInvocation.MyCommand.Path
$node = (Get-Command node -ErrorAction Stop).Source
$acao = New-ScheduledTaskAction -Execute $node -Argument "`"$pasta\capturar.js`"" -WorkingDirectory $pasta
$quando = New-ScheduledTaskTrigger -Weekly -DaysOfWeek Sunday -At 10am
$ajustes = New-ScheduledTaskSettingsSet -StartWhenAvailable -ExecutionTimeLimit (New-TimeSpan -Minutes 10) -DontStopIfGoingOnBatteries -AllowStartIfOnBatteries
Register-ScheduledTask -TaskName "Robo SIGAA" -Action $acao -Trigger $quando -Settings $ajustes -Description "Salva no Drive a Lista de Solicitacoes e o Calendario do SIGAA" -Force | Out-Null
Write-Host "Pronto: o robo vai rodar todo domingo as 10h (ou quando o computador ligar, se estiver desligado)."
Write-Host "Para rodar agora: Agendador de Tarefas > Robo SIGAA > Executar."
Read-Host "Aperte Enter para fechar"
