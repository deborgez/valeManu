"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { parseDataLocal } from "@/lib/datahora";
import { parseMoeda } from "@/lib/masks";
import { registrarAuditoria } from "@/lib/auditoria";
import { apagarProcessoCompleto } from "@/lib/exclusaoProcesso";
import { revalidatePath } from "next/cache";

const TIPOS_FIANCA = [
  "FIADOR",
  "SEGURO_FIANCA",
  "FIANCA_ONEROSA",
  "TITULO_CAPITALIZACAO",
  "CAUCAO_IMOBILIARIA",
  "CAUCAO_DINHEIRO",
  "SEM_GARANTIA",
];

function parseCamposProcesso(formData: FormData) {
  const tipoFiancaBruto = formData.get("tipoFianca") as string | null;
  const tipoFianca = TIPOS_FIANCA.includes(tipoFiancaBruto || "")
    ? (tipoFiancaBruto as
        | "FIADOR"
        | "SEGURO_FIANCA"
        | "FIANCA_ONEROSA"
        | "TITULO_CAPITALIZACAO"
        | "CAUCAO_IMOBILIARIA"
        | "CAUCAO_DINHEIRO"
        | "SEM_GARANTIA")
    : null;

  const prazoContratoInicioStr = (formData.get("prazoContratoInicio") as string) || null;
  const prazoContratoMesesStr = (formData.get("prazoContratoMeses") as string) || null;
  const prazoContratoInicio = prazoContratoInicioStr
    ? parseDataLocal(prazoContratoInicioStr)
    : null;
  const prazoContratoMeses = prazoContratoMesesStr ? parseInt(prazoContratoMesesStr, 10) : null;
  const prazoMultaMesesStr = (formData.get("prazoMultaMeses") as string) || null;
  const prazoMultaMeses = prazoMultaMesesStr ? parseInt(prazoMultaMesesStr, 10) : null;

  let prazoContratoFim: Date | null = null;
  if (prazoContratoInicio && prazoContratoMeses) {
    prazoContratoFim = new Date(prazoContratoInicio);
    prazoContratoFim.setMonth(prazoContratoFim.getMonth() + prazoContratoMeses);
    prazoContratoFim.setDate(prazoContratoFim.getDate() - 1);
  }

  return {
    unidade: (formData.get("unidade") as string) || null,
    captador: (formData.get("captador") as string) || null,
    prazoContratoInicio,
    prazoContratoMeses,
    prazoContratoFim,
    prazoMultaMeses,
    valorAluguel: parseMoeda(formData.get("valorAluguel")) || null,
    codigoImovel: (formData.get("codigoImovel") as string) || null,
    tipoFianca,
    fiancaNome: (formData.get("fiancaNome") as string) || null,
    fiancaTelefone: (formData.get("fiancaTelefone") as string) || null,
    fiancaRg: (formData.get("fiancaRg") as string) || null,
    fiancaCpf: (formData.get("fiancaCpf") as string) || null,
    cep: (formData.get("cep") as string) || null,
    rua: (formData.get("rua") as string) || null,
    numero: (formData.get("numero") as string) || null,
    complemento: (formData.get("complemento") as string) || null,
    bairro: (formData.get("bairro") as string) || null,
    cidade: (formData.get("cidade") as string) || null,
    estado: (formData.get("estado") as string) || null,
  };
}

function parsePartesProcesso(formData: FormData) {
  const partesTipo = formData.getAll("parteTipo") as string[];
  const partesNome = formData.getAll("parteNome") as string[];
  const partesTelefone = formData.getAll("parteTelefone") as string[];
  const partesCpf = formData.getAll("parteCpf") as string[];

  return partesTipo.map((tipo, i) => ({
    tipo: tipo as "LOCADOR" | "LOCATARIO" | "IMOBILIARIA",
    nome: partesNome[i],
    telefone: partesTelefone[i],
    cpf: partesCpf[i],
  }));
}

export async function criarProcesso(formData: FormData) {
  const session = await auth();
  if (!session) throw new Error("Não autenticado.");

  const processo = await prisma.processo.create({
    data: {
      numeroProcesso: String(formData.get("numeroProcesso")),
      ...parseCamposProcesso(formData),
      criadoPorId: session.user.id,
      partes: { create: parsePartesProcesso(formData) },
    },
  });

  await registrarAuditoria({
    entidade: "PROCESSO",
    entidadeId: processo.id,
    referencia: processo.numeroProcesso,
    acao: "Criou",
    detalhe: "Processo cadastrado",
  });

  redirect(`/cadastro/${processo.id}`);
}

export async function editarProcesso(processoId: string, formData: FormData) {
  const session = await auth();
  if (!session) throw new Error("Não autenticado.");

  await prisma.$transaction([
    prisma.parteProcesso.deleteMany({ where: { processoId } }),
    prisma.processo.update({
      where: { id: processoId },
      data: {
        ...parseCamposProcesso(formData),
        partes: { create: parsePartesProcesso(formData) },
      },
    }),
  ]);

  const atual = await prisma.processo.findUnique({
    where: { id: processoId },
    select: { numeroProcesso: true },
  });
  await registrarAuditoria({
    entidade: "PROCESSO",
    entidadeId: processoId,
    referencia: atual?.numeroProcesso,
    acao: "Editou",
    detalhe: "Dados do processo alterados",
  });

  redirect(`/cadastro/${processoId}`);
}

export async function excluirProcesso(processoId: string, formData: FormData) {
  const session = await auth();
  if (session?.user.role !== "ADMIN") {
    throw new Error("Apenas administradores podem excluir processos.");
  }

  const processo = await prisma.processo.findUniqueOrThrow({
    where: { id: processoId },
    select: { numeroProcesso: true },
  });
  if (String(formData.get("confirmacao") || "").trim() !== processo.numeroProcesso.trim()) {
    throw new Error("O número digitado não confere com o do processo.");
  }

  const removidos = await prisma.$transaction((tx) => apagarProcessoCompleto(tx, processoId), {
    timeout: 30000,
  });

  await registrarAuditoria({
    entidade: "PROCESSO",
    entidadeId: processoId,
    referencia: processo.numeroProcesso,
    acao: "Excluiu",
    detalhe: `Processo excluído (distratos removidos: ${removidos.distratos}; vistorias removidas: ${removidos.vistorias})`,
  });

  revalidatePath("/", "layout");
  redirect("/cadastro");
}
