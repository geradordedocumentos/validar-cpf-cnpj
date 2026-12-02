import { test } from "node:test";
import assert from "node:assert/strict";
import { cpf, cnpj } from "./index.mjs";

test("CPF: exemplos conhecidos", () => {
  assert.equal(cpf.isValid("123.456.789-09"), true);
  assert.equal(cpf.isValid("12345678909"), true);
  assert.equal(cpf.isValid("987.654.321-00"), true);
  assert.equal(cpf.isValid("123.456.789-00"), false);
  assert.equal(cpf.isValid("111.111.111-11"), false);
  assert.equal(cpf.isValid("1234567890"), false);
  assert.equal(cpf.isValid(""), false);
  assert.equal(cpf.isValid(null), false);
  assert.equal(cpf.checkDigits("123456789"), "09");
});

test("CPF: formatação e região", () => {
  assert.equal(cpf.format("12345678909"), "123.456.789-09");
  assert.equal(cpf.format("123"), "123");
  assert.equal(cpf.strip("123.456.789-09"), "12345678909");
  assert.deepEqual(cpf.region("123.456.789-09"), ["PR", "SC"]);
  assert.equal(cpf.region("000.000.000-00"), null);
});

test("CPF: geração", () => {
  for (let i = 0; i < 2000; i++) assert.equal(cpf.isValid(cpf.generate()), true);
  const sp = cpf.generate({ region: 8 });
  assert.equal(sp[8], "8");
  assert.match(cpf.generate({ formatted: true }), /^\d{3}\.\d{3}\.\d{3}-\d{2}$/);
  assert.throws(() => cpf.generate({ region: 10 }));
});

test("CNPJ numérico", () => {
  assert.equal(cnpj.isValid("11.222.333/0001-81"), true);
  assert.equal(cnpj.isValid("11222333000181"), true);
  assert.equal(cnpj.isValid("11.222.333/0001-80"), false);
  assert.equal(cnpj.isValid("00.000.000/0000-00"), false);
  assert.equal(cnpj.isAlphanumeric("11.222.333/0001-81"), false);
  assert.equal(cnpj.format("11222333000181"), "11.222.333/0001-81");
});

test("CNPJ alfanumérico: exemplos oficiais da Receita Federal", () => {
  assert.equal(cnpj.isValid("12.ABC.345/01DE-35"), true);
  assert.equal(cnpj.isValid("12ABC34501DE35"), true);
  assert.equal(cnpj.isValid("12abc34501de35"), true);
  assert.equal(cnpj.checkDigits("12ABC34501DE"), "35");
  assert.equal(cnpj.isValid("00.000.000/E08G-12"), true);
  assert.equal(cnpj.isValid("12.ABC.345/01DE-36"), false);
  assert.equal(cnpj.isValid("12.ABC.345/01DE-3A"), false);
  assert.equal(cnpj.isAlphanumeric("12.ABC.345/01DE-35"), true);
  assert.equal(cnpj.format("12abc34501de35"), "12.ABC.345/01DE-35");
});

test("CNPJ: geração", () => {
  for (let i = 0; i < 2000; i++) {
    assert.equal(cnpj.isValid(cnpj.generate()), true);
    const a = cnpj.generate({ alphanumeric: true });
    assert.equal(cnpj.isValid(a), true);
    assert.equal(cnpj.isAlphanumeric(a), true);
  }
  assert.equal(cnpj.generate({ branch: "0002" }).slice(8, 12), "0002");
  assert.match(cnpj.generate({ formatted: true }), /^\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}$/);
  assert.throws(() => cnpj.generate({ branch: "01" }));
  assert.throws(() => cnpj.generate({ branch: "01AB" }));
});
