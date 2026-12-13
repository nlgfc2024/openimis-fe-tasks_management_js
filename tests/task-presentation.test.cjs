const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const babel = require('@babel/core');

const root = path.resolve(__dirname, '..');
const defaultMessages = require('../src/translations/en.json');
// Product language packs override the module's neutral English defaults.
const messages = {
  ...defaultMessages,
  'tasksManagement.task.source.payroll': 'Approve a beneficiary payment batch',
  'tasksManagement.task.source.BeneficiaryService': 'Review a person’s Program enrolment',
  'tasksManagement.task.source.calcrule_attendance_grant.plan_approval': 'Approve beneficiary business plans and grant amounts',
};
const references = {
  'individual.route.individual': 'individuals/individual',
  'individual.route.group': 'groups/group',
  'socialProtection.route.benefitPlan': 'benefitPlans/benefitPlan',
  'socialProtection.route.benefitPackage': 'benefitPackage',
  'payroll.route.payroll': 'payrolls/payroll',
  'paymentCycle.route.paymentCycle': 'paymentCycles/paymentCycle',
};
const manager = { getRef: (key) => references[key], getContribs: () => [
  { taskSource: ['BeneficiaryService', 'calcrule_attendance_grant.plan_approval'] },
] };
const intl = { formatMessage: ({ id, defaultMessage }) => messages[id] || defaultMessage || id };
const core = {
  Searcher: () => null,
  Autocomplete: () => null,
  useHistory: () => ({}),
  useModulesManager: () => manager,
  useTranslations: () => ({ formatMessage: (key) => messages[`tasksManagement.${key}`] || key,
    formatMessageWithValues: (key) => key, formatDateTimeFromISO: (value) => value }),
  graphqlWithVariables: (operation, variables) => ({ operation, variables }),
  graphql: (operation) => operation,
  decodeId: (id) => Buffer.from(id, 'base64').toString().split(':')[1],
  formatGQLString: (value) => value,
};
const originalLoad = Module._load;
Module._load = function load(request, parent, isMain) {
  if (request === '@openimis/fe-core') return core;
  if (request === 'react-intl') return { useIntl: () => intl, injectIntl: (component) => component };
  if (request === 'react-redux') return { useDispatch: () => () => {}, useSelector: () => undefined };
  if (request === '@material-ui/core/styles') return {
    withTheme: (component) => component,
    withStyles: () => (component) => component,
  };
  if (request.startsWith('@material-ui/')) return () => null;
  if (request === 'lodash/debounce') return (callback) => callback;
  return originalLoad.call(this, request, parent, isMain);
};
const originalJS = require.extensions['.js'];
require.extensions['.js'] = function compile(module, filename) {
  if (filename.startsWith(path.join(root, 'src') + path.sep)) {
    const output = babel.transformSync(fs.readFileSync(filename, 'utf8'), {
      filename, babelrc: false, configFile: false,
      presets: [['@babel/preset-env', { targets: { node: 'current' } }], '@babel/preset-react'],
    });
    module._compile(output.code, filename);
  } else originalJS(module, filename);
};

const formatSource = require('../src/utils/formatTaskSource').default;
const recordRoute = require('../src/utils/taskRecordRoute').default;
const TaskSearcher = require('../src/components/TaskSearcher').default;
const TaskAllSearcher = require('../src/components/TaskAllSearcher').default;
const TaskHistorySearcher = require('../src/components/TaskHistorySearcher').default;
const TaskSourcePicker = require('../src/pickers/TaskSourcePicker').default;
const { formatTaskGroupGQL, fetchTaskRelatedRecords } = require('../src/actions');
const { TASK_AVAILABLE_SOURCES } = require('../src/constants');

Module._load = originalLoad;
require.extensions['.js'] = originalJS;

test('module defaults remain neutral while product language overrides are rendered', () => {
  assert.equal(defaultMessages['tasksManagement.task.source'], 'Source');
  assert.equal(defaultMessages['tasksManagement.task.entity'], 'Entity');
  assert.equal(defaultMessages['tasksManagement.TaskSourcePicker.label'], 'Task Sources');
  assert.equal(defaultMessages['tasksManagement.task.source.payroll'], 'Payroll');
  const defaultIntl = { formatMessage: ({ id, defaultMessage }) => defaultMessages[id] || defaultMessage };
  assert.equal(formatSource(defaultIntl, 'payroll'), 'Payroll');
  assert.equal(formatSource(intl, 'payroll'), 'Approve a beneficiary payment batch');
});

