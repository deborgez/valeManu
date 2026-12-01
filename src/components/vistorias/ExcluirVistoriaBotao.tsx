"use client";

import ConfirmarAcaoBotao from "@/components/ConfirmarAcaoBotao";

export default function ExcluirVistoriaBotao({
  numeroProcesso,
  tipoLabel,
  temDistrato,
  action,
}: {
  numeroProcesso: string;
  tipoLabel: string;
  temDistrato: boolean;
  action: () => Promise<void>;
}) {
  return (
    <ConfirmarAcaoBotao
      rotulo="Excluir"
      pergunta={`Excluir a solicitação de vistoria de ${tipoLabel.toLowerCase()} do processo ${numeroProcesso}? A exclusão é definitiva${
        temDistrato ? " e a etapa de vistoria do distrato volta a ficar em aberto" : ""
      }.`}
      confirmarRotulo="Excluir definitivamente"
      perigo
      onConfirmar={action}
    />
  );
}
