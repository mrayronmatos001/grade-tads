// =====================================================================
// Grades de outros cursos que o servidor põe no banco sozinho.
// Cada arquivo de sql/ listado aqui só insere se ainda não estiver no banco
// (e trava para duas instâncias não inserirem juntas), então rodar de novo
// não muda nada. Roda uma vez por instância do servidor, antes da
// primeira leitura das grades.
// =====================================================================
const fs = require('fs');
const path = require('path');
const { executar } = require('./db');

// "feito": consulta que devolve uma linha quando a carga já está no banco
const CARGAS = [
  { nome: 'BTI-N-2019', arquivo: path.join(__dirname, 'sql', 'curso_bti_noturno.sql'),
    feito: "SELECT 1 FROM estrutura_curricular WHERE codigo = 'BTI-N-2019'" },
  // optativas do SIGAA que faltavam na primeira carga (2.53.0)
  { nome: 'BTI-N-2019 (optativas do SIGAA)', arquivo: path.join(__dirname, 'sql', 'curso_bti_noturno_optativas_sigaa.sql'),
    feito: "SELECT 1 FROM componente_da_estrutura_curricular WHERE estrutura_codigo = 'BTI-N-2019' AND componente_codigo = 'IMD1152'" },
];

let pronto = null;

async function garantir() {
  let ok = true;
  for (const { nome, arquivo, feito } of CARGAS) {
    try {
      const existe = await executar({ texto: feito });
      if (existe.length) continue;
      await executar({ texto: fs.readFileSync(arquivo, 'utf8') });
      console.log(`[cursos] ${nome} inserida no banco`);
    } catch (e) {
      // sem permissão ou sem banco: a página segue com o que já existe
      console.error(`[cursos] não foi possível inserir ${nome}:`, e.message);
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
