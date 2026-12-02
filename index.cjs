/*!
 * validar-cpf-cnpj — validação, formatação e geração de CPF e CNPJ
 * (incluindo o CNPJ alfanumérico da IN RFB nº 2.229/2024).
 * Sem dependências. Licença MIT.
 * Ferramentas online: https://geradordedocumentos.com/
 */
"use strict";

/* ------------------------------------------------------------------ util */
function randomInt(max) {
  var c = typeof globalThis !== "undefined" ? globalThis.crypto : undefined;
  if (c && typeof c.getRandomValues === "function") {
    var a = new Uint32Array(1);
    c.getRandomValues(a);
    return a[0] % max;
  }
  return Math.floor(Math.random() * max);
}
function allSame(s) { return /^(.)\1+$/.test(s); }
function toStr(v) { return v === null || v === undefined ? "" : String(v); }
var ALNUM = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";

/* ------------------------------------------------------------------ CPF */
var CPF_REGIONS = {
  0: ["RS"],
  1: ["DF", "GO", "MS", "MT", "TO"],
  2: ["AC", "AM", "AP", "PA", "RO", "RR"],
  3: ["CE", "MA", "PI"],
  4: ["AL", "PB", "PE", "RN"],
  5: ["BA", "SE"],
  6: ["MG"],
  7: ["ES", "RJ"],
  8: ["SP"],
  9: ["PR", "SC"]
};

function cpfCheckDigit(base) {
  var sum = 0, len = base.length;
  for (var i = 0; i < len; i++) sum += Number(base[i]) * (len + 1 - i);
  var r = sum % 11;
  return r < 2 ? 0 : 11 - r;
}

var cpf = {
  /** Remove tudo que não for dígito. */
  strip: function (value) {
    return toStr(value).replace(/\D/g, "");
  },

  /** true se o CPF tiver 11 dígitos, não for repetido e os dígitos verificadores conferirem. */
  isValid: function (value) {
    var s = cpf.strip(value);
    if (s.length !== 11 || allSame(s)) return false;
    return cpfCheckDigit(s.slice(0, 9)) === Number(s[9]) &&
           cpfCheckDigit(s.slice(0, 10)) === Number(s[10]);
  },

  /** Formata como 000.000.000-00. Entradas sem 11 dígitos voltam só com os dígitos. */
  format: function (value) {
    var s = cpf.strip(value);
    return s.length === 11 ? s.replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/, "$1.$2.$3-$4") : s;
  },

  /** Calcula os 2 dígitos verificadores para uma base de 9 dígitos. */
  checkDigits: function (base) {
    var b = cpf.strip(base);
    if (b.length !== 9) throw new TypeError("A base do CPF deve ter 9 dígitos.");
    var d1 = cpfCheckDigit(b);
    return "" + d1 + cpfCheckDigit(b + d1);
  },

  /**
   * Gera um CPF válido para testes (não pertence a ninguém de forma intencional).
   * @param {{formatted?: boolean, region?: number}} [options]
   *   region: 0–9, o 9º dígito (região fiscal). Ex.: 8 = SP.
   */
  generate: function (options) {
    var o = options || {};
    var region = o.region;
    if (region !== undefined && region !== null && !/^\d$/.test(String(region))) {
      throw new RangeError("region deve ser um número de 0 a 9.");
    }
    var b;
    do {
      b = "";
      for (var i = 0; i < 9; i++) b += randomInt(10);
      if (region !== undefined && region !== null) b = b.slice(0, 8) + region;
    } while (allSame(b));
    var full = b + cpf.checkDigits(b);
    return o.formatted ? cpf.format(full) : full;
  },

  /** Estados da região fiscal indicada pelo 9º dígito, ou null se o CPF for inválido. */
  region: function (value) {
    if (!cpf.isValid(value)) return null;
    return CPF_REGIONS[cpf.strip(value)[8]].slice();
  }
};

/* ------------------------------------------------------------------ CNPJ (numérico e alfanumérico) */
function cnpjCheckDigit(base) {
  var w = base.length === 12
    ? [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]
    : [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
  var sum = 0;
  // Valor de cada caractere = código ASCII − 48 ("0"→0 … "9"→9, "A"→17 … "Z"→42)
  for (var i = 0; i < base.length; i++) sum += (base.charCodeAt(i) - 48) * w[i];
  var r = sum % 11;
  return r < 2 ? 0 : 11 - r;
}

var cnpj = {
  /** Remove pontuação e espaços e converte letras para maiúsculas. */
  strip: function (value) {
    return toStr(value).toUpperCase().replace(/[^0-9A-Z]/g, "");
  },

  /**
   * true se o CNPJ for válido. Aceita o formato numérico e o alfanumérico
   * (12 caracteres 0-9/A-Z + 2 dígitos verificadores numéricos).
   */
  isValid: function (value) {
    var s = cnpj.strip(value);
    if (!/^[0-9A-Z]{12}\d{2}$/.test(s) || allSame(s)) return false;
    var d1 = cnpjCheckDigit(s.slice(0, 12));
    var d2 = cnpjCheckDigit(s.slice(0, 12) + d1);
    return String(d1) === s[12] && String(d2) === s[13];
  },

  /** true se o CNPJ for válido e tiver ao menos uma letra. */
  isAlphanumeric: function (value) {
    return cnpj.isValid(value) && /[A-Z]/.test(cnpj.strip(value));
  },

  /** Formata como 00.000.000/0000-00 (ou 12.ABC.345/01DE-35). */
  format: function (value) {
    var s = cnpj.strip(value);
    return s.length === 14 ? s.replace(/^(.{2})(.{3})(.{3})(.{4})(.{2})$/, "$1.$2.$3/$4-$5") : s;
  },

  /** Calcula os 2 dígitos verificadores para uma base de 12 caracteres (0-9, A-Z). */
  checkDigits: function (base) {
    var b = cnpj.strip(base);
    if (!/^[0-9A-Z]{12}$/.test(b)) throw new TypeError("A base do CNPJ deve ter 12 caracteres (0-9, A-Z).");
    var d1 = cnpjCheckDigit(b);
    return "" + d1 + cnpjCheckDigit(b + d1);
  },

  /**
   * Gera um CNPJ válido para testes.
   * @param {{formatted?: boolean, alphanumeric?: boolean, branch?: string}} [options]
   *   alphanumeric: gera a raiz com letras e números (novo formato).
   *   branch: os 4 caracteres do estabelecimento (padrão "0001" = matriz).
   */
  generate: function (options) {
    var o = options || {};
    var branch = o.branch === undefined ? "0001" : cnpj.strip(o.branch);
    if (!/^[0-9A-Z]{4}$/.test(branch)) throw new RangeError("branch deve ter 4 caracteres (0-9, A-Z).");
    if (!o.alphanumeric && /[A-Z]/.test(branch)) throw new RangeError("branch com letras exige alphanumeric: true.");
    var root;
    do {
      root = "";
      for (var i = 0; i < 8; i++) root += o.alphanumeric ? ALNUM[randomInt(36)] : randomInt(10);
    } while (allSame(root) || (o.alphanumeric && !/[A-Z]/.test(root + branch)));
    var full = root + branch + cnpj.checkDigits(root + branch);
    return o.formatted ? cnpj.format(full) : full;
  }
};

module.exports = { cpf: cpf, cnpj: cnpj };
