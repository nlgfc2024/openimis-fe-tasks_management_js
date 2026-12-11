export const TASKS_MANAGEMENT_MAIN_MENU_CONTRIBUTION_KEY = 'tasksManagement.MainMenu';
export const MODULE_NAME = 'tasksManagement';

export const DEFAULT_DEBOUNCE_TIME = 500;
export const DEFAULT_PAGE_SIZE = 10;
export const EMPTY_STRING = '';
export const HYPHEN = '-';
export const ROWS_PER_PAGE_OPTIONS = [10, 20, 50, 100];
export const CONTAINS_LOOKUP = 'Icontains';

export const TASK_STATUS = {
  RECEIVED: 'RECEIVED',
  ACCEPTED: 'ACCEPTED',
  COMPLETED: 'COMPLETED',
  FAILED: 'FAILED',
};

export const GROUP_RESOLVE_POLICY = {
  ALL: 'ALL',
  ANY: 'ANY',
  N: 'N',
};

export const TASK_COLUMNS = {
  SOURCE: 'source',
  TYPE: 'type',
  ENTITY: 'entity',
  ASSIGNEE: 'assignee',
  BUSINESS_STATUS: 'businessStatus',
  STATUS: 'status',
};

export const TASK_PREVIEW_COLUMNS = [
  TASK_COLUMNS.SOURCE,
  TASK_COLUMNS.TYPE,
  TASK_COLUMNS.ENTITY,
  TASK_COLUMNS.ASSIGNEE,
  TASK_COLUMNS.BUSINESS_STATUS,
  TASK_COLUMNS.STATUS,
];

export const TASK_STATUS_LIST = [
  TASK_STATUS.RECEIVED, TASK_STATUS.ACCEPTED, TASK_STATUS.COMPLETED, TASK_STATUS.FAILED];

export const GROUP_RESOLVE_POLICY_LIST = [GROUP_RESOLVE_POLICY.ALL, GROUP_RESOLVE_POLICY.ANY, GROUP_RESOLVE_POLICY.N];

export const RIGHT_TASKS_MANAGEMENT_SEARCH = 191001;
export const RIGHT_TASKS_MANAGEMENT_SEARCH_ALL = 191005;

export const TASKS_MANAGEMENT_ROUTE_GROUPS_GROUP = 'tasksManagement.route.group';
export const TASKS_MANAGEMENT_ROUTE_GROUPS = 'tasks/groups';

export const TASK_GROUP_SEARCH = 190001;
export const TASK_GROUP_CREATE = 190002;
export const TASK_GROUP_UPDATE = 190003;
export const TASK_GROUP_DELETE = 190004;

export const TASK_UPDATE = 191003;

export const RIGHT_TASK_EXECUTIONER_GROUPS = 190001;

export const TASK_CONTRIBUTION_KEY = 'tasksManagement.tasks';

export const APPROVED = 'APPROVED';
export const FAILED = 'FAILED';

export const DOT = '.';

export const TASK_ROUTE = 'tasksManagement.route.task';

export const TASK_AVAILABLE_SOURCES = [
  'IndividualService',
  'GroupIndividualService',
  'CreateGroupAndMoveIndividualService',
  'import_group_valid_items',
  'import_valid_items',
  'BeneficiaryService',
  'CreateDeduplicationReviewTasksService',
  'appraisal',
  'BenefitPlanService',
  'calcrule_attendance_grant.plan_approval',
  'calcrule_social_protection',
  'PaymentCycleService',
  'payroll',
  'CreateDeduplicationPaymentReviewTasksService',
  'payroll_reconciliation',
  'payroll_reject',
  'payroll_delete'
];

export const TASK_AVAILABLE_TYPES = [
  'create',
  'update',
  'calculate',
  'import_valid_items',
  'accept_payroll',
  'payroll_reconciliation',
  'payroll_reject',
  'payroll_delete',
];
