import type { Prisma } from "@prisma/client";

// Apaga o processo e tudo o que depende dele, na ordem exigida pelos vínculos do banco.
// As manutenções não são apagadas: guardam orçamentos e pagamentos, e só se ligam ao processo pelo número.
export async function apagarProcessoCompleto(tx: Prisma.TransactionClient, processoId: string) {
  const distratos = await tx.distrato.findMany({
    where: { processoId },
    select: { id: true },
  });
  const distratoIds = distratos.map((d) => d.id);
  const vistorias = await tx.vistoria.findMany({
    where: { OR: [{ processoId }, { distratoId: { in: distratoIds } }] },
    select: { id: true },
  });
  const vistoriaIds = vistorias.map((v) => v.id);

  await tx.vistoria.deleteMany({ where: { id: { in: vistoriaIds } } });

  if (distratoIds.length > 0) {
    const doDistrato = { where: { distratoId: { in: distratoIds } } };
    await tx.cobrancaParcela.deleteMany({
      where: { parcela: { acordo: { distratoId: { in: distratoIds } } } },
    });
    await tx.parcelaAcordo.deleteMany({ where: { acordo: { distratoId: { in: distratoIds } } } });
    await tx.acordoDistrato.deleteMany(doDistrato);
    await tx.avisoPrevioLocatario.deleteMany(doDistrato);
    await tx.comunicadoLocador.deleteMany(doDistrato);
    await tx.contatoAcompanhamento.deleteMany(doDistrato);
    await tx.agendamentoVistoriaSaida.deleteMany(doDistrato);
    await tx.comunicadoVistoriaSaida.deleteMany(doDistrato);
    await tx.entregaChaves.deleteMany(doDistrato);
    await tx.vistoriaSaida.deleteMany(doDistrato);
    await tx.laudoVistoria.deleteMany(doDistrato);
    await tx.comunicadoEncerramentoLocador.deleteMany(doDistrato);
    await tx.comunicadoEncerramentoLocatario.deleteMany(doDistrato);
    await tx.decisaoAdequacao.deleteMany(doDistrato);
    await tx.aluguelDistrato.deleteMany(doDistrato);
    await tx.lancamentoFinanceiro.deleteMany(doDistrato);
    await tx.tratativaJuridica.deleteMany(doDistrato);
    await tx.notificacaoJuridica.deleteMany(doDistrato);
    await tx.distratoAuditoria.deleteMany(doDistrato);
    await tx.manutencao.updateMany({ ...doDistrato, data: { distratoId: null } });
    await tx.distrato.deleteMany({ where: { id: { in: distratoIds } } });
  }

  await tx.parteProcesso.deleteMany({ where: { processoId } });
  await tx.processo.delete({ where: { id: processoId } });

  // Avisos que levariam a uma página que deixou de existir.
  const links = [
    `/cadastro/${processoId}`,
    ...distratoIds.flatMap((id) => [`/distrato/${id}`, `/juridico/${id}`]),
    ...vistoriaIds.map((id) => `/vistorias/${id}`),
  ];
  await tx.notificacao.deleteMany({ where: { link: { in: links } } });

  return { distratos: distratoIds.length, vistorias: vistoriaIds.length };
}
