const MS_POR_DIA = 24 * 60 * 60 * 1000;

/** Retorna uma nova data somando `dias` à data informada (não altera a original). */
function adicionarDias(data, dias) {
  const nova = new Date(data.getTime());
  nova.setDate(nova.getDate() + dias);
  return nova;
}

/** Quantidade de dias inteiros completos entre `inicio` e `fim` (0 se fim <= inicio). */
function diasEntre(inicio, fim) {
  const diferenca = fim.getTime() - inicio.getTime();
  return diferenca > 0 ? Math.floor(diferenca / MS_POR_DIA) : 0;
}

module.exports = { adicionarDias, diasEntre };
