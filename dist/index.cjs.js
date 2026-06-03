'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

const BASE_STYLES = {
    REGULAR: {
        fontSize: "12px",
    },
    BOLD: {
        fontSize: "12px",
        fontWeight: "bold",
    },
    LARGE_BOLD: {
        fontSize: "14px",
        fontWeight: "bold",
    },
    PADDING: {
        padding: "2px 4px",
    },
    LARGE_PADDING: {
        padding: "3px 6px",
    },
    ROUNDED: {
        borderRadius: "3px",
    },
};
const DEFAULT_LOG_TYPES = {
    LOG: {
        name: "log",
        emoji: "\u{1f4dd}",
        consoleMethod: "log",
        styles: {
            color: "#2E4057",
            ...BASE_STYLES.REGULAR,
        },
        showInProduction: false,
        label: "LOG",
    },
    WARN: {
        name: "warn",
        emoji: "\u26a0\ufe0f",
        consoleMethod: "warn",
        styles: {
            color: "#cf8704",
            backgroundColor: "#FFF3E0",
            ...BASE_STYLES.BOLD,
            ...BASE_STYLES.PADDING,
            ...BASE_STYLES.ROUNDED,
        },
        showInProduction: false,
        label: "WARN",
    },
    INFO: {
        name: "info",
        emoji: "\u2139\ufe0f",
        consoleMethod: "log",
        styles: {
            color: "#0066cc",
            backgroundColor: "#e6f3ff",
            ...BASE_STYLES.BOLD,
            ...BASE_STYLES.PADDING,
            ...BASE_STYLES.ROUNDED,
        },
        showInProduction: false,
        label: "INFO",
    },
    INFO_WARN: {
        name: "warnInfo",
        emoji: "\u2139\ufe0f",
        consoleMethod: "warn",
        styles: {
            color: "#b87802",
            backgroundColor: "#FFF3E0",
            ...BASE_STYLES.BOLD,
            ...BASE_STYLES.PADDING,
            ...BASE_STYLES.ROUNDED,
        },
        showInProduction: false,
        label: "WARN",
    },
    SPECIAL_INFO: {
        name: "specialInfo",
        emoji: "\u{1f50d}",
        consoleMethod: "log",
        styles: {
            color: "rgb(12,137,12)",
            backgroundColor: "#F0FFF0",
            border: "1px solid #32CD32",
            ...BASE_STYLES.BOLD,
            ...BASE_STYLES.PADDING,
            ...BASE_STYLES.ROUNDED,
        },
        showInProduction: false,
        label: "INFO",
    },
    AB_TEST: {
        name: "abTest",
        emoji: "\u{1f3af}",
        consoleMethod: "log",
        styles: {
            color: "#038f1a",
            backgroundColor: "#e6f3ff",
            ...BASE_STYLES.BOLD,
            ...BASE_STYLES.PADDING,
            ...BASE_STYLES.ROUNDED,
        },
        showInProduction: true,
        label: "AB",
    },
    EVENT: {
        name: "event",
        emoji: "",
        consoleMethod: "log",
        styles: {
            color: "#054741",
            backgroundColor: "inherit",
            ...BASE_STYLES.BOLD,
            ...BASE_STYLES.PADDING,
            ...BASE_STYLES.ROUNDED,
        },
        showInProduction: false,
        label: "EVENT",
        prefixGenerator: (provider) => `[EVENT:${provider}]`,
    },
    DEV_MODE: {
        name: "devMode",
        emoji: "\u{1f6a7}",
        consoleMethod: "log",
        styles: {
            color: "#D32F2F",
            backgroundColor: "#FFEBEE",
            ...BASE_STYLES.BOLD,
            ...BASE_STYLES.PADDING,
            ...BASE_STYLES.ROUNDED,
        },
        showInProduction: false,
        label: "DEV",
    },
    ERROR: {
        name: "error",
        emoji: "\u274c",
        consoleMethod: "error",
        styles: {
            color: "#D32F2F",
            backgroundColor: "#FFEBEE",
            ...BASE_STYLES.BOLD,
            ...BASE_STYLES.PADDING,
            ...BASE_STYLES.ROUNDED,
        },
        showInProduction: true,
        label: "ERROR",
    },
    CRITICAL: {
        name: "critical",
        emoji: "\u{1f6a8}",
        consoleMethod: "error",
        styles: {
            color: "white",
            backgroundColor: "#D32F2F",
            ...BASE_STYLES.LARGE_BOLD,
            ...BASE_STYLES.LARGE_PADDING,
            ...BASE_STYLES.ROUNDED,
        },
        showInProduction: true,
        label: "CRITICAL",
        prefix: "[CRITICAL]",
    },
    DEBUG: {
        name: "debug",
        emoji: "\u{1f41b}",
        consoleMethod: "log",
        styles: {
            color: "#7B1FA2",
            backgroundColor: "#F3E5F5",
            ...BASE_STYLES.BOLD,
            ...BASE_STYLES.PADDING,
            ...BASE_STYLES.ROUNDED,
        },
        showInProduction: false,
        label: "DEBUG",
    },
};

