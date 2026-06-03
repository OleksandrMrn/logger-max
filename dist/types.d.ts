export interface StyleObject {
    [key: string]: string | number;
}
export interface LogTypeConfig {
    name: string;
    emoji: string;
    consoleMethod: "log" | "warn" | "error";
    styles: StyleObject;
    showInProduction: boolean;
    /** Tag label shown in console. Falls back to name.toUpperCase() */
    label?: string;
    prefix?: string;
    prefixGenerator?: (provider: string) => string;
}
export interface LogTypesMap {
    [key: string]: LogTypeConfig;
}
export interface LoggerConfig {
    /** Is the app running in production? Default: auto-detect via NODE_ENV */
    isProduction?: boolean;
    /** Add custom log types */
    customTypes?: LogTypesMap;
    /** Override styles for existing log types */
    styleOverrides?: Record<string, Partial<StyleObject>>;
    /** Global prefix for all log messages */
    prefix?: string;
    /**
     * Enable a URL param to show all logs in production.
     * true => ?qa_log=true, string => ?custom_name=true,
     * object => ?name=value. Default: true.
     */
    qaParam?: boolean | string | {
        name: string;
        value?: string | boolean;
    };
    /** Completely disable all logging. Default: false */
    silent?: boolean;
}
export type LoggerFunction = (...args: any[]) => void;
export interface LoggerInstance {
    log: LoggerFunction;
    warn: LoggerFunction;
    info: LoggerFunction;
    warnInfo: LoggerFunction;
    specialInfo: LoggerFunction;
    abTest: LoggerFunction;
    event: LoggerFunction;
    devMode: LoggerFunction;
    error: LoggerFunction;
    critical: LoggerFunction;
    debug: LoggerFunction;
    /** Reconfigure the logger at runtime */
    configure: (config: Partial<LoggerConfig>) => void;
    /** Access the current config */
    getConfig: () => LoggerConfig;
    [key: string]: LoggerFunction | ((...args: any[]) => any);
}
