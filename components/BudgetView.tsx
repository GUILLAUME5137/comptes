
import React, { useState, useRef } from 'react';
import { BudgetSheet, UserRole, HistoryAction, BudgetItem, UserPlacements } from '../types';
import { Trash2, PlusCircle, Beaker, Download } from 'lucide-react';

type Props = {
  budgets: BudgetSheet[];
  onUpdate: (next: BudgetSheet[]) => void;
  placements: UserPlacements[];
  onUpdatePlacements: (next: UserPlacements[]) => void;
  role: UserRole;
  onLog: (details: string, action: HistoryAction) => void;
  isTest?: boolean;
};

const uid = () => 'item-' + Math.random().toString(36).slice(2, 9);

const styles = {
  container: { padding: 24, background: '#f8fafc', minHeight: '100%' } as React.CSSProperties,
  testContainer: { padding: 24, background: '#fffbeb', minHeight: '100%' } as React.CSSProperties,
  tabs: { display: 'flex', gap: 8, marginBottom: 24, borderBottom: '1px solid #e2e8f0', paddingBottom: 8 } as React.CSSProperties,
  tabBtn: { padding: '8px 24px', borderRadius: 8, cursor: 'pointer', border: '1px solid #e2e8f0', background: '#fff', fontWeight: 600 } as React.CSSProperties,
  tabBtnActive: { background: '#111827', color: '#fff', borderColor: '#111827' } as React.CSSProperties,
  table: { width: '100%', borderCollapse: 'collapse', border: '2px solid #000', marginBottom: 0, fontSize: 13, background: '#fff' } as React.CSSProperties,
  th: { border: '1px solid #000', padding: '8px 12px', textAlign: 'center', fontWeight: 800, textTransform: 'uppercase' } as React.CSSProperties,
  td: { border: '1px solid #000', padding: '6px 12px' } as React.CSSProperties,
  labelCell: { textAlign: 'left', fontWeight: 500, display: 'flex', alignItems: 'center', gap: 8 } as React.CSSProperties,
  amountCell: { textAlign: 'right', fontWeight: 700, minWidth: 100 } as React.CSSProperties,
  totalRow: { fontWeight: 800, background: '#f8fafc' } as React.CSSProperties,
  input: { width: '100%', border: 'none', background: 'transparent', textAlign: 'left', fontWeight: 500, outline: 'none' } as React.CSSProperties,
  inputAmount: { width: '80%', border: 'none', background: 'transparent', textAlign: 'right', fontWeight: 700, outline: 'none' } as React.CSSProperties,
  sectionRevenues: { background: '#fff0e6' } as React.CSSProperties, 
  sectionCharges: { background: '#e0f2fe' } as React.CSSProperties, 
  sectionPlacements: { background: '#f0fdf4' } as React.CSSProperties, 
  sectionSolde: { background: '#fdf2f8', color: '#be185d' } as React.CSSProperties, 
  iconBtn: { background: 'none', border: 'none', cursor: 'pointer', padding: 4, display: 'flex', alignItems: 'center', color: '#64748b' } as React.CSSProperties,
  deleteBtn: { color: '#ef4444' } as React.CSSProperties,
  addBtn: { color: '#10b981', marginLeft: 'auto' } as React.CSSProperties,
};

const MONTH_NAMES = ['janv', 'févr', 'mars', 'avr', 'mai', 'juin', 'juil', 'août', 'sept', 'oct', 'nov', 'déc'];

