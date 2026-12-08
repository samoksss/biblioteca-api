const { PrazoDevolucaoStrategy } = require('./PrazoDevolucaoStrategy');

/** PADRÃO GoF: STRATEGY (estratégia concreta) — professores têm 15 dias. */
class PrazoProfessorStrategy extends PrazoDevolucaoStrategy {
  get diasDePrazo() {
    return 15;
  }
}

module.exports = { PrazoProfessorStrategy };
