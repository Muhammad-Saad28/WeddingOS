import { Expense, Payment, Quotation, Wedding, WeddingFunction } from '@/types';

export interface FinancialSummary {
  originalBudget: number;
  allocatedBudget: number;
  estimatedExpenditure: number;
  quotedExpenditure: number;
  agreedExpenditure: number;
  actualExpenditure: number;
  totalPaid: number;
  outstandingPayments: number;
  remainingAvailableBudget: number;
  isOverBudget: boolean;
}

export function calculateWeddingFinancials(
  wedding: Wedding,
  functions: WeddingFunction[],
  expenses: Expense[],
  payments: Payment[]
): FinancialSummary {
  const weddingFunctions = functions.filter((f) => f.weddingId === wedding.id);
  const weddingExpenses = expenses.filter((e) => e.weddingId === wedding.id);
  const weddingPayments = payments.filter((p) => p.weddingId === wedding.id);

  const allocatedBudget = weddingFunctions.reduce((sum, f) => sum + (f.allocatedBudget || 0), 0);
  const estimatedExpenditure = weddingExpenses.reduce((sum, e) => sum + (e.estimatedCost || 0), 0);
  const quotedExpenditure = weddingExpenses.reduce((sum, e) => sum + (e.quotedCost || 0), 0);
  const agreedExpenditure = weddingExpenses.reduce((sum, e) => sum + (e.agreedCost || 0), 0);
  const actualExpenditure = weddingExpenses.reduce((sum, e) => sum + (e.actualCost || 0), 0);
  const totalPaid = weddingPayments.reduce((sum, p) => sum + (p.amount || 0), 0);

  const committedTotal = weddingExpenses.reduce((sum, e) => {
    const committed = e.actualCost > 0 ? e.actualCost : e.agreedCost > 0 ? e.agreedCost : 0;
    return sum + committed;
  }, 0);

  const outstandingPayments = Math.max(0, committedTotal - totalPaid);
  const remainingAvailableBudget = wedding.originalBudget - Math.max(actualExpenditure, agreedExpenditure);

  return {
    originalBudget: wedding.originalBudget,
    allocatedBudget,
    estimatedExpenditure,
    quotedExpenditure,
    agreedExpenditure,
    actualExpenditure,
    totalPaid,
    outstandingPayments,
    remainingAvailableBudget,
    isOverBudget: remainingAvailableBudget < 0,
  };
}

export function calculateFunctionFinancials(
  fn: WeddingFunction,
  expenses: Expense[],
  payments: Payment[]
) {
  const fnExpenses = expenses.filter((e) => e.functionId === fn.id);
  const fnExpenseIds = new Set(fnExpenses.map((e) => e.id));
  const fnPayments = payments.filter((p) => p.expenseId && fnExpenseIds.has(p.expenseId));

  const estimated = fnExpenses.reduce((s, e) => s + (e.estimatedCost || 0), 0);
  const actual = fnExpenses.reduce((s, e) => s + (e.actualCost || 0), 0);
  const agreed = fnExpenses.reduce((s, e) => s + (e.agreedCost || 0), 0);
  const paid = fnPayments.reduce((s, p) => s + (p.amount || 0), 0);
  const committed = fnExpenses.reduce(
    (s, e) => s + (e.actualCost > 0 ? e.actualCost : e.agreedCost > 0 ? e.agreedCost : 0),
    0
  );

  return {
    allocated: fn.allocatedBudget,
    estimated,
    agreed,
    actual,
    paid,
    outstanding: Math.max(0, committed - paid),
    remaining: fn.allocatedBudget - Math.max(actual, agreed),
  };
}

export function calculateExpensePaid(expenseId: string, payments: Payment[]): number {
  return payments
    .filter((p) => p.expenseId === expenseId)
    .reduce((sum, p) => sum + (p.amount || 0), 0);
}

export function calculateQuotationTotal(q: Quotation): number {
  const subtotal = q.items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
  return Math.max(0, subtotal - (q.discount || 0));
}
