"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";

function BotaoDefinitivo({ liberado }: { liberado: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={!liberado || pending}
      className="rounded bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
    >
      {pending ? "Excluindo..." : "Excluir definitivamente"}
    </button>
  );
}

export default function ExcluirProcessoBotao({
  numeroProcesso,
  distratos,
  vistorias,
  manutencoes,
  action,
}: {
  numeroProcesso: string;
  distratos: number;
  vistorias: number;
  manutencoes: number;
  action: (formData: FormData) => Promise<void>;
}) {
  const [aberto, setAberto] = useState(false);
  const [digitado, setDigitado] = useState("");

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setDigitado("");
          setAberto(true);
        }}
        className="rounded border border-red-300 dark:border-red-800 px-4 py-2 text-sm font-medium text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950"
      >
        Excluir processo
      </button>

      {aberto && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4">
          <form
            action={action}
            className="w-full max-w-md rounded-lg bg-white dark:bg-slate-800 p-6 shadow-lg"
          >
            <h3 className="mb-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
              Excluir o processo {numeroProcesso}
            </h3>
            <p className="mb-3 text-sm text-slate-600 dark:text-slate-400">
              A exclusão é definitiva e não pode ser desfeita. Serão apagados o cadastro, os
              locadores e os locatários.
            </p>
            {(distratos > 0 || vistorias > 0) && (
              <p className="mb-3 rounded bg-red-50 dark:bg-red-950 px-3 py-2 text-sm font-medium text-red-800 dark:text-red-300">
                Também serão apagados:{" "}
                {[
                  distratos > 0 &&
                    `${distratos} ${distratos === 1 ? "distrato (com todo o histórico)" : "distratos (com todo o histórico)"}`,
                  vistorias > 0 && `${vistorias} ${vistorias === 1 ? "vistoria" : "vistorias"}`,
                ]
                  .filter(Boolean)
                  .join(" e ")}
                .
              </p>
            )}
            {manutencoes > 0 && (
              <p className="mb-3 text-sm text-slate-600 dark:text-slate-400">
                {manutencoes === 1
                  ? "A manutenção deste processo será mantida."
                  : `As ${manutencoes} manutenções deste processo serão mantidas.`}
              </p>
            )}
            <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
              Para confirmar, digite o número do processo
            </label>
            <input
              name="confirmacao"
              value={digitado}
              onChange={(e) => setDigitado(e.target.value)}
              placeholder={numeroProcesso}
              autoComplete="off"
              className="mb-4 w-full rounded border border-slate-300 dark:border-slate-600 bg-white px-3 py-2 text-sm dark:bg-slate-900 dark:text-slate-100"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setAberto(false)}
                className="rounded px-4 py-2 text-sm text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700"
              >
                Voltar
              </button>
              <BotaoDefinitivo liberado={digitado.trim() === numeroProcesso.trim()} />
            </div>
          </form>
        </div>
      )}
    </>
  );
}
