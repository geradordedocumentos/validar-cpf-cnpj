# validar-cpf-cnpj

Valida, formata e gera **CPF** e **CNPJ** em JavaScript/TypeScript, já com suporte ao **novo CNPJ alfanumérico** (IN RFB nº 2.229/2024), que começa a ser emitido em julho de 2026.

- Sem dependências e leve (um único arquivo)
- Funciona no Node.js, no navegador e com bundlers (ESM e CommonJS)
- Tipos TypeScript incluídos
- Testado com os exemplos oficiais da Receita Federal

> Quer testar sem instalar nada? Use as ferramentas online do [Gerador de Documentos](https://geradordedocumentos.com/): [gerador de CPF](https://geradordedocumentos.com/gerador-de-cpf/), [validador de CPF](https://geradordedocumentos.com/validador-de-cpf/), [gerador de CNPJ](https://geradordedocumentos.com/gerador-de-cnpj/) e [CNPJ alfanumérico](https://geradordedocumentos.com/cnpj-alfanumerico/).

## Instalação

```bash
npm install validar-cpf-cnpj
```

## Uso

```js
import { cpf, cnpj } from "validar-cpf-cnpj";
// ou: const { cpf, cnpj } = require("validar-cpf-cnpj");

// CPF
cpf.isValid("123.456.789-09");      // true
cpf.isValid("111.111.111-11");      // false (dígitos repetidos)
cpf.format("12345678909");          // "123.456.789-09"
cpf.strip("123.456.789-09");        // "12345678909"
cpf.region("123.456.789-09");       // ["PR", "SC"] (região fiscal pelo 9º dígito)
cpf.generate();                     // "52998224725" (aleatório)
cpf.generate({ formatted: true, region: 8 }); // CPF formatado da região de SP

// CNPJ numérico e alfanumérico
cnpj.isValid("11.222.333/0001-81");   // true
cnpj.isValid("12.ABC.345/01DE-35");   // true (exemplo oficial alfanumérico)
cnpj.isAlphanumeric("12ABC34501DE35"); // true
cnpj.format("12abc34501de35");        // "12.ABC.345/01DE-35"
cnpj.generate({ alphanumeric: true, formatted: true }); // ex.: "A7.K2P.9Q4/0001-02"
cnpj.checkDigits("12ABC34501DE");     // "35"
```

## API

### `cpf`

| Função | Retorno | Descrição |
|---|---|---|
| `isValid(valor)` | `boolean` | Aceita com ou sem pontuação. Rejeita tamanho errado e dígitos todos iguais. |
| `format(valor)` | `string` | `000.000.000-00`. Se não tiver 11 dígitos, devolve só os dígitos. |
| `strip(valor)` | `string` | Remove tudo que não é dígito. |
| `checkDigits(base9)` | `string` | Os 2 dígitos verificadores de uma base de 9 dígitos. |
| `generate({ formatted?, region? })` | `string` | CPF válido aleatório. `region` (0–9) fixa o 9º dígito. |
| `region(valor)` | `string[] \| null` | Estados da região fiscal do CPF. |

### `cnpj`

| Função | Retorno | Descrição |
|---|---|---|
| `isValid(valor)` | `boolean` | Numérico ou alfanumérico, com ou sem pontuação, letras maiúsculas ou minúsculas. |
| `isAlphanumeric(valor)` | `boolean` | `true` se for válido e tiver letras. |
| `format(valor)` | `string` | `00.000.000/0000-00`. |
| `strip(valor)` | `string` | Remove pontuação e deixa as letras maiúsculas. |
| `checkDigits(base12)` | `string` | Os 2 dígitos verificadores de uma base de 12 caracteres. |
| `generate({ formatted?, alphanumeric?, branch? })` | `string` | CNPJ válido aleatório. `branch` = estabelecimento (padrão `"0001"`). |

## Como funciona o cálculo

**CPF:** módulo 11. O 1º dígito verificador usa os 9 primeiros dígitos com pesos de 10 a 2; o 2º usa os 10 primeiros com pesos de 11 a 2. Resto 0 ou 1 → dígito 0; senão, 11 − resto. Passo a passo com exemplos: [como calcular o dígito verificador do CPF](https://geradordedocumentos.com/guias/como-calcular-digito-verificador-cpf/).

**CNPJ alfanumérico:** o mesmo módulo 11 do CNPJ numérico, mas cada caractere vale o seu código ASCII menos 48 (`"0"` = 0 … `"9"` = 9, `"A"` = 17 … `"Z"` = 42). Os dois dígitos verificadores continuam numéricos. Detalhes em [CNPJ alfanumérico: o que muda](https://geradordedocumentos.com/cnpj-alfanumerico/).

### Adaptando seu sistema ao CNPJ alfanumérico

- Guarde o CNPJ como **texto** (`CHAR(14)`/`VARCHAR`), nunca como número.
- Troque máscaras e regex que aceitam só dígitos (`\d{14}`) por `[0-9A-Z]{12}\d{2}`.
- Converta para maiúsculas antes de validar e salvar.

## Uso responsável

Os números gerados servem para **testes de software**, como dados fictícios em formulários, bancos de homologação e testes automatizados. Eles são matematicamente válidos, mas não representam pessoas ou empresas reais e não devem ser usados para cadastros reais, fraudes ou para se passar por outra pessoa. Um número válido no cálculo não significa que ele esteja emitido ou regular na Receita Federal.

## Testes

```bash
npm test
```

## Licença

MIT © [Gerador de Documentos](https://geradordedocumentos.com/)
