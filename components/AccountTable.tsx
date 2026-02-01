
import React, { useMemo, useState } from 'react';
// Import HistoryAction to ensure type compatibility with App.tsx
import { AccountSheet, Transaction, UserRole, HistoryAction } from '../types';

type Props = {
  sheets: AccountSheet[];
  activeSheetId: string;
  setActiveSheetId: (id: string) => void;
  onUpdateSheet: (sheetId: string, next: AccountSheet) => void;
  role: UserRole;
  // Use HistoryAction for the log callback
  onLog: (details: string, action: HistoryAction) => void;
};

const uid = () => Math.random().toString(36).slice(2) + Date.now().toString(36);

export default function AccountTable({
  sheets,
  activeSheetId,
  setActiveSheetId,
  onUpdateSheet,
  role,
  onLog,
}: Props) {
  const sheet = sheets.find(s => s.id === activeSheetId) ?? sheets[0];

  const [q, setQ] = useState('');
  const [draft, setDraft] = useState<Omit<Transaction, 'id'>>({
    date: new Date().toISOString().slice(0, 10),
    label: '',
    category: '',
    type: 'debit',
    amount: 0,
    account: '',
    note: '',
  });

  const filtered = useMemo(() => {
    const qq = q.trim().toLowerCase();
    if (!qq) return sheet.transactions;
    return sheet.transactions.filter(t =>
      [t.date, t.label, t.category ?? '', t.account, t.note ?? '']
        .join(' ')
        .toLowerCase()
        .includes(qq)
    );
  }, [sheet.transactions, q]);

  const credits = useMemo(
    () => sheet.transactions.filter(t => t.type === 'credit').reduce((a, t) => a + t.amount, 0),
    [sheet.transactions]
  );
  const debits = useMemo(
    () => sheet.transactions.filter(t => t.type === 'debit').reduce((a, t) => a + t.amount, 0),
    [sheet.transactions]
  );
  const balance = sheet.openingBalance + credits - debits;

  const canEdit = role === 'admin';

  const updateOpening = (val: number) => {
    const next: AccountSheet = { ...sheet, openingBalance: val };
    onUpdateSheet(sheet.id, next);
    onLog(`${sheet.name} -> solde initial = ${val}`, 'edit_opening');
  };

  const addTx = () => {
    if (!canEdit) return;
    if (!draft.label.trim() || draft.amount <= 0) return;

    const nextTx: Transaction = { id: uid(), ...draft, amount: Number(draft.amount) };
    const next: AccountSheet = { ...sheet, transactions: [nextTx, ...sheet.transactions] };
    onUpdateSheet(sheet.id, next);
    onLog(`${sheet.name} -> ajout: ${nextTx.date} ${nextTx.label} ${nextTx.type} ${nextTx.amount}`, 'add_tx');

    setDraft(d => ({ ...d, label: '', amount: 0, account: '', category: '', note: '' }));
  };

  const editTx = (id: string, patch: Partial<Transaction>) => {
    if (!canEdit) return;
    const nextTxs = sheet.transactions.map(t => (t.id === id ? { ...t, ...patch } : t));
    onUpdateSheet(sheet.id, { ...sheet, transactions: nextTxs });
    onLog(`${sheet.name} -> modif: ${id}`, 'edit_tx');
  };

  const deleteTx = (id: string) => {
    if (!canEdit) return;
    const nextTxs = sheet.transactions.filter(t => t.id !== id);
    onUpdateSheet(sheet.id, { ...sheet, transactions: nextTxs });
    onLog(`${sheet.name} -> suppression: ${id}`, 'delete_tx');
  };

  return (
    <div style={{ padding: 16 }}>
      <h2 style={{ marginTop: 0 }}>Comptes</h2>

      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
        <select value={sheet.id} onChange={(e) => setActiveSheetId(e.target.value)} style={{ padding: 10 }}>
          {sheets.map(s => (
            <option key={s.id} value={s.id}>{s.name}</option>
          ))}
        </select>

        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Rechercher (libellé, compte, note...)"
          style={{ padding: 10, minWidth: 260, flex: '1 1 260px' }}
        />

        <div style={{ border: '1px solid #eee', borderRadius: 12, padding: '10px 12px' }}>
          Solde: {balance.toLocaleString('fr-FR')} €
        </div>
      </div>

      <div style={{ marginTop: 12, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        <div style={{ border: '1px solid #eee', borderRadius: 12, padding: 12, minWidth: 220 }}>
          Solde initial
          <div style={{ marginTop: 6 }}>
            <input
              type="number"
              disabled={!canEdit}
              value={sheet.openingBalance}
              onChange={(e) => updateOpening(Number(e.target.value))}
              style={{ padding: 10, width: '100%' }}
            />
          </div>
        </div>

        <div style={{ border: '1px solid #eee', borderRadius: 12, padding: 12, minWidth: 220 }}>
          Crédits: {credits.toLocaleString('fr-FR')} €<br />
          Débits: {debits.toLocaleString('fr-FR')} €
        </div>
      </div>

      <div style={{ marginTop: 16, border: '1px solid #ddd', borderRadius: 12, padding: 12 }}>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <input
            disabled={!canEdit}
            type="date"
            value={draft.date}
            onChange={(e) => setDraft(d => ({ ...d, date: e.target.value }))}
            style={{ padding: 10 }}
          />
          <input
            disabled={!canEdit}
            value={draft.label}
            onChange={(e) => setDraft(d => ({ ...d, label: e.target.value }))}
            placeholder="Libellé"
            style={{ padding: 10, flex: '1 1 240px' }}
          />
          <input
            disabled={!canEdit}
            value={draft.category}
            onChange={(e) => setDraft(d => ({ ...d, category: e.target.value }))}
            placeholder="Catégorie"
            style={{ padding: 10, flex: '1 1 160px' }}
          />
          <select
            disabled={!canEdit}
            value={draft.type}
            onChange={(e) => setDraft(d => ({ ...d, type: e.target.value as any }))}
            style={{ padding: 10 }}
          >
            <option value="debit">débit</option>
            <option value="credit">crédit</option>
          </select>
          <input
            disabled={!canEdit}
            type="number"
            value={draft.amount}
            onChange={(e) => setDraft(d => ({ ...d, amount: Number(e.target.value) }))}
            placeholder="Montant"
            style={{ padding: 10, width: 140 }}
          />
          <input
            disabled={!canEdit}
            value={draft.account}
            onChange={(e) => setDraft(d => ({ ...d, account: e.target.value }))}
            placeholder="Compte (ex: 512)"
            style={{ padding: 10, width: 180 }}
          />
          <button disabled={!canEdit} onClick={addTx} style={{ padding: '10px 14px', cursor: 'pointer' }}>
            Ajouter
          </button>
        </div>
      </div>

      <div style={{ marginTop: 16, overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: 0 }}>
          <thead>
            <tr>
              {['Date', 'Libellé', 'Catégorie', 'Type', 'Montant', 'Compte', 'Note', ''].map(h => (
                <th key={h} style={{ textAlign: 'left', padding: 10, borderBottom: '1px solid #eee' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map(t => (
              <tr key={t.id}>
                <td style={{ padding: 10, borderBottom: '1px solid #f2f2f2' }}>{t.date}</td>

                <td style={{ padding: 10, borderBottom: '1px solid #f2f2f2' }}>
                  {canEdit ? (
                    <input
                      value={t.label}
                      onChange={(e) => editTx(t.id, { label: e.target.value })}
                      style={{ padding: 8, width: '100%' }}
                    />
                  ) : t.label}
                </td>

                <td style={{ padding: 10, borderBottom: '1px solid #f2f2f2' }}>
                  {canEdit ? (
                    <input
                      value={t.category ?? ''}
                      onChange={(e) => editTx(t.id, { category: e.target.value })}
                      style={{ padding: 8, width: '100%' }}
                    />
                  ) : (t.category ?? '')}
                </td>

                <td style={{ padding: 10, borderBottom: '1px solid #f2f2f2' }}>
                  {canEdit ? (
                    <select
                      value={t.type}
                      onChange={(e) => editTx(t.id, { type: e.target.value as any })}
                      style={{ padding: 8 }}
                    >
                      <option value="debit">débit</option>
                      <option value="credit">crédit</option>
                    </select>
                  ) : t.type}
                </td>

                <td style={{ padding: 10, borderBottom: '1px solid #f2f2f2' }}>
                  {canEdit ? (
                    <input
                      type="number"
                      value={t.amount}
                      onChange={(e) => editTx(t.id, { amount: Number(e.target.value) })}
                      style={{ padding: 8, width: 120 }}
                    />
                  ) : `${t.amount.toLocaleString('fr-FR')} €`}
                </td>

                <td style={{ padding: 10, borderBottom: '1px solid #f2f2f2' }}>
                  {canEdit ? (
                    <input
                      value={t.account}
                      onChange={(e) => editTx(t.id, { account: e.target.value })}
                      style={{ padding: 8, width: '100%' }}
                    />
                  ) : t.account}
                </td>

                <td style={{ padding: 10, borderBottom: '1px solid #f2f2f2' }}>
                  {canEdit ? (
                    <input
                      value={t.note ?? ''}
                      onChange={(e) => editTx(t.id, { note: e.target.value })}
                      style={{ padding: 8, width: '100%' }}
                    />
                  ) : (t.note ?? '')}
                </td>

                <td style={{ padding: 10, borderBottom: '1px solid #f2f2f2' }}>
                  {canEdit ? (
                    <button onClick={() => deleteTx(t.id)} style={{ padding: '8px 10px', cursor: 'pointer' }}>
                      Suppr
                    </button>
                  ) : null}
                </td>
              </tr>
            ))}

            {filtered.length === 0 ? (
              <tr>
                <td colSpan={8} style={{ padding: 12, opacity: 0.7 }}>
                  Aucun résultat
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
