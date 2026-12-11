export default function formatTaskSource(intl, source) {
  if (!source) return '-';
  return intl.formatMessage({
    id: `tasksManagement.task.source.${source}`,
    defaultMessage: source,
  });
}
