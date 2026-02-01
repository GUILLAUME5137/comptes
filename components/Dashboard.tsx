
import React, { useMemo, useRef } from 'react';
import { UserPlacements, BudgetSheet, BudgetItem } from '../types';
import { APP_NAME } from '../constants';
import { Printer, Download } from 'lucide-react';

type Props = { 
  placements: UserPlacements[],
  budgets: BudgetSheet[]
};

const sumItems = (items: BudgetItem[]) => items.reduce((a, b) => a + b.amount, 0);

const MONTH_NAMES = ['janv', 'févr', 'mars', 'avr', 'mai', 'juin', 'juil', 'août', 'sept', 'oct', 'nov', 'déc'];

export default function Dashboard({ placements, budgets }: Props) {
  const printRef = useRef<HTMLDivElement>(null);

  const budgetSummaries = useMemo(() => {
    return budgets.map(b => {
      const totalRevenues = sumItems(b.revenues);
      const totalFixed = sumItems(b.fixedCharges);
      const totalExpenses = sumItems(b.expenses);
      const totalPlacements = sumItems(b.placements);
      
      let virementCJ = 0;
      if (b.owner === 'COMPTE JOINT') {
        const vG = b.revenues.find(r => r.id === 'rj1')?.amount || 0;
        const vF = b.revenues.find(r => r.id === 'rj2')?.amount || 0;
        virementCJ = vG + vF;
      } else if (b.owner === 'GUILLAUME') {
        virementCJ = b.fixedCharges.find(f => f.id === 'fcg1')?.amount || 0;
      } else if (b.owner === 'FLO') {
        virementCJ = b.fixedCharges.find(f => f.id === 'fcf1')?.amount || 0;
      }

      const totalCharges = totalFixed + totalExpenses;
      const solde = totalRevenues - totalCharges - totalPlacements;

      return {
        owner: b.owner,
        totalRevenues,
        virementCJ,
        totalCharges,
        totalPlacements,
        solde
      };
    });
  }, [budgets]);

  const placementStats = useMemo(() => {
    const now = new Date();
    const currentYearShort = now.getFullYear().toString().slice(-2);
    const currentMonthLabel = `${MONTH_NAMES[now.getMonth()]}-${currentYearShort}`;
    const endOfYearLabel = `déc-${currentYearShort}`;

    return placements.map(user => {
      let runningBalance = user.initialBalance;
      let currentMonthBalance = user.initialBalance;
      let endOfYearBalance = user.initialBalance;
      let foundCurrent = false;
      let foundEnd = false;

      for (const m of user.months) {
        const totalExpenses = Object.values(m.expenses).reduce((a, b) => a + b, 0);
        runningBalance = runningBalance + m.placementMois + m.placementSpecial - totalExpenses;
        
        if (m.monthLabel === currentMonthLabel) {
          currentMonthBalance = runningBalance;
          foundCurrent = true;
        }
        if (m.monthLabel === endOfYearLabel) {
          endOfYearBalance = runningBalance;
          foundEnd = true;
        }
      }

      return {
        userName: user.userName,
        currentBalance: foundCurrent ? currentMonthBalance : runningBalance,
        endOfYearBalance: foundEnd ? endOfYearBalance : runningBalance,
        currentMonthLabel,
        endOfYearLabel
      };
    });
  }, [placements]);

  const handleDownloadPDF = () => {
    const element = printRef.current;
    if (!element) return;

    // Use html2pdf to download the file
    const opt = {
      margin: 10,
      filename: `Tableau_de_bord_${new Date().toISOString().slice(0, 10)}.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'landscape' }
    };

    // Temporarily hide buttons for clean capture
    const buttons = element.querySelectorAll('.no-pdf');
    buttons.forEach(b => (b as HTMLElement).style.display = 'none');

    // @ts-ignore
    window.html2pdf().set(opt).from(element).save().then(() => {
      buttons.forEach(b => (b as HTMLElement).style.display = 'flex');
    });
  };

  return (
    <div className="page" ref={printRef}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24, borderBottom: '2px solid var(--border)', paddingBottom: 16 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 24, fontWeight: 800, color: 'var(--text)', letterSpacing: '-0.025em' }}>
            {APP_NAME}
          </h1>
          <p style={{ margin: '4px 0 0 0', color: 'var(--muted)', fontSize: 14 }}>
            Tableau de bord financier en temps réel
          </p>
        </div>
        <button 
          onClick={handleDownloadPDF} 
          className="no-pdf" 
          style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600, background: '#111827', color: 'white', padding: '10px 16px' }}
        >
          <Download size={18} /> Télécharger PDF
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: 32, marginBottom: 32 }}>
        <div>
          <h3 style={{ marginBottom: 16, fontSize: 18, fontWeight: 700 }}>Soldes Placements (Mois en cours)</h3>
          <div className="kpiGrid">
            {placementStats.map(pt => (
              <div key={`current-${pt.userName}`} className="card kpi" style={{ borderTop: '4px solid #0369a1', background: '#f0f9ff' }}>
                <div className="kpiLabel" style={{ color: '#0369a1', fontWeight: 600 }}>Cumul {pt.userName}</div>
                <div className="kpiValue" style={{ fontWeight: 800 }}>{pt.currentBalance.toLocaleString('fr-FR')} €</div>
                <div style={{ fontSize: 11, color: '#0369a1', marginTop: 4, opacity: 0.8 }}>Estimation fin {pt.currentMonthLabel}</div>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h3 style={{ marginBottom: 16, fontSize: 18, fontWeight: 700 }}>Soldes Placements (Estimation Fin d'Année)</h3>
          <div className="kpiGrid">
            {placementStats.map(pt => (
              <div key={`end-${pt.userName}`} className="card kpi" style={{ borderTop: '4px solid #10b981', background: '#f0fdf4' }}>
                <div className="kpiLabel" style={{ color: '#10b981', fontWeight: 600 }}>Total {pt.userName}</div>
                <div className="kpiValue" style={{ fontWeight: 800 }}>{pt.endOfYearBalance.toLocaleString('fr-FR')} €</div>
                <div style={{ fontSize: 11, color: '#10b981', marginTop: 4, opacity: 0.8 }}>Projection au {pt.endOfYearLabel}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <h3 style={{ marginBottom: 16, fontSize: 18, fontWeight: 700 }}>Résumé Budgets Mensuels</h3>
      <div className="kpiGrid" style={{ marginBottom: 32 }}>
        {budgetSummaries.map(bs => (
          <div key={bs.owner} className="card" style={{ borderLeft: '4px solid #3b82f6', flex: 1 }}>
            <div style={{ fontWeight: 800, fontSize: 16, marginBottom: 12, color: '#1e40af', textTransform: 'uppercase' }}>{bs.owner}</div>
            <div style={{ display: 'grid', gap: 8, fontSize: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#64748b' }}>Total revenus:</span>
                <span style={{ fontWeight: 700 }}>{bs.totalRevenues.toLocaleString('fr-FR')} €</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#64748b' }}>Virement Joint:</span>
                <span style={{ fontWeight: 700 }}>{bs.virementCJ.toLocaleString('fr-FR')} €</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#64748b' }}>Total charges:</span>
                <span style={{ fontWeight: 700 }}>{bs.totalCharges.toLocaleString('fr-FR')} €</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#64748b' }}>
                  {bs.owner === 'COMPTE JOINT' ? 'Coût appartement Melies:' : 'Placement du mois:'}
                </span>
                <span style={{ fontWeight: 700 }}>{bs.totalPlacements.toLocaleString('fr-FR')} €</span>
              </div>
              <div style={{ 
                marginTop: 8, 
                paddingTop: 8, 
                borderTop: '1px solid #e2e8f0', 
                display: 'flex', 
                justifyContent: 'space-between',
                fontSize: 16,
                fontWeight: 800,
                color: bs.solde < 0 ? '#ef4444' : '#10b981'
              }}>
                <span>Solde compte:</span>
                <span>{bs.solde.toLocaleString('fr-FR')} €</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
