import React from 'react';
import { useIntl } from 'react-intl';
import {
  Autocomplete,
  useTranslations,
  useModulesManager,
} from '@openimis/fe-core';
import { TASK_CONTRIBUTION_KEY } from '../constants';
import formatTaskSource from '../utils/formatTaskSource';

function TaskSourcePicker({
  onChange,
  readOnly,
  required,
  withLabel,
  value,
}) {
  const intl = useIntl();
  const modulesManager = useModulesManager();
  const { formatMessage } = useTranslations('tasksManagement');
  const contributions = modulesManager.getContribs(TASK_CONTRIBUTION_KEY) || [];
  const sourceOptions = contributions.flatMap((contribution) => {
    const source = contribution.taskSource;
    return source ? source.map((item) => ({ id: item, name: item })) : [];
  });

  const sources = [...new Map([...sourceOptions, ...(value || [])].map((source) => [source.id, source])).values()];

  return (
    <Autocomplete
      multiple
      required={required}
      label={formatMessage('TaskSourcePicker.label')}
      placeholder={formatMessage('TaskSourcePicker.placeholder')}
      readOnly={readOnly}
      withLabel={withLabel}
      withPlaceholder={!value?.length}
      options={sources}
      value={value}
      getOptionLabel={(source) => formatTaskSource(intl, source.name)}
      onChange={onChange}
      filterSelectedOptions
      onInputChange={() => {}}
    />
  );
}

export default TaskSourcePicker;
