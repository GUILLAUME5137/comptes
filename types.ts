
export type UserRole = 'admin' | 'viewer';

export type User = {
  id: string;
  name: string;
  role: UserRole;
  pin?: string; // Ajout du PIN dans l'objet User
};

export type BudgetItem = {
  id: string;
  label: string;
  amount: number;
};

export type BudgetSheet = {
  id: string;
  owner: string;
  revenues: BudgetItem[];
  fixedCharges: BudgetItem[];
  expenses: BudgetItem[];
  placements: BudgetItem[];
};

export type MonthlyPlacement = {
  monthLabel: string;
  placementMois: number;
  placementSpecial: number;
  expenses: Record<string, number>;
};

export type UserPlacements = {
  userName: string;
  initialBalance: number;
  months: MonthlyPlacement[];
};

export type HistoryAction =
  | 'login'
  | 'logout'
  | 'edit_placement'
  | 'edit_budget'
  | 'edit_opening'
  | 'add_tx'
  | 'edit_tx'
  | 'delete_tx'
  | 'change_pin'; // Nouvelle action

export type HistoryLog = {
  id: string;
  at: string;          // ISO string
  userName: string;
  action: HistoryAction;
  details: string;
};

export type Transaction = {
  id: string;
  date: string;
  label: string;
  category?: string;
  type: 'debit' | 'credit';
  amount: number;
  account: string;
  note?: string;
};

export type AccountSheet = {
  id: string;
  name: string;
  openingBalance: number;
  transactions: Transaction[];
};
