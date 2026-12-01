/**
 * env-guard — Validação type-safe de variáveis de ambiente.
 * Sem dependências. TypeScript com inferência de tipos.
 */

export type EnvSource = Record<string, string | undefined>;

export class EnvError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "EnvError";
  }
}

type Check<T> = (value: T) => boolean | string;

export interface BaseField<T> {
  readonly key: string;
  parse(source: EnvSource): T;
  optional(): BaseField<T | undefined>;
  default(value: T): BaseField<T>;
  check(fn: Check<T>): BaseField<T>;
}

export class Field<T> implements BaseField<T> {
  constructor(
    readonly key: string,
    private readonly decoder: (raw: string) => T,
    private readonly isOptional = false,
    private readonly defaultValue?: T,
    private readonly checks: Array<Check<T>> = []
  ) {}

  parse(source: EnvSource): T {
    const raw = source[this.key];

    if (raw === undefined || raw === "") {
      if (this.defaultValue !== undefined) return this.defaultValue;
      if (this.isOptional) return undefined as unknown as T;
      throw new EnvError(`Variável de ambiente obrigatória ausente: ${this.key}`);
    }

    let value: T;
    try {
      value = this.decoder(raw);
    } catch {
      throw new EnvError(`Valor inválido para ${this.key}: "${raw}"`);
    }

    for (const check of this.checks) {
      const result = check(value);
      if (result !== true) {
        const detail = typeof result === "string" ? result : "validação falhou";
        throw new EnvError(`Validação falhou para ${this.key}: ${detail}`);
      }
    }

    return value;
  }

  optional(): Field<T | undefined> {
    return new Field<T | undefined>(
      this.key,
      this.decoder as (raw: string) => T | undefined,
      true,
      this.defaultValue as T | undefined,
      this.checks as Array<Check<T | undefined>>
    );
  }

  default(value: T): Field<T> {
    return new Field<T>(this.key, this.decoder, true, value, this.checks);
  }

  check(fn: Check<T>): Field<T> {
    return new Field<T>(this.key, this.decoder, this.isOptional, this.defaultValue, [
      ...this.checks,
      fn,
    ]);
  }
}

const TRUE_VALUES = ["true", "1", "yes", "on", "y"];
const FALSE_VALUES = ["false", "0", "no", "off", "n"];

/** Builders de campos. */
export const env = {
  string: (key: string) => new Field<string>(key, (raw) => raw),

  number: (key: string) =>
    new Field<number>(key, (raw) => {
      const n = Number(raw);
      if (!Number.isFinite(n)) throw new Error("não é número");
      return n;
    }),

  integer: (key: string) =>
    new Field<number>(key, (raw) => {
      const n = Number(raw);
      if (!Number.isInteger(n)) throw new Error("não é inteiro");
      return n;
    }),

  boolean: (key: string) =>
    new Field<boolean>(key, (raw) => {
      const v = raw.toLowerCase().trim();
      if (TRUE_VALUES.includes(v)) return true;
      if (FALSE_VALUES.includes(v)) return false;
      throw new Error("não é booleano");
    }),

  url: (key: string) =>
    new Field<string>(key, (raw) => {
      new URL(raw); // lança se inválido
      return raw;
    }),

  email: (key: string) =>
    new Field<string>(key, (raw) => {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw)) throw new Error("email inválido");
      return raw;
    }),

  port: (key: string) =>
    new Field<number>(key, (raw) => {
      const n = Number(raw);
      if (!Number.isInteger(n) || n < 1 || n > 65535) throw new Error("porta inválida");
      return n;
    }),

  enum: <T extends string>(key: string, values: readonly T[]) =>
    new Field<T>(key, (raw) => {
      if (!values.includes(raw as T)) {
        throw new Error(`esperado um de: ${values.join(", ")}`);
      }
      return raw as T;
    }),
};

export type InferEnv<T extends Record<string, BaseField<unknown>>> = {
  [K in keyof T]: T[K] extends BaseField<infer V> ? V : never;
};

/**
 * Valida o ambiente e retorna um objeto tipado.
 * Lança `EnvError` agregando todos os problemas encontrados.
 */
export function createEnv<T extends Record<string, BaseField<unknown>>>(
  schema: T,
  source: EnvSource = process.env
): InferEnv<T> {
  const result: Record<string, unknown> = {};
  const errors: string[] = [];

  for (const [key, field] of Object.entries(schema)) {
    try {
      result[key] = field.parse(source);
    } catch (err) {
      errors.push(err instanceof EnvError ? err.message : String(err));
    }
  }

  if (errors.length > 0) {
    throw new EnvError(
      `Configuração de ambiente inválida:\n  - ${errors.join("\n  - ")}`
    );
  }

  return result as InferEnv<T>;
}
