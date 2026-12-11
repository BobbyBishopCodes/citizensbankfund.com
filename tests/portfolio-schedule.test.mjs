import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { parseDocument } from 'yaml';
import { shouldRefresh, shouldRefreshForecast } from '../scripts/portfolio/schedule.mjs';

test('macro refresh checks the candidate before replacing the committed snapshot', async () => {
  const action = parseDocument(await readFile(new URL('../.github/actions/refresh-macro/action.yml', import.meta.url), 'utf8'));
  assert.deepEqual(action.errors, []);
  const steps = action.toJS().runs.steps;
  const testModel = steps.findIndex(step => step.run?.includes('tests/var_irf_checks.R'));
  const refresh = steps.findIndex(step => step.run?.includes('scripts/refresh-macro.R'));
  assert.ok(testModel >= 0 && testModel < refresh);
  assert.ok(steps.every(step => !step['continue-on-error']));
  assert.deepEqual(steps.filter(step => step.env?.FRED_API_KEY).map(step => step.if),
    ["inputs.forecast-only == 'true'", "inputs.forecast-only != 'true'"]);
  assert.match(steps.at(-1).run, /macro-static\.mjs .*macro-candidate\.json\nmv .*macro-candidate\.json content\/macro\/snapshot\.json/);
  const snapshot = await readFile('content/macro/snapshot.json', 'utf8');
  const result = spawnSync(process.execPath, ['scripts/macro-static.mjs', '.local/macro-check', 'content/portfolio/holdings.json'], { encoding: 'utf8' });
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /Macro responses do not match/);
  assert.equal(await readFile('content/macro/snapshot.json', 'utf8'), snapshot);
});

test('scheduled window follows New York time in summer and winter, including closing quotes', () => {
  for (const [date, expected] of [
    ['2026-09-25T13:29:00Z', false], ['2026-09-25T13:30:00Z', true],
    ['2026-09-25T20:22:00Z', true], ['2026-09-25T20:30:00Z', false],
    ['2026-12-07T14:29:00Z', false], ['2026-12-07T14:30:00Z', true],
    ['2026-12-07T21:22:00Z', true], ['2026-12-07T21:30:00Z', false],
    ['2026-09-26T15:00:00Z', false], ['2026-09-27T15:00:00Z', false],
  ]) assert.equal(shouldRefresh('schedule', new Date(date)), expected, date);
  assert.equal(shouldRefresh('push', new Date('2026-09-26T03:00:00Z')), true);
  assert.equal(shouldRefresh('workflow_dispatch', new Date('2026-09-26T03:00:00Z')), true);
  assert.equal(shouldRefresh('pull_request'), false);
});

test('forecast refresh runs once per New York market day', () => {
  assert.equal(shouldRefreshForecast('schedule', '2026-10-23', new Date('2026-10-26T13:33:00Z')), true);
  assert.equal(shouldRefreshForecast('schedule', '2026-10-26', new Date('2026-10-26T14:03:00Z')), false);
  assert.equal(shouldRefreshForecast('schedule', '2026-12-04', new Date('2026-12-07T14:33:00Z')), true);
  assert.equal(shouldRefreshForecast('schedule', '2026-10-23', new Date('2026-10-24T14:03:00Z')), false);
  assert.equal(shouldRefreshForecast('push', '2026-10-23', new Date('2026-10-26T14:03:00Z')), false);
});

test('publishing requires successful market export and validation before deployment', async () => {
  const document = parseDocument(await readFile(new URL('../.github/workflows/publish-pages.yml', import.meta.url), 'utf8'));
  assert.deepEqual(document.errors, []);
  const workflow = document.toJS();
  assert.deepEqual(workflow.on.push.branches, ['main']);
  assert.equal(workflow.on.schedule[0].cron, '3,18,33,48 13-21 * * 1-5');
  assert.deepEqual(workflow.permissions, { contents: 'read' });
  assert.equal(workflow.jobs.deploy.needs, 'build');
  assert.equal(workflow.jobs.deploy.environment.name, 'github-pages');
  const steps = workflow.jobs.build.steps;
  const refreshCluster = steps.findIndex(step => step.run === 'python scripts/portfolio/fetch-cluster-analysis.py');
  const refreshModel = steps.findIndex(step => step.run === 'npm run model:refresh');
  const refreshMacro = steps.findIndex(step => step.uses === './.github/actions/refresh-macro');
  const buildSite = steps.findIndex(step => step.run === 'npm run build:preview');
  const checkCluster = steps.findIndex(step => step.run === 'node scripts/portfolio-static.mjs check-cluster');
  const market = steps.findIndex(step => step.run === 'node scripts/portfolio-static.mjs export market');
  const check = steps.findIndex(step => step.run === 'node scripts/check-pages-preview.mjs');
  const upload = steps.findIndex(step => step.uses?.startsWith('actions/upload-pages-artifact@'));
  assert.ok(market >= 0 && market < check && check < upload);
  assert.ok(refreshCluster >= 0 && refreshCluster < checkCluster && checkCluster < market);
  assert.ok(refreshModel >= 0 && refreshModel < buildSite && buildSite < market);
  assert.ok(refreshMacro >= 0 && refreshMacro < buildSite);
  assert.equal(steps[refreshMacro]['continue-on-error'], true);
  assert.equal(steps[refreshMacro].with['forecast-only'], "${{ github.event_name == 'schedule' }}");
  assert.ok(steps.some(step => step.if === "steps.macro-refresh.outcome == 'failure'"));
  for (const i of [market, check, upload]) assert.notEqual(steps[i]['continue-on-error'], true);
  assert.equal(workflow.jobs.schedule.outputs.forecast, '${{ steps.window.outputs.forecast }}');
  assert.notEqual(steps[refreshModel]['continue-on-error'], true);
  assert.ok(steps.some(step => step.run?.includes('git add') && step.run.includes('content/portfolio/black-litterman-history.json')));
  assert.notEqual(steps[refreshCluster]['continue-on-error'], true);
  assert.notEqual(steps[checkCluster]['continue-on-error'], true);
  assert.deepEqual(steps.filter(step => step.env?.FINNHUB_API_KEY).map(step => step.run), ['node scripts/portfolio-static.mjs export market', 'node scripts/check-pages-preview.mjs']);
  assert.deepEqual(steps.filter(step => step.with?.['fred-key']).map(step => step.id), ['macro-refresh']);
  assert.equal(steps.find(step => step.id === 'risk-history')['continue-on-error'], true);
  assert.deepEqual(workflow.jobs.build.permissions, { contents: 'write' });
  assert.equal(steps[upload].with.path, '.local/pages-preview');
});
