import { logger } from '../shared/utils/logger.js';
import { checkDeadlines } from './schedulers/deadline.scheduler.js';
import { runDataJudSync } from './schedulers/datajud.scheduler.js';

interface ScheduledJob {
  name: string;
  intervalMs: number;
  handler: () => Promise<void>;
  lastRun?: Date;
  isRunning: boolean;
}

class JobScheduler {
  private jobs: Map<string, ScheduledJob> = new Map();
  private intervals: Map<string, NodeJS.Timeout> = new Map();

  register(name: string, intervalMs: number, handler: () => Promise<void>) {
    this.jobs.set(name, {
      name,
      intervalMs,
      handler,
      isRunning: false,
    });

    logger.info({ name, intervalMs: Math.round(intervalMs / 1000 / 60) }, 'Scheduled job registered');
  }

  start() {
    this.jobs.forEach((job, name) => {
      const interval = setInterval(async () => {
        if (job.isRunning) {
          logger.debug({ name }, 'Job already running, skipping');
          return;
        }

        job.isRunning = true;
        job.lastRun = new Date();

        try {
          logger.info({ name }, 'Running scheduled job');
          await job.handler();
          logger.info({ name }, 'Scheduled job completed');
        } catch (error) {
          logger.error({ error, name }, 'Scheduled job failed');
        } finally {
          job.isRunning = false;
        }
      }, job.intervalMs);

      this.intervals.set(name, interval);
    });

    logger.info({ jobCount: this.jobs.size }, 'Job scheduler started');
  }

  stop() {
    this.intervals.forEach((interval, name) => {
      clearInterval(interval);
      logger.info({ name }, 'Scheduled job stopped');
    });

    this.intervals.clear();
  }

  getStatus() {
    const status: Record<string, any> = {};

    this.jobs.forEach((job, name) => {
      status[name] = {
        intervalMs: job.intervalMs,
        intervalMinutes: Math.round(job.intervalMs / 1000 / 60),
        lastRun: job.lastRun,
        isRunning: job.isRunning,
      };
    });

    return status;
  }

  async runNow(name: string): Promise<boolean> {
    const job = this.jobs.get(name);

    if (!job) {
      logger.warn({ name }, 'Job not found');
      return false;
    }

    if (job.isRunning) {
      logger.warn({ name }, 'Job already running');
      return false;
    }

    job.isRunning = true;
    job.lastRun = new Date();

    try {
      logger.info({ name }, 'Running job manually');
      await job.handler();
      logger.info({ name }, 'Manual job completed');
      return true;
    } catch (error) {
      logger.error({ error, name }, 'Manual job failed');
      return false;
    } finally {
      job.isRunning = false;
    }
  }
}

export const jobScheduler = new JobScheduler();

// Register default scheduled jobs
export function initializeScheduler() {
  // Check deadlines every hour
  jobScheduler.register('deadline-check', 60 * 60 * 1000, async () => {
    await checkDeadlines();
  });

  // Sync DataJud every 6 hours
  jobScheduler.register('datajud-sync', 6 * 60 * 60 * 1000, async () => {
    await runDataJudSync();
  });

  // Start the scheduler
  jobScheduler.start();

  logger.info('Job scheduler initialized with default jobs');
}
