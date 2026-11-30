import { performance } from 'node:perf_hooks';

const endpoint = 'http://127.0.0.1:3000/v1/courses';
const requestLimit = 12;
const concurrencyLimit = 2;
const requestTimeoutMs = 5_000;
const results = new Array(requestLimit);
let nextRequest = 0;

async function worker() {
  while (nextRequest < requestLimit) {
    const requestIndex = nextRequest++;
    const startedAt = performance.now();

    try {
      const response = await fetch(endpoint, {
        signal: AbortSignal.timeout(requestTimeoutMs),
      });
      await response.arrayBuffer();
      results[requestIndex] = {
        status: response.status,
        latencyMs: performance.now() - startedAt,
      };
    } catch (error) {
      results[requestIndex] = {
        error: error instanceof Error ? error.message : String(error),
        latencyMs: performance.now() - startedAt,
      };
    }
  }
}

const startedAt = performance.now();
await Promise.all(
  Array.from({ length: concurrencyLimit }, () => worker()),
);
const elapsedMs = performance.now() - startedAt;
const latencies = results.map(({ latencyMs }) => latencyMs).sort((a, b) => a - b);
const statusCounts = {};

for (const result of results) {
  if (result.status !== undefined) {
    statusCounts[result.status] = (statusCounts[result.status] ?? 0) + 1;
  }
}

const failures = results.filter(
  ({ status }) => status === undefined || status < 200 || status >= 300,
);
const percentile95Index = Math.ceil(latencies.length * 0.95) - 1;

console.log(
  JSON.stringify(
    {
      target: endpoint,
      requests: requestLimit,
      concurrency: concurrencyLimit,
      elapsedMs: Number(elapsedMs.toFixed(2)),
      responsesByStatus: statusCounts,
      failures: failures.length,
      latencyMs: {
        min: Number(latencies[0].toFixed(2)),
        average: Number(
          (latencies.reduce((sum, latency) => sum + latency, 0) /
            latencies.length).toFixed(2),
        ),
        p95: Number(latencies[percentile95Index].toFixed(2)),
        max: Number(latencies.at(-1).toFixed(2)),
      },
      errors: failures.map(({ status, error }) => ({ status, error })),
    },
    null,
    2,
  ),
);

if (failures.length > 0) {
  process.exitCode = 1;
}
