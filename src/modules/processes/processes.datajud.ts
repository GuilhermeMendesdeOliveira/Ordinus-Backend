import { env } from '../../config/env.js';
import { logger } from '../../shared/utils/logger.js';
import { ProcessMovement, Process } from '../../database/models/index.js';
import { v4 as uuidv4 } from 'uuid';

interface DatajudMovement {
  dataHora: string;
  texto: string;
  complementosTabelados?: Array<{
    codigo: string;
    descricao: string;
    valor: string;
  }>;
}

interface DatajudResponse {
  hits: {
    hits: Array<{
      _source: {
        numeroProcesso: string;
        movimentos: DatajudMovement[];
        tribunal: string;
        grau: string;
      };
    }>;
  };
}

export async function syncDataJud(processId: string): Promise<{ synced: number; errors: number }> {
  const process = await Process.findByPk(processId);

  if (!process) {
    throw new Error(`Processo ${processId} não encontrado`);
  }

  if (!env.DATAJUD_API_URL || !env.DATAJUD_API_KEY) {
    logger.warn('DataJud API not configured, skipping sync');
    return { synced: 0, errors: 0 };
  }

  try {
    const response = await fetch(`${env.DATAJUD_API_URL}/api_publica_trf3/_search`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `API_KEY ${env.DATAJUD_API_KEY}`,
      },
      body: JSON.stringify({
        query: {
          match: {
            numeroProcesso: process.process_number,
          },
        },
      }),
    });

    if (!response.ok) {
      throw new Error(`DataJud API error: ${response.status}`);
    }

    const data = (await response.json()) as DatajudResponse;

    if (!data.hits?.hits?.length) {
      logger.info({ processId }, 'No DataJud results found');
      return { synced: 0, errors: 0 };
    }

    const source = data.hits.hits[0]._source;
    let synced = 0;
    let errors = 0;

    for (const mov of source.movimentos) {
      try {
        const datajudId = `${process.process_number}_${mov.dataHora}`;

        // Check if movement already exists
        const existing = await ProcessMovement.findOne({
          where: { datajud_id: datajudId },
        });

        if (existing) {
          continue;
        }

        await ProcessMovement.create({
          id: uuidv4(),
          process_id: processId,
          date: new Date(mov.dataHora),
          title: mov.texto.substring(0, 255),
          description: mov.complementosTabelados
            ? mov.complementosTabelados.map((c) => `${c.descricao}: ${c.valor}`).join('\n')
            : undefined,
          source: 'datajud',
          datajud_id: datajudId,
        });

        synced++;
      } catch (err) {
        errors++;
        logger.error({ err, processId, movement: mov }, 'Failed to sync DataJud movement');
      }
    }

    // Update last sync timestamp
    await process.update({ datajud_last_sync: new Date() });

    logger.info({ processId, synced, errors }, 'DataJud sync completed');

    return { synced, errors };
  } catch (error) {
    logger.error({ error, processId }, 'DataJud sync failed');
    throw error;
  }
}

export async function syncAllActiveProcesses(): Promise<{
  totalProcesses: number;
  totalSynced: number;
  totalErrors: number;
}> {
  const processes = await Process.findAll({
    where: {
      status: ['em_andamento', 'aguardando', 'prazo_critico'],
    },
    attributes: ['id'],
  });

  let totalSynced = 0;
  let totalErrors = 0;

  for (const process of processes) {
    try {
      const result = await syncDataJud(process.id);
      totalSynced += result.synced;
      totalErrors += result.errors;
    } catch {
      totalErrors++;
    }
  }

  return {
    totalProcesses: processes.length,
    totalSynced,
    totalErrors,
  };
}
