import cron from "node-cron";
import axios from "axios";
import { env } from "../../shared/config/env";
import { logger } from "../logger/logger";

/**
 * Render keep-alive (free tier: the service goes to sleep after ~15 minutes
 * without a request). Calls /health every 14 minutes.
 *
 * Known limitation: a sleeping service cannot wake itself up, so this cron
 * only keeps the server awake *while it is running*. An external uptime
 * monitor is needed to wake it after a cold start.
 */
export const startPingCron = (): void => {
  if (!env.keepAlive.enabled) {
    logger.info("Keep-alive disabled (KEEP_ALIVE_ENABLED).");
    return;
  }
  if (!env.keepAlive.url) {
    logger.warn(
      "Keep-alive enabled but SELF_URL / RENDER_EXTERNAL_URL is empty: no ping will be sent.",
    );
    return;
  }

  const target = `${env.keepAlive.url}/health`;
  cron.schedule(env.keepAlive.cron, async () => {
    try {
      await axios.get(target, { timeout: 20_000 });
      logger.info(`Keep-alive ping OK (${target})`);
    } catch (error) {
      logger.error("Keep-alive ping failed", error);
    }
  });
  logger.info(`Keep-alive scheduled (${env.keepAlive.cron}) → ${target}`);
};
