import { env } from '../config/env.js';
import { logger } from '../shared/utils/logger.js';

// Simple in-memory job queue for development
// In production, replace with BullMQ + Redis

interface Job {
  id: string;
  type: string;
  data: any;
  createdAt: Date;
  processedAt?: Date;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  error?: string;
}

type JobHandler = (data: any) => Promise<void>;

class JobQueue {
  private queues: Map<string, Job[]> = new Map();
  private handlers: Map<string, JobHandler> = new Map();
  private processing: Map<string, boolean> = new Map();
  private jobCounter = 0;

  registerHandler(jobType: string, handler: JobHandler) {
    this.handlers.set(jobType, handler);
    logger.info({ jobType }, 'Job handler registered');
  }

  async add(jobType: string, data: any, options?: { delay?: number }): Promise<string> {
    const jobId = `job_${++this.jobCounter}_${Date.now()}`;

    if (!this.queues.has(jobType)) {
      this.queues.set(jobType, []);
    }

    const job: Job = {
      id: jobId,
      type: jobType,
      data,
      createdAt: new Date(),
      status: 'pending',
    };

    this.queues.get(jobType)!.push(job);

    logger.debug({ jobId, jobType, queueSize: this.queues.get(jobType)!.length }, 'Job added to queue');

    // Process after delay if specified
    if (options?.delay) {
      setTimeout(() => this.processQueue(jobType), options.delay);
    } else {
      // Process immediately
      this.processQueue(jobType);
    }

    return jobId;
  }

  private async processQueue(jobType: string) {
    if (this.processing.get(jobType)) {
      return;
    }

    this.processing.set(jobType, true);

    const queue = this.queues.get(jobType);
    if (!queue || queue.length === 0) {
      this.processing.set(jobType, false);
      return;
    }

    const handler = this.handlers.get(jobType);
    if (!handler) {
      logger.warn({ jobType }, 'No handler registered for job type');
      this.processing.set(jobType, false);
      return;
    }

    while (queue.length > 0) {
      const job = queue.shift();

      if (job) {
        job.status = 'processing';

        try {
          await handler(job.data);
          job.status = 'completed';
          job.processedAt = new Date();
          logger.info({ jobId: job.id, jobType }, 'Job completed successfully');
        } catch (error: any) {
          job.status = 'failed';
          job.error = error.message;
          job.processedAt = new Date();
          logger.error({ jobId: job.id, jobType, error: error.message }, 'Job failed');
        }
      }
    }

    this.processing.set(jobType, false);
  }

  getStats() {
    const stats: Record<string, { pending: number; processing: boolean }> = {};

    this.queues.forEach((queue, jobType) => {
      stats[jobType] = {
        pending: queue.length,
        processing: this.processing.get(jobType) || false,
      };
    });

    return stats;
  }
}

export const jobQueue = new JobQueue();