test('all 17 sources have readable descriptions, including dotted codes and unknown-source fallback', () => {
  assert.equal(TASK_AVAILABLE_SOURCES.length, 17);
  for (const source of TASK_AVAILABLE_SOURCES) {
    assert.notEqual(formatSource(intl, source), source);
    assert.ok(messages[`tasksManagement.task.source.${source}`]);
  }
  assert.equal(formatSource(intl, 'calcrule_attendance_grant.plan_approval'),
    'Approve beneficiary business plans and grant amounts');
  assert.equal(formatSource(intl, 'NewOptionalModuleService'), 'NewOptionalModuleService');
  assert.equal(formatSource(intl, null), '-');
});

test('all task list surfaces remove Type and keep headers, cells and widths aligned', () => {
  for (const Component of [TaskSearcher, TaskAllSearcher, TaskHistorySearcher]) {
    const element = Component({ rights: [191001], taskId: 'example' });
    const props = element.props;
    assert.ok(!props.headers().includes('task.type'));
    assert.equal(props.headers().length, props.itemFormatters().length);
    assert.equal(props.headers().length, props.columnWidths.length);
    assert.equal(props.sorts()[0], null);
    assert.equal(props.itemFormatters()[0]({ source: 'payroll' }), 'Approve a beneficiary payment batch');
  }
});

test('translated source options keep raw identifiers when task-group settings are saved', () => {
  const picker = TaskSourcePicker({ value: [], onChange() {} });
  const option = picker.props.options[0];
  assert.equal(picker.props.getOptionLabel(option), 'Review a person’s Program enrolment');
  assert.equal(option.name, 'BeneficiaryService');
  const payload = formatTaskGroupGQL({ taskSources: [option] });
  assert.ok(payload.includes('taskSources: ["BeneficiaryService"]'));
  assert.ok(!payload.includes('Review a person'));
});

test('beneficiary routes use both navigation identifiers and distinguish household enrolments', () => {
  const record = { kind: 'BENEFICIARY', id: 'raw-person-enrolment-uuid',
    navigationId: 'BeneficiaryRelayId=', benefitPlanNavigationId: 'ProgrammeRelayId=' };
  assert.equal(recordRoute(manager, record),
    '/benefitPlans/benefitPlan/ProgrammeRelayId%3D/benefitPackage/individual/BeneficiaryRelayId%3D');
  assert.ok(recordRoute(manager, { ...record, kind: 'GROUP_BENEFICIARY' }).includes('/group/'));
  assert.equal(recordRoute(manager, { ...record, benefitPlanNavigationId: null }), null);
  assert.equal(recordRoute(manager, { ...record, navigationId: null }), null);
  assert.equal(recordRoute({ getRef: () => undefined }, record), null);
  assert.equal(recordRoute(manager, { ...record, kind: 'UNSUPPORTED' }), null);
});

test('record tabs send exact raw record filters and preserve an empty household selection', () => {
  const props = TaskSearcher({ rights: [], relatedRecordKind: 'BENEFICIARY', relatedRecordId: 'uuid' }).props;
  assert.equal(props.defaultFilters.relatedRecordKind.filter, 'relatedRecordKind: "BENEFICIARY"');
  assert.equal(props.defaultFilters.relatedRecordId.filter, 'relatedRecordId: "uuid"');
  assert.equal(TaskSearcher({ rights: [], entityIds: [] }).props.defaultFilters.entityIds.filter, 'entityIds: []');
  const sources = TaskSearcher({ rights: [], contribution: { taskSource: ['A', 'B'] } }).props.defaultFilters;
  assert.equal(sources.sources.filter, 'sources: ["A", "B"]');
});

test('related-record pagination uses variables and does not overwrite task-list results', () => {
  const query = fetchTaskRelatedRecords('task-relay-id', 20, 20);
  assert.deepEqual(query.variables, { taskId: 'task-relay-id', offset: 20, limit: 20 });
  assert.ok(query.operation.includes('navigationId'));
  assert.ok(query.operation.includes('relatedRecords(offset: $offset, limit: $limit)'));
});