export default function BudgetView({ budgets, onUpdate, placements, onUpdatePlacements, role, onLog, isTest }: Props) {
  const [activeId, setActiveId] = useState(budgets[0]?.id);
  const pdfContainerRef = useRef<HTMLDivElement>(null);
  const canEdit = role === 'admin';

  const sheet = budgets.find(b => b.id === activeId) || budgets[0];

  const handleUpdateItem = (section: keyof BudgetSheet, itemId: string, field: 'label' | 'amount', value: string | number) => {
    if (!canEdit) return;

    let nextBudgets = budgets.map(b => {
      if (b.id !== activeId) return b;
      const items = (b[section] as BudgetItem[]).map(i => 
        i.id === itemId ? { ...i, [field]: value } : i
      );
      return { ...b, [section]: items };
    });

    if (field === 'amount') {
      const numVal = value as number;
      if (itemId === 'fcg1') {
        nextBudgets = nextBudgets.map(b => b.id === 'b-joint' ? { ...b, revenues: b.revenues.map(r => r.id === 'rj1' ? { ...r, amount: numVal } : r) } : b);
      }
      if (itemId === 'fcf1') {
        nextBudgets = nextBudgets.map(b => b.id === 'b-joint' ? { ...b, revenues: b.revenues.map(r => r.id === 'rj2' ? { ...r, amount: numVal } : r) } : b);
      }
      if (!isTest && (itemId === 'pg1' || itemId === 'pf1')) {
        const userName = itemId === 'pg1' ? 'Guillaume' : 'FLO';
        const now = new Date();
        const currentMonthLabel = `${MONTH_NAMES[now.getMonth()]}-${now.getFullYear().toString().slice(-2)}`;
        const nextPlacements = placements.map(p => {
          if (p.userName.toLowerCase() === userName.toLowerCase()) {
            let foundCurrent = false;
            const updatedMonths = p.months.map(m => {
              if (m.monthLabel === currentMonthLabel) foundCurrent = true;
              if (foundCurrent) return { ...m, placementMois: numVal };
              return m;
            });
            return { ...p, months: updatedMonths };
          }
          return p;
        });
        onUpdatePlacements(nextPlacements);
        onLog(`Synchro placement '${userName}': ${numVal} € depuis budget`, 'edit_placement');
      }
    }
    onUpdate(nextBudgets);
  };

  const handleAddItemSynced = (section: keyof BudgetSheet) => {
    if (!canEdit) return;
    const next = budgets.map(b => {
      const newItem: BudgetItem = { id: uid(), label: 'Nouvelle ligne...', amount: 0 };
      return { ...b, [section]: [...(b[section] as BudgetItem[]), newItem] };
    });
    onUpdate(next);
    if (!isTest) onLog(`Ajout d'une ligne synchronisée dans ${section}`, 'edit_budget');
  };

  const handleDeleteItemSynced = (section: keyof BudgetSheet, index: number) => {
    if (!canEdit) return;
    const next = budgets.map(b => {
      const items = [...(b[section] as BudgetItem[])];
      items.splice(index, 1);
      return { ...b, [section]: items };
    });
    onUpdate(next);
    if (!isTest) onLog(`Suppression d'une ligne synchronisée dans ${section}`, 'edit_budget');
  };

  const sum = (items: BudgetItem[]) => items.reduce((a, b) => a + b.amount, 0);

  const calculateSolde = (s: BudgetSheet) => {
    return sum(s.revenues) - sum(s.fixedCharges) - sum(s.expenses) - sum(s.placements);
  };

  const handleDownloadPDF = () => {
    const element = pdfContainerRef.current;
    if (!element) return;

    element.style.display = 'block';

    const opt = {
      margin: 10,
      filename: `Rapport_Comptes_${new Date().toISOString().slice(0, 10)}.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2 },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'landscape' }
    };

    // @ts-ignore
    window.html2pdf().set(opt).from(element).save().then(() => {
      element.style.display = 'none';
    });
  };

  const renderBudgetTable = (targetSheet: BudgetSheet, isPrinting = false) => {
    const totalRevenues = sum(targetSheet.revenues);
    const totalFixed = sum(targetSheet.fixedCharges);
    const totalExpenses = sum(targetSheet.expenses);
    const totalPlacements = sum(targetSheet.placements);
    const solde = calculateSolde(targetSheet);
    const placementTitle = targetSheet.owner === 'COMPTE JOINT' ? 'Frais appt Melies' : 'Placement';

    return (
      <table style={{ ...styles.table, border: isPrinting ? '1px solid #333' : '2px solid #000' }}>
        <thead>
          <tr style={{ background: '#fff' }}>
            <th colSpan={2} style={{ ...styles.th, color: isTest ? '#d97706' : '#ef4444', fontSize: isPrinting ? 14 : 16 }}>
              {targetSheet.owner}
            </th>
          </tr>
        </thead>
        <tbody>
          {/* Revenues */}
          <tr style={styles.sectionRevenues}>
            <td style={{ ...styles.td, fontWeight: 800 }}>
              <div style={{ display: 'flex', alignItems: 'center' }}>
                REVENUS
                {canEdit && !isPrinting && (
                  <button onClick={() => handleAddItemSynced('revenues')} style={{ ...styles.iconBtn, ...styles.addBtn }}><PlusCircle size={16}/></button>
                )}
              </div>
            </td>
            <td style={styles.td}></td>
          </tr>
          {targetSheet.revenues.map((item, idx) => (
            <tr key={item.id}>
              <td style={{ ...styles.td, ...styles.labelCell }}>
                {canEdit && !isPrinting && (
                  <button onClick={() => handleDeleteItemSynced('revenues', idx)} style={{ ...styles.iconBtn, ...styles.deleteBtn }}><Trash2 size={14} /></button>
                )}
                {canEdit && !isPrinting ? (
                  <input value={item.label} onChange={e => handleUpdateItem('revenues', item.id, 'label', e.target.value)} style={styles.input} />
                ) : item.label}
              </td>
              <td style={{ ...styles.td, ...styles.amountCell }}>
                {canEdit && !isPrinting ? (
                  <input type="number" value={item.amount === 0 ? '' : item.amount} onChange={e => handleUpdateItem('revenues', item.id, 'amount', Number(e.target.value))} style={styles.inputAmount} />
                ) : item.amount.toLocaleString('fr-FR')} €
              </td>
            </tr>
          ))}

          {/* Charges fixes */}
          <tr style={styles.sectionCharges}>
            <td style={{ ...styles.td, fontWeight: 800 }}>
              <div style={{ display: 'flex', alignItems: 'center' }}>
                CHARGES FIXES
                {canEdit && !isPrinting && (
                  <button onClick={() => handleAddItemSynced('fixedCharges')} style={{ ...styles.iconBtn, ...styles.addBtn }}><PlusCircle size={16}/></button>
                )}
              </div>
            </td>
            <td style={styles.td}></td>
          </tr>
          {targetSheet.fixedCharges.map((item, idx) => (
            <tr key={item.id}>
              <td style={{ ...styles.td, ...styles.labelCell }}>
                {canEdit && !isPrinting && (
                  <button onClick={() => handleDeleteItemSynced('fixedCharges', idx)} style={{ ...styles.iconBtn, ...styles.deleteBtn }}><Trash2 size={14} /></button>
                )}
                {canEdit && !isPrinting ? (
                  <input value={item.label} onChange={e => handleUpdateItem('fixedCharges', item.id, 'label', e.target.value)} style={styles.input} />
                ) : item.label}
              </td>
              <td style={{ ...styles.td, ...styles.amountCell }}>
                {canEdit && !isPrinting ? (
                  <input type="number" value={item.amount === 0 ? '' : item.amount} onChange={e => handleUpdateItem('fixedCharges', item.id, 'amount', Number(e.target.value))} style={styles.inputAmount} />
                ) : item.amount.toLocaleString('fr-FR')} €
              </td>
            </tr>
          ))}

          {/* Dépenses (This section was missing in previous version) */}
          <tr style={styles.sectionCharges}>
            <td style={{ ...styles.td, fontWeight: 800 }}>
              <div style={{ display: 'flex', alignItems: 'center' }}>
                DÉPENSES
                {canEdit && !isPrinting && (
                  <button onClick={() => handleAddItemSynced('expenses')} style={{ ...styles.iconBtn, ...styles.addBtn }}><PlusCircle size={16}/></button>
                )}
              </div>
            </td>
            <td style={styles.td}></td>
          </tr>
          {targetSheet.expenses.map((item, idx) => (
            <tr key={item.id}>
              <td style={{ ...styles.td, ...styles.labelCell }}>
                {canEdit && !isPrinting && (
                  <button onClick={() => handleDeleteItemSynced('expenses', idx)} style={{ ...styles.iconBtn, ...styles.deleteBtn }}><Trash2 size={14} /></button>
                )}
                {canEdit && !isPrinting ? (
                  <input value={item.label} onChange={e => handleUpdateItem('expenses', item.id, 'label', e.target.value)} style={styles.input} />
                ) : item.label}
              </td>
              <td style={{ ...styles.td, ...styles.amountCell }}>
                {canEdit && !isPrinting ? (
                  <input type="number" value={item.amount === 0 ? '' : item.amount} onChange={e => handleUpdateItem('expenses', item.id, 'amount', Number(e.target.value))} style={styles.inputAmount} />
                ) : item.amount.toLocaleString('fr-FR')} €
              </td>
            </tr>
          ))}

          {/* Placements */}
          <tr style={styles.sectionPlacements}>
            <td style={{ ...styles.td, fontWeight: 800 }}>
              <div style={{ display: 'flex', alignItems: 'center' }}>
                {placementTitle.toUpperCase()}
                {canEdit && !isPrinting && (
                  <button onClick={() => handleAddItemSynced('placements')} style={{ ...styles.iconBtn, ...styles.addBtn }}><PlusCircle size={16}/></button>
                )}
              </div>
            </td>
            <td style={styles.td}></td>
          </tr>
          {targetSheet.placements.map((item, idx) => (
            <tr key={item.id}>
              <td style={{ ...styles.td, ...styles.labelCell }}>
                {canEdit && !isPrinting && (
                  <button onClick={() => handleDeleteItemSynced('placements', idx)} style={{ ...styles.iconBtn, ...styles.deleteBtn }}><Trash2 size={14} /></button>
                )}
                {canEdit && !isPrinting ? (
                  <input value={item.label} onChange={e => handleUpdateItem('placements', item.id, 'label', e.target.value)} style={styles.input} />
                ) : item.label}
              </td>
              <td style={{ ...styles.td, ...styles.amountCell }}>
                {canEdit && !isPrinting ? (
                  <input type="number" value={item.amount === 0 ? '' : item.amount} onChange={e => handleUpdateItem('placements', item.id, 'amount', Number(e.target.value))} style={styles.inputAmount} />
                ) : item.amount.toLocaleString('fr-FR')} €
              </td>
            </tr>
          ))}

          <tr style={{ ...styles.totalRow, ...styles.sectionSolde }}>
            <td style={{ ...styles.td, textAlign: 'left', fontWeight: 800 }}>SOLDES (RESTES)</td>
            <td style={{ ...styles.td, ...styles.amountCell }}>
              {solde.toLocaleString('fr-FR')} €
            </td>
          </tr>
        </tbody>
      </table>
    );
  };

  return (
    <div style={isTest ? styles.testContainer : styles.container}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }} className="no-pdf">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <h2 style={{ fontSize: 24, fontWeight: 800, margin: 0 }}>
            {isTest ? 'Simulateur de Budget (TEST)' : 'Comptes'}
          </h2>
          {isTest && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, background: '#f59e0b', color: 'white', padding: '4px 12px', borderRadius: 20, fontSize: 12, fontWeight: 800 }}>
              <Beaker size={14} /> MODE TEST ACTIF
            </div>
          )}
        </div>
        <button 
          onClick={handleDownloadPDF} 
          style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600, background: '#111827', color: 'white', padding: '10px 16px' }}
        >
          <Download size={18} /> Télécharger Rapport PDF
        </button>
      </div>
      
      <div style={styles.tabs} className="no-pdf">
        {budgets.map(b => (
          <button 
            key={b.id} 
            onClick={() => setActiveId(b.id)}
            style={{ 
              ...styles.tabBtn, 
              ...(activeId === b.id ? styles.tabBtnActive : {}),
              ...(isTest && activeId === b.id ? { background: '#d97706', borderColor: '#d97706' } : {})
            }}
          >
            {b.owner}
          </button>
        ))}
      </div>

      <div style={{ maxWidth: 700 }} className="no-pdf">
        {renderBudgetTable(sheet)}
        <div style={{ marginTop: 16, padding: 16, borderRadius: 12, background: isTest ? '#fef3c7' : '#f1f5f9', border: `1px solid ${isTest ? '#fde68a' : '#e2e8f0'}` }}>
          <p style={{ margin: 0, fontSize: 12, color: '#64748b', fontStyle: 'italic' }}>
            {isTest ? (
              <strong>⚠️ Données isolées : Les modifications effectuées ici n'impactent pas le tableau de bord ni les placements réels.</strong>
            ) : (
              <>
                * L'ajout ou la suppression d'une ligne impacte les 3 comptes simultanément pour garder la structure.<br/>
                * La modification de "Coté perso" met à jour automatiquement les placements futurs.
              </>
            )}
          </p>
        </div>
      </div>

      {/* Hidden Container for PDF Export */}
      <div ref={pdfContainerRef} style={{ display: 'none', padding: 20, background: 'white' }}>
        <h1 style={{ textAlign: 'center', marginBottom: 20, fontSize: 20, fontWeight: 800 }}>
          RAPPORT BUDGÉTAIRE - {isTest ? 'SIMULATION TEST' : 'ÉTAT DES COMPTES'}
        </h1>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '15px' }}>
          {budgets.map(b => (
            <div key={b.id}>
              {renderBudgetTable(b, true)}
            </div>
          ))}
        </div>
        <div style={{ marginTop: 30, borderTop: '1px solid #ccc', paddingTop: 10, fontSize: 10, textAlign: 'right', color: '#666' }}>
          Généré le {new Date().toLocaleDateString('fr-FR')} à {new Date().toLocaleTimeString('fr-FR')}
        </div>
      </div>
    </div>
  );
}
