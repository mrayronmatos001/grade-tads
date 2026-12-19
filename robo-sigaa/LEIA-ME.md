# Robô do SIGAA

Roda no computador de quem administra o site, uma vez por semana. Entra no SIGAA,
abre duas telas da área do aluno e salva numa pasta do Google Drive só as tabelas:

| Tela do SIGAA | Arquivo salvo | O que o site tira dele |
|---|---|---|
| Ensino › Consultar Turmas do Próx. Semestre | `solicitacoes-AAAA.P.html` | horário e vagas de cada turma |
| Ensino › Calendário Acadêmico | `calendario-AAAA.P.html` | matrícula, rematrícula, extraordinária e período letivo |

O cabeçalho da página (nome, login, e-mail) **não** é salvo. Toda segunda, às 7h,
o site lê a pasta e troca horários, vagas e datas sozinho (painel do admin ›
Conferência com o SIGAA).

## Instalar (uma vez)

1. Instale o **Google Drive para computador** e crie, no "Meu Drive", a pasta
   `robo-sigaa`.
2. Abra esta pasta (`robo-sigaa`) no terminal e rode:
   ```
   npm install
   node capturar.js
   ```
   Na primeira vez ele cria `%LOCALAPPDATA%\robo-sigaa\config.json` e para.
3. Abra esse arquivo (Win+R › `%LOCALAPPDATA%\robo-sigaa`) e preencha:
   ```json
   { "usuario": "seu.login", "senha": "sua senha do SIGAA", "pastaDrive": "G:\\Meu Drive\\robo-sigaa" }
   ```
   O arquivo fica só neste computador, fora do OneDrive e do repositório.
4. Rode `node capturar.js` de novo. Devem aparecer `solicitacoes-…html` e
   `calendario-…html` na pasta do Drive.
5. Clique com o botão direito em `agendar.ps1` › **Executar com o PowerShell**.
   Ele agenda o robô para todo domingo às 10h (ou assim que o computador ligar,
   se estiver desligado nessa hora).

O registro de cada execução fica em `%LOCALAPPDATA%\robo-sigaa\robo.log`.

## Cuidados

- Se a senha estiver errada, o robô para na primeira tentativa (não insiste, para
  não bloquear o login).
- Ao trocar a senha do SIGAA, troque também no `config.json`.
- Usa o Microsoft Edge já instalado no Windows (sem baixar navegador).
