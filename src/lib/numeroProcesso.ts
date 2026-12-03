import type { Prisma } from "@prisma/client";
import { PREFIXO_NUMERO_PROCESSO } from "@/lib/masks";

export function erroNumeroProcesso(numero: string): string | null {
  if (!numero || numero === PREFIXO_NUMERO_PROCESSO) return "Informe o número do processo.";
  return null;
}

// As manutenções se ligam ao processo pelo número (e as adequações usam "número - Adequação N"):
// quando o número muda, elas precisam acompanhar.
export async function renomearNasManutencoes(
  tx: Prisma.TransactionClient,
  antigo: string,
  novo: string
) {
  const ligadas = await tx.manutencao.findMany({
    where: { OR: [{ numeroProcesso: antigo }, { numeroProcesso: { startsWith: `${antigo} - ` } }] },
    select: { id: true, numeroProcesso: true },
  });
  for (const m of ligadas) {
    await tx.manutencao.update({
      where: { id: m.id },
      data: { numeroProcesso: novo + m.numeroProcesso.slice(antigo.length) },
    });
  }
  return ligadas.length;
}
