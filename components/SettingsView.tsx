
import React, { useState } from 'react';
import { User, UserRole } from '../types';
import { ShieldCheck, Key, Check, Users, UserPlus, Trash2, Save, X } from 'lucide-react';

type Props = {
  currentUser: User;
  allUsers: User[];
  onUpdateUsers: (updatedUsers: User[]) => void;
};

const uid = () => Math.random().toString(36).slice(2) + Date.now().toString(36);

export default function SettingsView({ currentUser, allUsers, onUpdateUsers }: Props) {
  // État pour le changement de PIN personnel
  const [oldPin, setOldPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [status, setStatus] = useState<{ type: 'error' | 'success', message: string } | null>(null);

  // État pour la gestion administrative (Admins seulement)
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editPin, setEditPin] = useState('');
  const [editRole, setEditRole] = useState<UserRole>('viewer');

  const isAdmin = currentUser.role === 'admin';

  // --- ACTIONS PERSONNELLES ---
  const handleUpdateMyPin = () => {
    if (oldPin !== currentUser.pin) {
      setStatus({ type: 'error', message: "L'ancien code PIN est incorrect." });
      return;
    }
    if (newPin.length < 4) {
      setStatus({ type: 'error', message: "Le nouveau code doit comporter au moins 4 chiffres." });
      return;
    }
    if (newPin !== confirmPin) {
      setStatus({ type: 'error', message: "Les nouveaux codes ne correspondent pas." });
      return;
    }

    const nextUsers = allUsers.map(u => u.id === currentUser.id ? { ...u, pin: newPin } : u);
    onUpdateUsers(nextUsers);
    setStatus({ type: 'success', message: "Votre code PIN a été mis à jour avec succès !" });
    setOldPin('');
    setNewPin('');
    setConfirmPin('');
  };

  // --- ACTIONS ADMINISTRATIVES ---
  const startEditing = (user: User) => {
    setEditingUserId(user.id);
    setEditName(user.name);
    setEditPin(user.pin || '');
    setEditRole(user.role);
  };

  const saveUserChanges = (id: string) => {
    if (!editName.trim()) return;
    const nextUsers = allUsers.map(u => u.id === id ? { ...u, name: editName, pin: editPin, role: editRole } : u);
    onUpdateUsers(nextUsers);
    setEditingUserId(null);
  };

  const addNewUser = () => {
    const name = window.prompt("Nom du nouvel utilisateur :");
    if (!name || !name.trim()) return;
    const newUser: User = {
      id: uid(),
      name: name.trim(),
      role: 'viewer',
      pin: '0000'
    };
    onUpdateUsers([...allUsers, newUser]);
  };

  const deleteUser = (id: string, name: string) => {
    if (id === currentUser.id) {
      alert("Vous ne pouvez pas supprimer votre propre compte.");
      return;
    }
    if (!window.confirm(`Voulez-vous vraiment supprimer l'utilisateur "${name}" ?`)) return;
    onUpdateUsers(allUsers.filter(u => u.id !== id));
  };

  return (
    <div style={{ padding: 32, maxWidth: 900 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 32 }}>
        <div style={{ background: '#111827', color: 'white', padding: 8, borderRadius: 10 }}>
          <Key size={24} />
        </div>
        <h2 style={{ margin: 0, fontSize: 24, fontWeight: 800 }}>Mon Profil & Sécurité</h2>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: isAdmin ? '1fr 1fr' : '1fr', gap: 32 }}>
        
        {/* SECTION 1: CHANGEMENT DE PIN (POUR TOUS) */}
        <div>
          <div className="card" style={{ padding: 24, height: '100%' }}>
            <h3 style={{ margin: '0 0 16px 0', fontSize: 18, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
              <ShieldCheck size={20} className="text-emerald-600" /> Sécurité Personnelle
            </h3>
            <p style={{ fontSize: 14, color: '#64748b', marginBottom: 24 }}>
              Modifiez votre propre code PIN d'accès.
            </p>

            <div style={{ display: 'grid', gap: 16 }}>
              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#4b5563', marginBottom: 6 }}>Ancien code PIN</label>
                <input 
                  type="password" 
                  inputMode="numeric"
                  value={oldPin} 
                  onChange={e => setOldPin(e.target.value)}
                  placeholder="••••"
                  style={{ width: '100%' }}
                />
              </div>

              <div style={{ height: 1, background: '#e5e7eb', margin: '8px 0' }} />

              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#4b5563', marginBottom: 6 }}>Nouveau code PIN</label>
                <input 
                  type="password" 
                  inputMode="numeric"
                  value={newPin} 
                  onChange={e => setNewPin(e.target.value)}
                  placeholder="Min. 4 chiffres"
                  style={{ width: '100%' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#4b5563', marginBottom: 6 }}>Confirmer le nouveau code</label>
                <input 
                  type="password" 
                  inputMode="numeric"
                  value={confirmPin} 
                  onChange={e => setConfirmPin(e.target.value)}
                  placeholder="••••"
                  style={{ width: '100%' }}
                />
              </div>
            </div>

            {status && (
              <div style={{ 
                marginTop: 20, 
                padding: 12, 
                borderRadius: 10, 
                background: status.type === 'error' ? '#fef2f2' : '#f0fdf4',
                border: `1px solid ${status.type === 'error' ? '#fecaca' : '#bbf7d0'}`,
                color: status.type === 'error' ? '#b91c1c' : '#15803d',
                fontSize: 13,
                display: 'flex',
                alignItems: 'center',
                gap: 8
              }}>
                {status.type === 'success' ? <Check size={16} /> : null}
                {status.message}
              </div>
            )}

            <button 
              onClick={handleUpdateMyPin}
              disabled={!oldPin || !newPin || !confirmPin}
              style={{ 
                marginTop: 24, 
                width: '100%', 
                background: '#111827', 
                color: 'white', 
                fontWeight: 700,
                opacity: (!oldPin || !newPin || !confirmPin) ? 0.5 : 1
              }}
            >
              Mettre à jour mon PIN
            </button>
          </div>
        </div>

        {/* SECTION 2: GESTION DES UTILISATEURS (ADMINS SEULEMENT) */}
        {isAdmin && (
          <div>
            <div className="card" style={{ padding: 24, height: '100%' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <h3 style={{ margin: 0, fontSize: 18, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Users size={20} className="text-blue-600" /> Gestion des Utilisateurs
                </h3>
                <button onClick={addNewUser} style={{ padding: '6px 12px', background: '#f0f9ff', color: '#0369a1', border: '1px solid #bae6fd', fontSize: 12, fontWeight: 700, borderRadius: 20, display: 'flex', alignItems: 'center', gap: 4 }}>
                  <UserPlus size={14} /> Ajouter
                </button>
              </div>

              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                  <thead>
                    <tr style={{ textAlign: 'left', color: '#64748b', borderBottom: '1px solid #e2e8f0' }}>
                      <th style={{ padding: '8px 4px' }}>Nom</th>
                      <th style={{ padding: '8px 4px' }}>Rôle</th>
                      <th style={{ padding: '8px 4px' }}>PIN</th>
                      <th style={{ padding: '8px 4px' }}></th>
                    </tr>
                  </thead>
                  <tbody>
                    {allUsers.map(u => (
                      <tr key={u.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                        <td style={{ padding: '12px 4px' }}>
                          {editingUserId === u.id ? (
                            <input value={editName} onChange={e => setEditName(e.target.value)} style={{ padding: '4px 8px', width: 100 }} />
                          ) : (
                            <span style={{ fontWeight: 600 }}>{u.name} {u.id === currentUser.id && "(Moi)"}</span>
                          )}
                        </td>
                        <td style={{ padding: '12px 4px' }}>
                          {editingUserId === u.id ? (
                            <select value={editRole} onChange={e => setEditRole(e.target.value as UserRole)} style={{ padding: '4px 4px', fontSize: 11 }}>
                              <option value="admin">Admin</option>
                              <option value="viewer">Consultation</option>
                            </select>
                          ) : (
                            <span style={{ fontSize: 11, background: u.role === 'admin' ? '#fef3c7' : '#f1f5f9', color: u.role === 'admin' ? '#92400e' : '#475569', padding: '2px 6px', borderRadius: 4 }}>
                              {u.role === 'admin' ? 'Admin' : 'Consultation'}
                            </span>
                          )}
                        </td>
                        <td style={{ padding: '12px 4px' }}>
                          {editingUserId === u.id ? (
                            <input value={editPin} onChange={e => setEditPin(e.target.value)} style={{ padding: '4px 8px', width: 60 }} />
                          ) : (
                            <span style={{ color: '#94a3b8' }}>••••</span>
                          )}
                        </td>
                        <td style={{ padding: '12px 4px', textAlign: 'right' }}>
                          <div style={{ display: 'flex', gap: 4, justifyContent: 'flex-end' }}>
                            {editingUserId === u.id ? (
                              <>
                                <button onClick={() => saveUserChanges(u.id)} style={{ color: '#10b981', padding: 4 }} title="Enregistrer"><Save size={16} /></button>
                                <button onClick={() => setEditingUserId(null)} style={{ color: '#64748b', padding: 4 }} title="Annuler"><X size={16} /></button>
                              </>
                            ) : (
                              <>
                                <button onClick={() => startEditing(u)} style={{ color: '#64748b', padding: 4 }} title="Modifier">✏️</button>
                                <button onClick={() => deleteUser(u.id, u.name)} style={{ color: '#ef4444', padding: 4 }} title="Supprimer"><Trash2 size={16} /></button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>

      <div style={{ marginTop: 24, display: 'flex', alignItems: 'center', gap: 10, padding: '12px 16px', background: '#f8fafc', borderRadius: 12, border: '1px solid #e2e8f0' }}>
        <ShieldCheck size={18} style={{ color: '#10b981' }} />
        <span style={{ fontSize: 12, color: '#64748b' }}>Les données sont stockées de manière sécurisée dans votre navigateur actuel.</span>
      </div>
    </div>
  );
}
