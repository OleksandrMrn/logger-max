export { createLogger } from "./logger";
export type { LoggerConfig, LoggerInstance, LoggerFunction, LogTypeConfig, LogTypesMap, StyleObject, } from "./types";
export { DEFAULT_LOG_TYPES, BASE_STYLES } from "./defaults";
/**
 * Default logger instance (created lazily on first access).
 * For custom setup, use `createLogger(config)` instead.
 *
 * @example
 * import logger from 'logger-max';
 * logger.info('Hello world');
 */
declare const logger: import("./types").LoggerInstance;
export default logger;
