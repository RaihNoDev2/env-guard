import test from "node:test";
import assert from "node:assert/strict";
import { env, createEnv, EnvError } from "../dist/index.js";

test("parse básico com defaults", () => {
  const cfg = createEnv(
    {
      PORT: env.port("PORT"),
      HOST: env.string("HOST").default("localhost"),
      DEBUG: env.boolean("DEBUG").default(false),
      NODE_ENV: env.enum("NODE_ENV", ["development", "production"]).default("development"),
    },
    { PORT: "3000" }
  );

  assert.equal(cfg.PORT, 3000);
  assert.equal(cfg.HOST, "localhost");
  assert.equal(cfg.DEBUG, false);
  assert.equal(cfg.NODE_ENV, "development");
});

test("variantes de boolean", () => {
  assert.equal(createEnv({ X: env.boolean("X") }, { X: "1" }).X, true);
  assert.equal(createEnv({ X: env.boolean("X") }, { X: "no" }).X, false);
  assert.equal(createEnv({ X: env.boolean("X") }, { X: "ON" }).X, true);
});

test("número e inteiro", () => {
  assert.equal(createEnv({ N: env.number("N") }, { N: "3.14" }).N, 3.14);
  assert.throws(() => createEnv({ N: env.integer("N") }, { N: "3.14" }), EnvError);
});

test("obrigatório ausente lança EnvError", () => {
  assert.throws(() => createEnv({ KEY: env.string("KEY") }, {}), EnvError);
});

test("valores inválidos lançam", () => {
  assert.throws(() => createEnv({ PORT: env.port("PORT") }, { PORT: "99999" }), EnvError);
  assert.throws(() => createEnv({ U: env.url("U") }, { U: "nope" }), EnvError);
  assert.throws(() => createEnv({ E: env.email("E") }, { E: "abc" }), EnvError);
  assert.throws(() => createEnv({ N: env.enum("N", ["a", "b"]) }, { N: "c" }), EnvError);
});

test("check customizado", () => {
  const schema = { TOKEN: env.string("TOKEN").check((v) => v.length >= 8 || "mínimo 8 caracteres") };
  assert.throws(() => createEnv(schema, { TOKEN: "abc" }), EnvError);
  assert.equal(createEnv(schema, { TOKEN: "12345678" }).TOKEN, "12345678");
});

test("optional retorna undefined", () => {
  const cfg = createEnv({ MAYBE: env.string("MAYBE").optional() }, {});
  assert.equal(cfg.MAYBE, undefined);
});

test("erros agregados", () => {
  try {
    createEnv({ A: env.string("A"), B: env.port("B") }, { B: "0" });
    assert.fail("deveria lançar");
  } catch (err) {
    assert.ok(err instanceof EnvError);
    assert.match(err.message, /A/);
    assert.match(err.message, /B/);
  }
});
