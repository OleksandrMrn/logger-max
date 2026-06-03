const assert = require("node:assert/strict");
const test = require("node:test");

const { createLogger } = require("../dist/index.cjs.js");

const consoleMethods = ["log", "warn", "error"];

function withConsoleCapture(callback) {
  const original = {};
  const calls = [];

  for (const method of consoleMethods) {
    original[method] = console[method];
    console[method] = (...args) => {
      calls.push({ method, args });
    };
  }

  try {
    callback(calls);
  } finally {
    for (const method of consoleMethods) {
      console[method] = original[method];
    }
  }
}

function withWindowSearch(search, callback) {
  const hadWindow = Object.prototype.hasOwnProperty.call(globalThis, "window");
  const originalWindow = globalThis.window;

  globalThis.window = { location: { search } };

  try {
    callback();
  } finally {
    if (hadWindow) {
      globalThis.window = originalWindow;
    } else {
      delete globalThis.window;
    }
  }
}

test("filters production logs and keeps production-safe methods visible", () => {
  withConsoleCapture((calls) => {
    const logger = createLogger({ isProduction: true, qaParam: false });

    logger.info("hidden");
    logger.debug("hidden");
    logger.error("visible error");
    logger.critical("visible critical");
    logger.abTest("visible experiment");

    assert.deepEqual(
      calls.map((call) => call.method),
      ["error", "error", "log"]
    );
  });
});

test("allows production debug logs with the default QA URL param", () => {
  withWindowSearch("?qa_log=true", () => {
    withConsoleCapture((calls) => {
      const logger = createLogger({ isProduction: true });

      logger.info("visible for QA");

      assert.equal(calls.length, 1);
      assert.equal(calls[0].method, "log");
    });
  });
});

test("supports custom QA URL param names and values", () => {
  withWindowSearch("?logger_debug=letmein", () => {
    withConsoleCapture((calls) => {
      const logger = createLogger({
        isProduction: true,
        qaParam: { name: "logger_debug", value: "letmein" },
      });

      logger.debug("visible with custom marker");

      assert.equal(calls.length, 1);
    });
  });

  withWindowSearch("?debug_console=true", () => {
    withConsoleCapture((calls) => {
      const logger = createLogger({
        isProduction: true,
        qaParam: "debug_console",
      });

      logger.info("visible with custom flag");

      assert.equal(calls.length, 1);
    });
  });
});

test("formats primitive edge cases without throwing", () => {
  withConsoleCapture((calls) => {
    const logger = createLogger({ isProduction: false });
    const payload = { id: 1 };

    assert.doesNotThrow(() => {
      logger.info("values", Symbol("marker"), null, undefined, payload);
      logger.event(undefined, "missing provider");
    });

    assert.equal(calls.length, 2);
    assert.match(calls[0].args[0], /Symbol\(marker\)/);
    assert.match(calls[0].args[0], /null/);
    assert.match(calls[0].args[0], /undefined/);
    assert.equal(calls[0].args.at(-1), payload);
    assert.match(calls[1].args[0], /\[EVENT:undefined\]/);
  });
});

test("applies custom types, style overrides, and runtime reconfiguration", () => {
  const logger = createLogger({
    isProduction: false,
    customTypes: {
      NETWORK: {
        name: "network",
        emoji: "",
        consoleMethod: "log",
        styles: { color: "red" },
        showInProduction: false,
        label: "NET",
      },
    },
    styleOverrides: {
      NETWORK: { color: "blue" },
    },
  });

  withConsoleCapture((calls) => {
    logger.network("GET /api");

    assert.match(calls[0].args[1], /color: blue/);
  });

  logger.configure({
    prefix: "App",
    customTypes: {
      AUDIT: {
        name: "audit",
        emoji: "",
        consoleMethod: "warn",
        styles: { color: "purple" },
        showInProduction: true,
        label: "AUDIT",
      },
    },
  });

  assert.equal(typeof logger.audit, "function");
  assert.ok(logger.getConfig().customTypes?.AUDIT);
  assert.equal(logger.getConfig().prefix, "App");

  withConsoleCapture((calls) => {
    logger.audit("changed");

    assert.equal(calls[0].method, "warn");
    assert.match(calls[0].args[0], /\[App\]/);
  });
});
