import { logger } from '../../shared/utils/logger.js';
import { syncAllActiveProcesses } from '../../modules/processes/processes.datajud.js';

export async function runDataJudSync(): Promise<{
  totalProcesses: number;
  totalSynced: number;
  totalErrors: number;
}> {
  logger.info('Starting DataJud sync for all active processes...');

  try {
    const result = await syncAllActiveProcesses();

    logger.info(
      {
        totalProcesses: result.totalProcesses,
        totalSynced: result.totalSynced,
        totalErrors: result.totalErrors,
      },
      'DataJud sync completed'
    );

    return result;
  } catch (error) {
    logger.error({ error }, 'DataJud sync failed');
    throw error;
  }
}
