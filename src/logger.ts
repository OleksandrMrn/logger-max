import {
  StyleObject,
  LogTypeConfig,
  LogTypesMap,
  LoggerConfig,
  LoggerInstance,
} from "./types";
import { DEFAULT_LOG_TYPES } from "./defaults";

// ── Helpers ─────────────────────────────────────────────

const DEFAULT_QA_PARAM_NAME = "qa_log";
const DEFAULT_QA_PARAM_VALUE = "true";

const convertStylesToString = (styles: StyleObject): string =>
  Object.entries(styles)
    .map(
      ([key, value]) =>
        `${key.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`)}: ${value};`
    )
    .join(" ");

const detectProduction = (): boolean => {
  try {
    return (
      typeof process !== "undefined" &&
      process.env?.NODE_ENV === "production"
    );
  } catch {
    return false;
  }
};

const hasQaParam = (qaParam: LoggerConfig["qaParam"]): boolean => {
  if (!qaParam) return false;
  if (typeof window === "undefined") return false;

  try {
    const params = new URLSearchParams(window.location.search);
    const name =
      typeof qaParam === "string"
        ? qaParam
        : typeof qaParam === "object"
          ? qaParam.name
          : DEFAULT_QA_PARAM_NAME;
    const value =
      typeof qaParam === "object" && qaParam.value !== undefined
        ? String(qaParam.value)
        : DEFAULT_QA_PARAM_VALUE;

    return params.get(name) === value;
  } catch {
    return false;
  }
};

const isInspectableValue = (value: unknown): boolean =>
  value !== null && (typeof value === "object" || typeof value === "function");

const toText = (value: unknown): string => {
  if (typeof value === "string") return value;
  if (typeof value === "symbol") return value.toString();
  if (value === null) return "null";
  if (value === undefined) return "undefined";
  return String(value);
};

const splitArgs = (args: unknown[]) => ({
  complexValues: args.filter(isInspectableValue),
  textArgs: args.filter((arg) => !isInspectableValue(arg)).map(toText),
});

const applyStyleOverrides = (
  logTypes: LogTypesMap,
  styleOverrides: LoggerConfig["styleOverrides"]
): void => {
  if (!styleOverrides) return;

  for (const [key, overrides] of Object.entries(styleOverrides)) {
    if (logTypes[key]) {
      logTypes[key] = {
        ...logTypes[key],
        styles: { ...logTypes[key].styles, ...overrides } as StyleObject,
      };
    }
  }
};

// ── Tag style builder ───────────────────────────────────

const buildTagStyle = (styles: StyleObject): string => {
  const tagStyles: StyleObject = {
    ...styles,
    padding: "1px 5px",
    borderRadius: "3px",
    fontWeight: "bold",
    fontSize: "11px",
  };
  return convertStylesToString(tagStyles);
};

const RESET_STYLE = "color: inherit; font-weight: normal; font-size: 12px; background: none; padding: 0; border: none; border-radius: 0;";

// ── Logger Factory ──────────────────────────────────────

export function createLogger(userConfig: LoggerConfig = {}): LoggerInstance {
  let config = {
    isProduction: userConfig.isProduction ?? detectProduction(),
    qaParam: userConfig.qaParam ?? true,
    silent: userConfig.silent ?? false,
    prefix: userConfig.prefix,
    customTypes: userConfig.customTypes,
    styleOverrides: userConfig.styleOverrides,
  };

  // Build the log types map
  let logTypes: LogTypesMap = { ...DEFAULT_LOG_TYPES, ...config.customTypes };
  applyStyleOverrides(logTypes, config.styleOverrides);

  // ── Should log? ─────────────────────────────────────

  const shouldLog = (logConfig: LogTypeConfig): boolean => {
    if (config.silent) return false;
    if (config.isProduction && !logConfig.showInProduction) {
      if (hasQaParam(config.qaParam)) return true;
      return false;
    }
    return true;
  };

  // ── Core emit ───────────────────────────────────────

  const emitLog = (logType: string, args: any[]): void => {
    const logConfig = logTypes[logType];
    if (!logConfig || !shouldLog(logConfig)) return;

    const globalPrefix = config.prefix ? `[${config.prefix}]` : "";

    if (logType === "EVENT") {
      emitEvent(logConfig, args, globalPrefix);
      return;
    }

    const typePrefix = logConfig.prefixGenerator
      ? [logConfig.prefixGenerator(toText(args[0]))]
      : logConfig.prefix
        ? [logConfig.prefix]
        : [];

    const messageArgs = logConfig.prefixGenerator ? args.slice(1) : args;
    const { complexValues, textArgs } = splitArgs(messageArgs);

    // Build: [emoji] %c[TAG]%c [prefix] message
    const tagLabel = logConfig.label || logConfig.name.toUpperCase();
    const tagStyle = buildTagStyle(logConfig.styles);
    const prefixParts = [globalPrefix, ...typePrefix].filter(Boolean);

    if (complexValues.length > 0) {
      const text = [
        ...prefixParts,
        ...(textArgs.length ? textArgs : ["Data:"]),
      ].join(" ");

      console[logConfig.consoleMethod](
        `${logConfig.emoji} %c${tagLabel}%c ${text}`,
        tagStyle,
        RESET_STYLE,
        ...complexValues
      );
    } else {
      console[logConfig.consoleMethod](
        `${logConfig.emoji} %c${tagLabel}%c ${[...prefixParts, ...textArgs].join(" ")}`,
        tagStyle,
        RESET_STYLE
      );
    }
  };

  const emitEvent = (
    logConfig: LogTypeConfig,
    args: any[],
    globalPrefix: string
  ): void => {
    const lastArg = args[args.length - 1];
    const isLastArgColor =
      typeof lastArg === "string" &&
      (lastArg.startsWith("#") ||
        lastArg.startsWith("rgb(") ||
        lastArg.startsWith("rgba("));

    const color = isLastArgColor ? lastArg : null;
    const actualArgs = isLastArgColor ? args.slice(0, -1) : args;

    const provider = actualArgs.length > 0 ? toText(actualArgs[0]) : "unknown";
    const messageArgs = actualArgs.slice(1);

    const prefix = logConfig.prefixGenerator
      ? logConfig.prefixGenerator(provider)
      : `[${provider}]`;

    const styles = {
      ...logConfig.styles,
      ...(color ? { color } : {}),
    } as StyleObject;

    const tagStyle = buildTagStyle(styles);

    const { complexValues, textArgs } = splitArgs(messageArgs);

    const prefixParts = [globalPrefix, prefix].filter(Boolean);

    if (complexValues.length > 0) {
      const text = [
        ...prefixParts,
        ...(textArgs.length ? textArgs : ["Data:"]),
      ].join(" ");

      console[logConfig.consoleMethod](
        `${logConfig.emoji} %cEVENT%c ${text}`,
        tagStyle,
        RESET_STYLE,
        ...complexValues
      );
    } else {
      console[logConfig.consoleMethod](
        `${logConfig.emoji} %cEVENT%c ${[...prefixParts, ...textArgs].join(" ")}`,
        tagStyle,
        RESET_STYLE
      );
    }
  };

  // ── Public API ──────────────────────────────────────

  const createLogFn =
    (logType: string) =>
    (...args: any[]) =>
      emitLog(logType, args);

  const instance: any = {};

  for (const [key, typeConfig] of Object.entries(logTypes)) {
    instance[typeConfig.name] = createLogFn(key);
  }

  // Runtime reconfiguration
  instance.configure = (newConfig: Partial<LoggerConfig>) => {
    if (newConfig.isProduction !== undefined)
      config.isProduction = newConfig.isProduction;
    if (newConfig.qaParam !== undefined) config.qaParam = newConfig.qaParam;
    if (newConfig.silent !== undefined) config.silent = newConfig.silent;
    if (newConfig.prefix !== undefined) config.prefix = newConfig.prefix;

    if (newConfig.customTypes) {
      config.customTypes = {
        ...config.customTypes,
        ...newConfig.customTypes,
      };
      logTypes = { ...logTypes, ...newConfig.customTypes };
      for (const [key, typeConfig] of Object.entries(newConfig.customTypes)) {
        instance[typeConfig.name] = createLogFn(key);
      }
    }

    if (newConfig.styleOverrides) {
      config.styleOverrides = {
        ...config.styleOverrides,
        ...newConfig.styleOverrides,
      };
      applyStyleOverrides(logTypes, newConfig.styleOverrides);
    }
  };

  instance.getConfig = () => ({ ...config });

  return instance as LoggerInstance;
}
