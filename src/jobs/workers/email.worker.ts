import { logger } from '../../shared/utils/logger.js';
import { emailService } from '../../shared/utils/email.js';

interface EmailJobData {
  template: string;
  to: string;
  data: Record<string, string>;
}

// Simple in-memory queue for development
// In production, this would use BullMQ with Redis
class EmailQueue {
  private queue: EmailJobData[] = [];
  private processing = false;

  async add(job: EmailJobData): Promise<void> {
    this.queue.push(job);
    logger.debug({ queueSize: this.queue.length }, 'Email job added to queue');

    if (!this.processing) {
      this.process();
    }
  }

  private async process(): Promise<void> {
    this.processing = true;

    while (this.queue.length > 0) {
      const job = this.queue.shift();

      if (job) {
        try {
          await emailService.sendTemplate(job.template, job.to, job.data);
          logger.info({ to: job.to, template: job.template }, 'Email sent successfully');
        } catch (error) {
          logger.error({ error, to: job.to, template: job.template }, 'Failed to send email');
        }
      }
    }

    this.processing = false;
  }

  getSize(): number {
    return this.queue.length;
  }
}

export const emailQueue = new EmailQueue();
