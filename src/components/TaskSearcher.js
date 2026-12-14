import React from 'react';
import { useIntl } from 'react-intl';
import { useDispatch, useSelector } from 'react-redux';
import {
  Searcher,
  useHistory,
  historyPush,
  useModulesManager,
  useTranslations,
} from '@openimis/fe-core';
import { IconButton, Tooltip } from '@material-ui/core';
import VisibilityIcon from '@material-ui/icons/Visibility';
import {
  RIGHT_TASKS_MANAGEMENT_SEARCH, DEFAULT_PAGE_SIZE, ROWS_PER_PAGE_OPTIONS, TASK_STATUS, TASK_ROUTE,
} from '../constants';
import TaskFilter from './TaskFilter';
import { fetchTasks } from '../actions';
import formatTaskSource from '../utils/formatTaskSource';
import TaskRecordLink from './TaskRecordLink';

function TaskSearcher({
  rights = [], contribution, entityId, entityIds, relatedRecordKind, relatedRecordId, showFilters = true,
}) {
  const intl = useIntl();
  const history = useHistory();
  const modulesManager = useModulesManager();
  const dispatch = useDispatch();
  const {
    formatMessage,
    formatMessageWithValues,
    formatDateTimeFromISO,
  } = useTranslations('tasksManagement', modulesManager);

  const fetchingTasks = useSelector((state) => state?.tasksManagement?.fetchingTasks);
  const fetchedTasks = useSelector((state) => state?.tasksManagement?.fetchedTasks);
  const errorTasks = useSelector((state) => state?.tasksManagement?.errorTasks);
  const tasks = useSelector((state) => state?.tasksManagement?.tasks);
  const tasksPageInfo = useSelector((state) => state?.tasksManagement?.tasksPageInfo);
  const tasksTotalCount = useSelector((state) => state?.tasksManagement?.tasksTotalCount);

  const openTask = (task, newTab = false) => historyPush(
    modulesManager,
    history,
    TASK_ROUTE,
    [task?.id],
    newTab,
  );

  const onDoubleClick = (task) => openTask(task);
  const fetch = (params) => dispatch(fetchTasks(modulesManager, params));

  const rowIdentifier = (task) => task.id;

  const isRowDisabled = (_, task) => task.status !== TASK_STATUS.ACCEPTED;
  const canViewTasks = rights.includes(RIGHT_TASKS_MANAGEMENT_SEARCH);

  const headers = () => {
    const headers = [
      'task.source',
      'task.entity',
      'task.assignee',
      'task.dateCreated',
      'task.status',
    ];
    if (canViewTasks) {
      headers.push('emptyLabel');
    }
    return headers;
  };

  const sorts = () => [
    null,
    null,
    ['task_group__code', true],
    ['date_created', true],
    ['status', true],
  ];

  const itemFormatters = () => [
    (task) => formatTaskSource(intl, task.source),
    (task) => <TaskRecordLink task={task} />,
    (task) => task?.taskGroup?.code,
    (task) => formatDateTimeFromISO(task?.dateCreated),
    (task) => task.status,
    ...(canViewTasks ? [(task) => (
      <Tooltip title={formatMessage('viewDetailsButton.tooltip')}>
        <IconButton
          onClick={() => openTask(task)}
        >
          <VisibilityIcon />
        </IconButton>
      </Tooltip>
    )] : []),
  ];

  const defaultFilters = () => {
    const filters = {
      isDeleted: {
        value: false,
        filter: 'isDeleted: false',
      },
    };
    if (contribution?.taskSource?.length === 1) {
      filters.source = {
        value: contribution.taskSource[0],
        filter: `source: "${contribution.taskSource[0]}"`,
      };
    }
    if (contribution?.taskSource?.length > 1) {
      filters.sources = {
        value: contribution.taskSource,
        filter: `sources: [${contribution.taskSource.map((source) => `"${source}"`).join(', ')}]`,
      };
    }
    if (entityId) {
      filters.entityId = {
        value: entityId,
        filter: `entityId: "${entityId}"`,
      };
    }
    if (entityIds) {
      filters.entityIds = {
        value: entityIds,
        filter: `entityIds: [${entityIds.map((id) => `"${id}"`)}]`,
      };
    }
    if (relatedRecordKind && relatedRecordId) {
      filters.relatedRecordKind = {
        value: relatedRecordKind,
        filter: `relatedRecordKind: "${relatedRecordKind}"`,
      };
      filters.relatedRecordId = {
        value: relatedRecordId,
        filter: `relatedRecordId: "${relatedRecordId}"`,
      };
    }
    return filters;
  };

  const taskFilter = (props) => (
    <TaskFilter
      intl={props.intl}
      classes={props.classes}
      filters={props.filters}
      onChangeFilters={props.onChangeFilters}
    />
  );

  return (
    <Searcher
      module="tasksManagement"
      FilterPane={showFilters && taskFilter}
      fetch={fetch}
      items={tasks}
      itemsPageInfo={tasksPageInfo}
      fetchingItems={fetchingTasks}
      fetchedItems={fetchedTasks}
      errorItems={errorTasks}
      tableTitle={formatMessageWithValues('task.searcherResultsTitle', {
        tasksTotalCount,
      })}
      headers={headers}
      columnWidths={[
        '32%', '28%', '14%', '14%', undefined,
        ...(canViewTasks ? ['48px'] : []),
      ]}
      itemFormatters={itemFormatters}
      sorts={sorts}
      rowsPerPageOptions={ROWS_PER_PAGE_OPTIONS}
      defaultPageSize={DEFAULT_PAGE_SIZE}
      defaultOrderBy="-dateCreated"
      rowIdentifier={rowIdentifier}
      onDoubleClick={onDoubleClick}
      defaultFilters={defaultFilters()}
      rowDisabled={isRowDisabled}
      rights={rights}
    />
  );
}

export default TaskSearcher;
