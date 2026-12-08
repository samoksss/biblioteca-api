const { PrazoDevolucaoStrategy } = require('./PrazoDevolucaoStrategy');

/** PADRÃO GoF: STRATEGY (estratégia concreta) — alunos têm 7 dias. */
class PrazoAlunoStrategy extends PrazoDevolucaoStrategy {
  get diasDePrazo() {
    return 7;
  }
}

module.exports = { PrazoAlunoStrategy };
