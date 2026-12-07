const MOMENTOS_OBRIGATORIOS = ['ENTRADA', 'SALMO', 'OFERTORIO', 'COMUNHAO', 'FINAL'];

function verificarUsoRecente(ultimaExecucaoISO, dataReferenciaISO = new Date().toISOString()) {
  if (!ultimaExecucaoISO) return { recente: false, dias: null };
  const diffMs = new Date(dataReferenciaISO) - new Date(ultimaExecucaoISO);
  const dias = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  return { recente: dias >= 0 && dias <= 14, dias };
}

function validarRepertorio(itens) {
  if (!Array.isArray(itens) || itens.length === 0) {
    return { valido: false, erro: 'Selecione os cânticos obrigatórios da celebração.' };
  }
  const momentosInformados = itens.map((i) => i.momento);
  const faltantes = MOMENTOS_OBRIGATORIOS.filter((m) => !momentosInformados.includes(m));
  if (faltantes.length > 0) {
    return { valido: false, erro: `Momentos obrigatórios pendentes: ${faltantes.join(', ')}` };
  }
  return { valido: true, erro: null };
}

function formatarRoteiroWhatsApp(escala, itens) {
  const linhas = [
    '*PARÓQUIA SANTO ANTÔNIO — ROTEIRO MUSICAL*',
    `📅 *Missa:* ${escala.dataTexto} (${escala.tempoLiturgico})`,
    `🎸 *Ministério:* ${escala.ministerio}`,
    ''
  ];
  itens.forEach((item, idx) => {
    linhas.push(`${idx + 1}. *${item.momento}:* ${item.titulo} _(Tom: ${item.tom})_`);
  });
  return linhas.join('\n');
}

module.exports = {
  MOMENTOS_OBRIGATORIOS,
  verificarUsoRecente,
  validarRepertorio,
  formatarRoteiroWhatsApp
};
