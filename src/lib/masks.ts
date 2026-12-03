export function formatTelefone(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 11);

  if (digits.length <= 10) {
    return digits
      .replace(/^(\d{2})(\d)/, "($1) $2")
      .replace(/(\d{4})(\d)/, "$1-$2");
  }

  return digits
    .replace(/^(\d{2})(\d)/, "($1) $2")
    .replace(/(\d{5})(\d)/, "$1-$2");
}

export function formatCEP(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 8);

  return digits.replace(/^(\d{5})(\d)/, "$1-$2");
}

export function formatCPF(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 11);

  return digits
    .replace(/^(\d{3})(\d)/, "$1.$2")
    .replace(/^(\d{3})\.(\d{3})(\d)/, "$1.$2.$3")
    .replace(/\.(\d{3})(\d)/, ".$1-$2");
}

// Desde 2026 o CNPJ pode ter letras nas 12 primeiras posições; os 2 dígitos finais continuam numéricos.
export function formatCNPJ(value: string): string {
  const limpo = value.toUpperCase().replace(/[^A-Z0-9]/g, "");
  const base = limpo.slice(0, 12);
  const verificadores = limpo.slice(12).replace(/\D/g, "").slice(0, 2);
  const c = base + verificadores;

  let saida = c.slice(0, 2);
  if (c.length > 2) saida += `.${c.slice(2, 5)}`;
  if (c.length > 5) saida += `.${c.slice(5, 8)}`;
  if (c.length > 8) saida += `/${c.slice(8, 12)}`;
  if (c.length > 12) saida += `-${c.slice(12)}`;
  return saida;
}

export type TipoDocumento = "CPF" | "CNPJ";

export function tipoDocumento(value: string): TipoDocumento {
  const limpo = value.toUpperCase().replace(/[^A-Z0-9]/g, "");
  return value.includes("/") || /[A-Z]/.test(limpo) || limpo.length > 11 ? "CNPJ" : "CPF";
}

// Para campos que aceitam os dois: vira CNPJ quando passa do tamanho de um CPF.
export function formatCpfCnpj(value: string): string {
  return tipoDocumento(value) === "CNPJ" ? formatCNPJ(value) : formatCPF(value);
}

export const PREFIXO_NUMERO_PROCESSO = "IMB.LC.1.";

export function formatNumeroProcesso(value: string): string {
  let semPrefixo: string;

  if (value.startsWith(PREFIXO_NUMERO_PROCESSO)) {
    semPrefixo = value.slice(PREFIXO_NUMERO_PROCESSO.length);
  } else {
    // prefixo apagado ou alterado: o usuário edita livremente
    return value.toUpperCase().replace(/[^A-Z0-9.]/g, "");
  }

  const digits = semPrefixo.replace(/\D/g, "").slice(0, 9);
  const partes = [digits.slice(0, 2), digits.slice(2, 4), digits.slice(4, 9)].filter(
    Boolean
  );

  return partes.length
    ? `${PREFIXO_NUMERO_PROCESSO}${partes.join(".")}`
    : PREFIXO_NUMERO_PROCESSO;
}

export function formatMoedaDigits(value: string): string {
  const digits = value.replace(/\D/g, "").replace(/^0+(?=\d)/, "");
  const cents = digits.padStart(3, "0");
  const reais = cents.slice(0, -2);
  const centavos = cents.slice(-2);
  const reaisFormatado = reais.replace(/\B(?=(\d{3})+(?!\d))/g, ".");

  return `${reaisFormatado},${centavos}`;
}

export function parseMoeda(value: FormDataEntryValue | null): number {
  if (typeof value !== "string" || value.trim() === "") return 0;

  const normalizado = value.replace(/\./g, "").replace(",", ".");
  const numero = parseFloat(normalizado);

  return Number.isFinite(numero) ? numero : 0;
}

export function formatMoedaExibicao(value: number | null | undefined): string {
  if (value === null || value === undefined) return "0,00";

  return value.toLocaleString("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}
