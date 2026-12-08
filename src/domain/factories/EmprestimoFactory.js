const { Emprestimo, StatusEmprestimo } = require('../entities/Emprestimo');

/**
 * PADRÃO GoF: FACTORY METHOD (criador abstrato)
 *
 * Problema: criar um empréstimo de aluno e um de professor segue os mesmos
 * passos, mudando só a regra de prazo. Se o use case decidisse isso com if/else,
 * ele ficaria acoplado a todos os tipos de usuário.
 *
 * Solução: o método criar() é o mesmo para todos (template), e a parte que
 * varia fica no "factory method" criarPoliticaDePrazo(), que cada subclasse
 * sobrescreve. A fábrica concreta devolve a Strategy de prazo adequada.
 *
 * GRASP Creator: a fábrica é quem tem os dados necessários (livro, usuário,
 * data e política de prazo) para criar o Empréstimo.
 */
class EmprestimoFactory {
  /** Factory method: as subclasses decidem qual estratégia de prazo usar. */
  criarPoliticaDePrazo() {
    throw new Error('Fábrica concreta deve implementar criarPoliticaDePrazo().');
  }

  criar({ livro, usuario, dataEmprestimo }) {
    const politicaDePrazo = this.criarPoliticaDePrazo();
    return new Emprestimo({
      livroId: livro.id,
      usuarioId: usuario.id,
      dataEmprestimo,
      dataDevolucaoPrevista: politicaDePrazo.calcularDataDevolucao(dataEmprestimo),
      status: StatusEmprestimo.ATIVO,
    });
  }
}

module.exports = { EmprestimoFactory };
