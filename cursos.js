// =====================================================================
// Grades de outros cursos que o servidor põe no banco sozinho.
// Cada arquivo de sql/ listado aqui só insere se a estrutura ainda não
// existir (e trava para duas instâncias não inserirem juntas), então rodar
// de novo não muda nada. Roda uma vez por instância do servidor, antes da
// primeira leitura das grades.
// =====================================================================
const fs = require('fs');
const path = require('path');
const { executar } = require('./db');

const CARGAS = [
  { estrutura: 'BTI-N-2019', arquivo: path.join(__dirname, 'sql', 'curso_bti_noturno.sql') },
];

let pronto = null;

async function garantir() {
  let ok = true;
  for (const { estrutura, arquivo } of CARGAS) {
    try {
      const existe = await executar({ texto: 'SELECT 1 FROM estrutura_curricular WHERE codigo = $1', valores: [estrutura] });
      if (existe.length) continue;
      await executar({ texto: fs.readFileSync(arquivo, 'utf8') });
      console.log(`[cursos] grade ${estrutura} inserida no banco`);
    } catch (e) {
      // sem permissão ou sem banco: a página segue com o que já existe
      console.error(`[cursos] não foi possível inserir ${estrutura}:`, e.message);
      ok = false;
    }
  }
  return ok;
}

// a primeira chamada faz a carga; as outras esperam a mesma (se falhar, tenta de novo na próxima)
function garantirCursos() {
  if (!pronto) {
    pronto = garantir().catch(() => false).then((ok) => { if (!ok) pronto = null; });
  }
  return pronto;
}

module.exports = { garantirCursos };
