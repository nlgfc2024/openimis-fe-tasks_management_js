import React from 'react';
import { Link as MaterialLink } from '@material-ui/core';
import { Link, useModulesManager, useTranslations } from '@openimis/fe-core';
import taskRecordRoute from '../utils/taskRecordRoute';

export function RecordLink({ record }) {
  const modulesManager = useModulesManager();
  const route = taskRecordRoute(modulesManager, record);
  if (!route) return <span>{record.label || '-'}</span>;
  return (
    <MaterialLink
      component={Link}
      to={route}
      onClick={(event) => event.stopPropagation()}
      onDoubleClick={(event) => event.stopPropagation()}
      onContextMenu={(event) => event.stopPropagation()}
    >
      {record.label || record.id}
    </MaterialLink>
  );
}

export default function TaskRecordLink({ task }) {
  const modulesManager = useModulesManager();
  const { formatMessage } = useTranslations('tasksManagement', modulesManager);
  const record = task?.relatedRecords?.records?.[0];
  const taskRoute = modulesManager.getRef('tasksManagement.route.task');
  return (
    <div>
      {record ? <RecordLink record={record} /> : '-'}
      {task?.relatedRecords?.hasNextPage && taskRoute && (
        <div>
          <MaterialLink
            component={Link}
            to={`/${taskRoute}/${encodeURIComponent(task.id)}`}
            onClick={(event) => event.stopPropagation()}
            onDoubleClick={(event) => event.stopPropagation()}
            onContextMenu={(event) => event.stopPropagation()}
          >
            {formatMessage('task.relatedRecords.more')}
          </MaterialLink>
        </div>
      )}
    </div>
  );
}
