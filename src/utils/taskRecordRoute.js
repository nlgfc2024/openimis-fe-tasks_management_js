const ROUTES = {
  INDIVIDUAL: 'individual.route.individual',
  HOUSEHOLD: 'individual.route.group',
  BENEFIT_PLAN: 'socialProtection.route.benefitPlan',
  PAYROLL: 'payroll.route.payroll',
  PAYMENT_CYCLE: 'paymentCycle.route.paymentCycle',
};

export default function taskRecordRoute(modulesManager, record) {
  if (!record?.navigationId) return null;
  const id = encodeURIComponent(record.navigationId);
  if (['BENEFICIARY', 'GROUP_BENEFICIARY'].includes(record.kind)) {
    const plan = modulesManager.getRef('socialProtection.route.benefitPlan');
    const benefitPackage = modulesManager.getRef('socialProtection.route.benefitPackage');
    if (!plan || !benefitPackage || !record.benefitPlanNavigationId) return null;
    const type = record.kind === 'BENEFICIARY' ? 'individual' : 'group';
    return `/${plan}/${encodeURIComponent(record.benefitPlanNavigationId)}/${benefitPackage}/${type}/${id}`;
  }
  const key = ROUTES[record.kind];
  const route = key && modulesManager.getRef(key);
  return route ? `/${route}/${id}` : null;
}