// ── Helpers ─────────────────────────────────────────────
const DEFAULT_QA_PARAM_NAME = "qa_log";
const DEFAULT_QA_PARAM_VALUE = "true";
const convertStylesToString = (styles) => Object.entries(styles)
    .map(([key, value]) => `${key.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`)}: ${value};`)
    .join(" ");
const detectProduction = () => {
    var _a;
    try {
        return (typeof process !== "undefined" &&
            ((_a = process.env) === null || _a === void 0 ? void 0 : _a.NODE_ENV) === "production");
    }
    catch (_b) {
        return false;
    }
};
const hasQaParam = (qaParam) => {
    if (!qaParam)
        return false;
    if (typeof window === "undefined")
        return false;
    try {
        const params = new URLSearchParams(window.location.search);
        const name = typeof qaParam === "string"
            ? qaParam
            : typeof qaParam === "object"
                ? qaParam.name
                : DEFAULT_QA_PARAM_NAME;
        const value = typeof qaParam === "object" && qaParam.value !== undefined
            ? String(qaParam.value)
            : DEFAULT_QA_PARAM_VALUE;
        return params.get(name) === value;
    }
    catch (_a) {
        return false;
    }
};
const isInspectableValue = (value) => value !== null && (typeof value === "object" || typeof value === "function");
const toText = (value) => {
    if (typeof value === "string")
        return value;
    if (typeof value === "symbol")
        return value.toString();
    if (value === null)
        return "null";
    if (value === undefined)
        return "undefined";
    return String(value);
};
const splitArgs = (args) => ({
    complexValues: args.filter(isInspectableValue),
    textArgs: args.filter((arg) => !isInspectableValue(arg)).map(toText),
});
const applyStyleOverrides = (logTypes, styleOverrides) => {
    if (!styleOverrides)
        return;
    for (const [key, overrides] of Object.entries(styleOverrides)) {
        if (logTypes[key]) {
            logTypes[key] = {
                ...logTypes[key],
                styles: { ...logTypes[key].styles, ...overrides },
            };
        }
    }
};
// ── Tag style builder ───────────────────────────────────
const buildTagStyle = (styles) => {
    const tagStyles = {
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
function createLogger(userConfig = {}) {
    var _a, _b, _c;
    let config = {
        isProduction: (_a = userConfig.isProduction) !== null && _a !== void 0 ? _a : detectProduction(),
        qaParam: (_b = userConfig.qaParam) !== null && _b !== void 0 ? _b : true,
        silent: (_c = userConfig.silent) !== null && _c !== void 0 ? _c : false,
        prefix: userConfig.prefix,
        customTypes: userConfig.customTypes,
        styleOverrides: userConfig.styleOverrides,
    };
    // Build the log types map
    let logTypes = { ...DEFAULT_LOG_TYPES, ...config.customTypes };
    applyStyleOverrides(logTypes, config.styleOverrides);
    // ── Should log? ─────────────────────────────────────
    const shouldLog = (logConfig) => {
        if (config.silent)
            return false;
        if (config.isProduction && !logConfig.showInProduction) {
            if (hasQaParam(config.qaParam))
                return true;
            return false;
        }
        return true;
    };
    // ── Core emit ───────────────────────────────────────
    const emitLog = (logType, args) => {
        const logConfig = logTypes[logType];
        if (!logConfig || !shouldLog(logConfig))
            return;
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
            console[logConfig.consoleMethod](`${logConfig.emoji} %c${tagLabel}%c ${text}`, tagStyle, RESET_STYLE, ...complexValues);
        }
        else {
            console[logConfig.consoleMethod](`${logConfig.emoji} %c${tagLabel}%c ${[...prefixParts, ...textArgs].join(" ")}`, tagStyle, RESET_STYLE);
        }
    };
    const emitEvent = (logConfig, args, globalPrefix) => {
        const lastArg = args[args.length - 1];
        const isLastArgColor = typeof lastArg === "string" &&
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
        };
        const tagStyle = buildTagStyle(styles);
        const { complexValues, textArgs } = splitArgs(messageArgs);
        const prefixParts = [globalPrefix, prefix].filter(Boolean);
        if (complexValues.length > 0) {
            const text = [
                ...prefixParts,
                ...(textArgs.length ? textArgs : ["Data:"]),
            ].join(" ");
            console[logConfig.consoleMethod](`${logConfig.emoji} %cEVENT%c ${text}`, tagStyle, RESET_STYLE, ...complexValues);
        }
        else {
            console[logConfig.consoleMethod](`${logConfig.emoji} %cEVENT%c ${[...prefixParts, ...textArgs].join(" ")}`, tagStyle, RESET_STYLE);
        }
    };
    // ── Public API ──────────────────────────────────────
    const createLogFn = (logType) => (...args) => emitLog(logType, args);
    const instance = {};
    for (const [key, typeConfig] of Object.entries(logTypes)) {
        instance[typeConfig.name] = createLogFn(key);
    }
    // Runtime reconfiguration
    instance.configure = (newConfig) => {
        if (newConfig.isProduction !== undefined)
            config.isProduction = newConfig.isProduction;
        if (newConfig.qaParam !== undefined)
            config.qaParam = newConfig.qaParam;
        if (newConfig.silent !== undefined)
            config.silent = newConfig.silent;
        if (newConfig.prefix !== undefined)
            config.prefix = newConfig.prefix;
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
    return instance;
}

let _defaultInstance = null;
/**
 * Default logger instance (created lazily on first access).
 * For custom setup, use `createLogger(config)` instead.
 *
 * @example
 * import logger from 'logger-max';
 * logger.info('Hello world');
 */
const logger = new Proxy({}, {
    get(_target, prop) {
        if (!_defaultInstance) {
            _defaultInstance = createLogger();
        }
        return _defaultInstance[prop];
    },
});

exports.BASE_STYLES = BASE_STYLES;
exports.DEFAULT_LOG_TYPES = DEFAULT_LOG_TYPES;
exports.createLogger = createLogger;
exports.default = logger;
