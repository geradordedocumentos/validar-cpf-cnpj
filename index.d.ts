export interface CpfGenerateOptions {
  /** Retorna no formato 000.000.000-00. */
  formatted?: boolean;
  /** 9º dígito (região fiscal), de 0 a 9. Ex.: 8 = SP. */
  region?: number;
}

export interface CnpjGenerateOptions {
  /** Retorna no formato 00.000.000/0000-00. */
  formatted?: boolean;
  /** Gera no novo formato alfanumérico (letras e números). */
  alphanumeric?: boolean;
  /** 4 caracteres do estabelecimento. Padrão "0001" (matriz). */
  branch?: string;
}

export declare const cpf: {
  strip(value: unknown): string;
  isValid(value: unknown): boolean;
  format(value: unknown): string;
  checkDigits(base: string): string;
  generate(options?: CpfGenerateOptions): string;
  /** Estados da região fiscal do CPF, ou null se for inválido. */
  region(value: unknown): string[] | null;
};

export declare const cnpj: {
  strip(value: unknown): string;
  isValid(value: unknown): boolean;
  isAlphanumeric(value: unknown): boolean;
  format(value: unknown): string;
  checkDigits(base: string): string;
  generate(options?: CnpjGenerateOptions): string;
};

declare const _default: { cpf: typeof cpf; cnpj: typeof cnpj };
export default _default;
