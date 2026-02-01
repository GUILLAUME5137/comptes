
import { HistoryLog, UserPlacements, BudgetSheet } from './types';

export const APP_NAME = 'GESTION DES COMPTES FLO ET GUILLAUME';

const MONTHS_LABELS = [
  'janv-26', 'févr-26', 'mars-26', 'avr-26', 'mai-26', 'juin-26', 
  'juil-26', 'août-26', 'sept-26', 'oct-26', 'nov-26', 'déc-26', 
  'janv-27', 'févr-27', 'mars-27', 'avr-27', 'mai-27'
];

const createEmptyMonthsWithDefaults = (placement: number) => MONTHS_LABELS.map(m => ({
  monthLabel: m,
  placementMois: placement,
  placementSpecial: 0,
  expenses: {
    "Maison": 0,
    "Vacances": 0,
    "Loisir": 0,
    "Impot": 0,
    "Divers": 0
  }
}));

export const INITIAL_PLACEMENTS: UserPlacements[] = [
  { 
    userName: 'Guillaume', 
    initialBalance: 16219, // Corrigé : 16 219 € au lieu de 16 419 €
    months: createEmptyMonthsWithDefaults(1100).map((m, i) => {
      if (i === 0) return { ...m, placementMois: 765, expenses: { ...m.expenses, "Maison": 1750 } };
      return m;
    })
  },
  { 
    userName: 'FLO', 
    initialBalance: 5500, 
    months: createEmptyMonthsWithDefaults(300).map((m, i) => {
      if (i === 0) return { ...m, placementSpecial: 800 };
      return m;
    })
  }
];

export const INITIAL_BUDGETS: BudgetSheet[] = [
  {
    id: 'b-guillaume',
    owner: 'GUILLAUME',
    revenues: [{ id: 'rg1', label: 'salaire', amount: 3767 }, { id: 'rg2', label: 'primes', amount: 0 }, { id: 'rg3', label: 'Loyer', amount: 0 }],
    fixedCharges: [{ id: 'fcg1', label: 'Virement Compte joint', amount: 1750 }, { id: 'fcg2', label: 'Cotisation banque', amount: 30 }],
    expenses: [
      { id: 'eg1', label: 'Orange Internet (Stream)', amount: 86 },
      { id: 'eg2', label: 'Orange Téléphone', amount: 29 },
      { id: 'eg3', label: 'Hachette', amount: 31 },
      { id: 'eg4', label: 'Apple', amount: 3 },
      { id: 'eg5', label: 'Spotify', amount: 22 },
      { id: 'eg6', label: 'RING', amount: 10 },
      { id: 'eg7', label: 'Coiffeur', amount: 30 },
    ],
    placements: [{ id: 'pg1', label: 'Coté perso', amount: 1100 }, { id: 'pg2', label: 'Cote Predica', amount: 40 }]
  },
  {
    id: 'b-flo',
    owner: 'FLO',
    revenues: [{ id: 'rf1', label: 'salaire', amount: 1780 }, { id: 'rf2', label: 'primes', amount: 0 }, { id: 'rf3', label: 'Loyer', amount: 530 }],
    fixedCharges: [
      { id: 'fcf1', label: 'Virement Compte joint', amount: 1050 },
      { id: 'fcf2', label: 'Credit immobilier', amount: 356 },
      { id: 'fcf3', label: 'Impot foncier', amount: 53 },
      { id: 'fcf4', label: 'Cotisation banque', amount: 10 },
      { id: 'fcf5', label: 'Assurance Habitation', amount: 12 },
    ],
    expenses: [{ id: 'ef1', label: 'Sport', amount: 30 }, { id: 'ef2', label: 'Essence', amount: 70 }, { id: 'ef3', label: 'Telephone', amount: 10 }, { id: 'ef4', label: 'Coiffeur', amount: 10 }],
    placements: [{ id: 'pf1', label: 'Coté perso', amount: 300 }, { id: 'pf2', label: 'Cote PREDICA', amount: 50 }, { id: 'pf3', label: 'Cote SYNDIC', amount: 60 }]
  },
  {
    id: 'b-joint',
    owner: 'COMPTE JOINT',
    revenues: [{ id: 'rj1', label: 'Virement Guillaume', amount: 1750 }, { id: 'rj2', label: 'Virement Flo', amount: 1050 }, { id: 'rj3', label: 'Loyer', amount: 899 }],
    fixedCharges: [
      { id: 'fcj1', label: 'Credit immobilier', amount: 1326 },
      { id: 'fcj2', label: 'Assurances prets X2', amount: 138.30 },
      { id: 'fcj3', label: 'Impot Foncier', amount: 244 },
      { id: 'fcj4', label: 'Impot Locatif', amount: 190 },
      { id: 'fcj5', label: 'Cotisation banque', amount: 15 },
      { id: 'fcj6', label: 'Assurance voiture', amount: 82 },
      { id: 'fcj7', label: 'Assurance Habitation', amount: 45 },
      { id: 'fcj8', label: 'EDF ET GAZ', amount: 350 },
      { id: 'fcj9', label: 'Eau', amount: 20 },
    ],
    expenses: [{ id: 'ej1', label: 'Courses', amount: 250 }, { id: 'ej2', label: 'PTZ', amount: 213 }],
    placements: [{ id: 'pj1', label: 'Credit Immo', amount: 766 }, { id: 'pj2', label: 'Syndic', amount: 90 }, { id: 'pj3', label: 'Foncier', amount: 0 }, { id: 'pj4', label: 'Assurance Habitation+ loy', amount: 28 }]
  }
];

export const INITIAL_HISTORY: HistoryLog[] = [];
