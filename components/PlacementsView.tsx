
import React, { useState } from 'react';
import { UserPlacements, UserRole, HistoryAction, MonthlyPlacement } from '../types';
import { Trash2, PlusCircle, Edit3, CalendarPlus } from 'lucide-react';

type Props = {
  placements: UserPlacements[];
  onUpdate: (next: UserPlacements[]) => void;
  role: UserRole;
  onLog: (details: string, action: HistoryAction) => void;
};

const MONTH_NAMES = ['janv', 'févr', 'mars', 'avr', 'mai', 'juin', 'juil', 'août', 'sept', 'oct', 'nov', 'déc'];

export default function PlacementsView({ placements, onUpdate, role, onLog }: Props) {
  const [hidePast, setHidePast] = useState(true);
  const [activeUserIdx, setActiveUserIdx] = useState(0);
  const canEdit = role === 'admin';

  const now = new Date();
  const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);

  // --- LOGIQUE DE MODIFICATION ---

  const handleUpdateValue = (uIdx: number, mIdx: number, field: string, subField: string | null, val: number) => {
    const next = placements.map((user, idx) => {
      if (idx !== uIdx) return user;
      return {
        ...user,
        months: user.months.map((m, midx) => {
          if (midx !== mIdx) return m;
          if (subField) {
            return { ...m, expenses: { ...m.expenses, [subField]: val } };
          }
          return { ...m, [field]: val };
        })
      };
    });
    onUpdate(next);
  };

  const addLine = () => {
    const name = window.prompt("Nom de la nouvelle dépense :");
    if (!name || !name.trim()) return;
    const cat = name.trim();

    const next = placements.map((user, idx) => {
      // On ajoute la ligne à tous les utilisateurs pour garder la structure cohérente
      return {
        ...user,
        months: user.months.map(m => ({
          ...m,
          expenses: { ...m.expenses, [cat]: 0 }
        }))
      };
    });
    onUpdate(next);
    onLog(`Ajout de la ligne ${cat}`, 'edit_placement');
  };

  const deleteLine = (cat: string) => {
    if (!window.confirm(`Supprimer définitivement la ligne "${cat}" ?`)) return;
    const next = placements.map((user) => {
      return {
        ...user,
        months: user.months.map(m => {
          const newExp = { ...m.expenses };
          delete newExp[cat];
          return { ...m, expenses: newExp };
        })
      };
    });
    onUpdate(next);
    onLog(`Suppression de la ligne ${cat}`, 'edit_placement');
  };

  const renameLine = (oldCat: string) => {
    const newName = window.prompt("Renommer en :", oldCat);
    if (!newName || !newName.trim() || newName === oldCat) return;
    const next = placements.map((user) => {
      return {
        ...user,
        months: user.months.map(m => {
          const newExp = { ...m.expenses };
          const val = newExp[oldCat] || 0;
          delete newExp[oldCat];
          newExp[newName.trim()] = val;
          return { ...m, expenses: newExp };
        })
      };
    });
    onUpdate(next);
    onLog(`Renommage ${oldCat} -> ${newName}`, 'edit_placement');
  };

  const addMonth = () => {
    const firstUser = placements[0];
    if (!firstUser || firstUser.months.length === 0) return;

    const lastMonthLabel = firstUser.months[firstUser.months.length - 1].monthLabel;
    const [mLabel, yLabel] = lastMonthLabel.split('-');
    let mIdx = MONTH_NAMES.indexOf(mLabel);
    let year = parseInt(yLabel);

    mIdx++;
    if (mIdx > 11) {
      mIdx = 0;
      year++;
    }

    const nextLabel = `${MONTH_NAMES[mIdx]}-${year}`;
    
    if (!window.confirm(`Ajouter le mois de ${nextLabel} ?`)) return;

    const next = placements.map(user => {
      const lastMonth = user.months[user.months.length - 1];
      const newMonth: MonthlyPlacement = {
        monthLabel: nextLabel,
        placementMois: lastMonth.placementMois,
        placementSpecial: 0,
        expenses: Object.keys(lastMonth.expenses).reduce((acc, cat) => ({ ...acc, [cat]: 0 }), {})
      };
      return {
        ...user,
        months: [...user.months, newMonth]
      };
    });

    onUpdate(next);
    onLog(`Ajout du mois ${nextLabel}`, 'edit_placement');
  };

  const user = placements[activeUserIdx];
  if (!user) return null;

  // --- CALCULS ---
  let runningBalance = user.initialBalance;
  const calcMonths = user.months.map(m => {
    const totalExp = Object.values(m.expenses).reduce((a, b) => a + (Number(b) || 0), 0);
    const debut = runningBalance;
    const soldeFin = debut + (m.placementMois || 0) + (m.placementSpecial || 0) - totalExp;
    runningBalance = soldeFin;
    
    const [mLabel, yLabel] = m.monthLabel.split('-');
    const mDate = new Date(2000 + parseInt(yLabel), MONTH_NAMES.indexOf(mLabel), 1);
    const isPast = mDate < currentMonthStart;
    
    return { ...m, debut, totalExp, soldeFin, isPast };
  });

  const displayMonths = hidePast ? calcMonths.filter(m => !m.isPast) : calcMonths;
  const cats = Object.keys(user.months[0]?.expenses || {});

  return (
    <div className="p-6 bg-[#f8fafc] min-h-screen font-sans">
      {/* Header compact */}
      <div className="flex justify-between items-center mb-6">
        <div className="flex gap-2">
          {placements.map((p, idx) => (
            <button
              key={p.userName}
              onClick={() => setActiveUserIdx(idx)}
              className={`px-8 py-3 rounded-lg font-bold text-lg transition-all ${
                activeUserIdx === idx 
                  ? 'bg-[#e0f2fe] text-[#0369a1] border-2 border-transparent' 
                  : 'bg-white text-slate-400 border-2 border-slate-100 hover:bg-slate-50'
              }`}
            >
              {p.userName}
            </button>
          ))}
        </div>
        
        <div className="flex items-center gap-4">
          <label className="flex items-center gap-2 text-sm font-medium text-slate-500 cursor-pointer">
            <input type="checkbox" checked={hidePast} onChange={e => setHidePast(e.target.checked)} className="w-4 h-4" />
            Masquer les mois passés
          </label>
          {canEdit && (
            <div className="flex gap-2">
              <button 
                onClick={addLine}
                className="bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 px-4 py-2 rounded-lg font-semibold flex items-center gap-2 shadow-sm text-sm"
              >
                <PlusCircle size={16} className="text-blue-500" /> Ligne
              </button>
              <button 
                onClick={addMonth}
                className="bg-[#111827] hover:bg-black text-white px-4 py-2 rounded-lg font-semibold flex items-center gap-2 shadow-sm text-sm"
              >
                <CalendarPlus size={16} /> Ajouter un mois
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Tableau Type Excel ultra-compact */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-[13px]">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="p-3 text-left font-bold text-slate-700 border-r border-slate-200 min-w-[220px]">Catégorie</th>
                {displayMonths.map(m => (
                  <th key={m.monthLabel} className="p-3 text-center border-r border-slate-200 font-bold text-slate-700 min-w-[100px]">
                    {m.monthLabel}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {/* Solde début */}
              <tr>
                <td className="p-3 border border-slate-200 text-slate-600">Solde début</td>
                {displayMonths.map(m => (
                  <td key={m.monthLabel} className="p-3 border border-slate-200 text-center text-slate-800 font-medium">
                    {m.debut.toLocaleString('fr-FR')} €
                  </td>
                ))}
              </tr>

              {/* Placement Mensuel */}
              <tr>
                <td className="p-3 border border-slate-200 text-slate-700">Placement Mois</td>
                {displayMonths.map(m => {
                  const mIdx = user.months.findIndex(om => om.monthLabel === m.monthLabel);
                  return (
                    <td key={m.monthLabel} className="p-2 border border-slate-200">
                      <input 
                        type="number"
                        disabled={!canEdit}
                        className="w-full text-center py-1.5 border border-slate-200 rounded focus:border-blue-400 outline-none font-medium"
                        value={m.placementMois || ''}
                        onChange={e => handleUpdateValue(activeUserIdx, mIdx, 'placementMois', null, Number(e.target.value))}
                      />
                    </td>
                  );
                })}
              </tr>

              {/* Placement Spécial */}
              <tr>
                <td className="p-3 border border-slate-200 text-slate-700">Placement spécial</td>
                {displayMonths.map(m => {
                  const mIdx = user.months.findIndex(om => om.monthLabel === m.monthLabel);
                  return (
                    <td key={m.monthLabel} className="p-2 border border-slate-200">
                      <input 
                        type="number"
                        disabled={!canEdit}
                        className="w-full text-center py-1.5 border border-slate-200 rounded focus:border-blue-400 outline-none"
                        value={m.placementSpecial || ''}
                        placeholder="0"
                        onChange={e => handleUpdateValue(activeUserIdx, mIdx, 'placementSpecial', null, Number(e.target.value))}
                      />
                    </td>
                  );
                })}
              </tr>

              {/* Total Dépenses */}
              <tr className="bg-slate-50/50">
                <td className="p-3 border border-slate-200 font-bold text-slate-800">Total Dépenses</td>
                {displayMonths.map(m => (
                  <td key={m.monthLabel} className="p-3 border border-slate-200 text-center font-bold text-slate-800">
                    {m.totalExp.toLocaleString('fr-FR')} €
                  </td>
                ))}
              </tr>

              {/* Solde FIN */}
              <tr className="bg-white">
                <td className="p-3 border border-slate-200 font-bold text-slate-900">Solde fin de mois</td>
                {displayMonths.map(m => (
                  <td key={m.monthLabel} className={`p-3 border border-slate-200 text-center font-bold ${m.soldeFin < 0 ? 'text-red-500' : 'text-emerald-600'}`}>
                    {m.soldeFin.toLocaleString('fr-FR')} €
                  </td>
                ))}
              </tr>

              {/* Séparateur Détails */}
              <tr className="bg-slate-100">
                <td colSpan={displayMonths.length + 1} className="p-2 text-[11px] font-bold text-slate-500 uppercase tracking-wider px-4">
                  Détails des dépenses
                </td>
              </tr>

              {/* Lignes de dépenses dynamiques */}
              {cats.map(cat => (
                <tr key={cat} className="hover:bg-slate-50/50 transition-colors">
                  <td className="p-3 border border-slate-200 font-bold text-slate-700 flex items-center justify-between group">
                    <span>{cat}</span>
                    {canEdit && (
                      <div className="flex gap-2">
                        <button onClick={() => renameLine(cat)} className="text-blue-400 hover:text-blue-600"><Edit3 size={14} /></button>
                        <button onClick={() => deleteLine(cat)} className="text-red-300 hover:text-red-500"><Trash2 size={14} /></button>
                      </div>
                    )}
                  </td>
                  {displayMonths.map(m => {
                    const mIdx = user.months.findIndex(om => om.monthLabel === m.monthLabel);
                    const val = m.expenses[cat];
                    return (
                      <td key={m.monthLabel} className="p-2 border border-slate-200">
                        <input 
                          type="number"
                          disabled={!canEdit}
                          className="w-full text-center py-1.5 border border-slate-200 rounded focus:border-blue-400 outline-none"
                          value={val === 0 ? '' : val}
                          placeholder="0"
                          onChange={e => handleUpdateValue(activeUserIdx, mIdx, 'expenses', cat, Number(e.target.value))}
                        />
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
