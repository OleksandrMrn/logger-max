export { createLogger } from "./logger";
export type {
  LoggerConfig,
  LoggerInstance,
  LoggerFunction,
  LogTypeConfig,
  LogTypesMap,
  StyleObject,
} from "./types";
export { DEFAULT_LOG_TYPES, BASE_STYLES } from "./defaults";

// ── Convenience: lazy default instance ──────────────────
import { createLogger } from "./logger";

let _defaultInstance: ReturnType<typeof createLogger> | null = null;

/**
 * Default logger instance (created lazily on first access).
 * For custom setup, use `createLogger(config)` instead.
 *
 * @example
 * import logger from 'logger-max';
 * logger.info('Hello world');
 */
const logger = new Proxy({} as ReturnType<typeof createLogger>, {
  get(_target, prop: string) {
    if (!_defaultInstance) {
      _defaultInstance = createLogger();
    }
    return (_defaultInstance as any)[prop];
  },
});

export default logger;
