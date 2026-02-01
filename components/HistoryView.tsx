
import React from 'react';
import { HistoryLog } from '../types';
import { RefreshCw } from 'lucide-react';

export default function HistoryView({ history, onReset }: { history: HistoryLog[], onReset: () => void }) {
  return (
    <div style={{ padding: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <h2 style={{ margin: 0 }}>Historique des actions</h2>
        <button 
          onClick={onReset}
          style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: 8, 
            background: '#fee2e2', 
            color: '#ef4444', 
            borderColor: '#fecaca',
            fontWeight: 700,
            fontSize: 12
          }}
        >
          <RefreshCw size={14} /> RÉINITIALISER TOUTES LES DONNÉES
        </button>
      </div>

      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: 0 }}>
          <thead>
            <tr>
              {['Date', 'Utilisateur', 'Action', 'Détails'].map(h => (
                <th key={h} style={{ textAlign: 'left', padding: 10, borderBottom: '1px solid #eee' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {history.map(h => (
              <tr key={h.id}>
                <td style={{ padding: 10, borderBottom: '1px solid #f2f2f2' }}>
                  {new Date(h.at).toLocaleString('fr-FR')}
                </td>
                <td style={{ padding: 10, borderBottom: '1px solid #f2f2f2' }}>{h.userName}</td>
                <td style={{ padding: 10, borderBottom: '1px solid #f2f2f2' }}>{h.action}</td>
                <td style={{ padding: 10, borderBottom: '1px solid #f2f2f2' }}>{h.details}</td>
              </tr>
            ))}
            {history.length === 0 ? (
              <tr>
                <td colSpan={4} style={{ padding: 12, opacity: 0.7 }}>Aucune action enregistrée</td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
