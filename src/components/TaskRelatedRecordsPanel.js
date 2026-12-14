import React, { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import {
  Button, List, ListItem, Paper, Typography,
} from '@material-ui/core';
import { makeStyles } from '@material-ui/core/styles';
import { ProgressOrError, useModulesManager, useTranslations } from '@openimis/fe-core';
import { fetchTaskRelatedRecords } from '../actions';
import { RecordLink } from './TaskRecordLink';

const PAGE_SIZE = 20;
const useStyles = makeStyles((theme) => ({ paper: theme.paper.paper, title: theme.paper.title }));

export default function TaskRelatedRecordsPanel({ edited }) {
  const dispatch = useDispatch();
  const modulesManager = useModulesManager();
  const classes = useStyles();
  const { formatMessage } = useTranslations('tasksManagement', modulesManager);
  const [offset, setOffset] = useState(0);
  const [state, setState] = useState({ loading: true, records: [], hasNextPage: false });

  useEffect(() => setOffset(0), [edited?.id]);
  useEffect(() => {
    let active = true;
    setState({ loading: true, records: [], hasNextPage: false });
    if (edited?.id) {
      dispatch(fetchTaskRelatedRecords(edited.id, offset, PAGE_SIZE)).then((response) => {
        if (!active) return;
        const page = response?.payload?.data?.task?.edges?.[0]?.node?.relatedRecords;
        setState(page && !response.error && !response.payload?.errors?.length
          ? { ...page, loading: false }
          : { records: [], loading: false, error: formatMessage('task.relatedRecords.error') });
      }).catch(() => {
        if (active) setState({ records: [], loading: false, error: formatMessage('task.relatedRecords.error') });
      });
    }
    return () => { active = false; };
  }, [edited?.id, edited?.status, offset, dispatch]);

  return (
    <Paper className={classes.paper}>
      <Typography className={classes.title}>{formatMessage('task.relatedRecords')}</Typography>
      <ProgressOrError progress={state.loading} error={state.error} />
      {!state.loading && !state.error && !state.records.length && (
        <Typography>{formatMessage('task.relatedRecords.empty')}</Typography>
      )}
      <List>
        {state.records.map((record) => (
          <ListItem key={`${record.kind}:${record.id}`}><RecordLink record={record} /></ListItem>
        ))}
      </List>
      <Button disabled={!offset || state.loading} onClick={() => setOffset(Math.max(0, offset - PAGE_SIZE))}>
        {formatMessage('task.relatedRecords.previous')}
      </Button>
      <Button disabled={!state.hasNextPage || state.loading} onClick={() => setOffset(offset + PAGE_SIZE)}>
        {formatMessage('task.relatedRecords.next')}
      </Button>
    </Paper>
  );
}
