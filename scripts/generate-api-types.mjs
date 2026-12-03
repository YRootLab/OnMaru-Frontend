import { spawnSync } from 'node:child_process';

const canonicalJourneyContract = 'https://raw.githubusercontent.com/YRootLab/OnMaru-backend/8ee0c77b/docs/contracts/openapi/journey.openapi.yaml';
const source = process.env.ONMARU_OPENAPI_TYPES_URL || canonicalJourneyContract;
const result = spawnSync('openapi-typescript', [source, '-o', './src/types/api.generated.d.ts'], { stdio: 'inherit', shell: process.platform === 'win32' });
if (result.error) throw result.error;
process.exit(result.status ?? 1);
