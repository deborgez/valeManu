import type { TipoDocumento } from "@/lib/masks";

const OPCOES: [TipoDocumento, string][] = [
  ["CPF", "Pessoa Física"],
  ["CNPJ", "Pessoa Jurídica"],
];

export default function TipoPessoa({
  nome,
  valor,
  onChange,
}: {
  nome: string;
  valor: TipoDocumento;
  onChange: (tipo: TipoDocumento) => void;
}) {
  return (
    <div className="mb-4 flex gap-4" role="radiogroup" aria-label="Tipo de pessoa">
      {OPCOES.map(([tipo, rotulo]) => (
        <label key={tipo} className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
          <input
            type="radio"
            name={nome}
            checked={valor === tipo}
            onChange={() => onChange(tipo)}
            className="h-4 w-4"
          />
          {rotulo}
        </label>
      ))}
    </div>
  );
}
