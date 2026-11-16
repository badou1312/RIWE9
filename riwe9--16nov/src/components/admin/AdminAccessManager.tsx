import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  KeyRound,
  Plus,
  Edit2,
  Trash2,
  CheckCircle,
  AlertCircle,
  Mail,
  Lock,
  UserPlus,
  X
} from 'lucide-react';
import { AdminCredential } from '../../types';
import {
  ADMIN_EMAILS,
  getAdminCredentials,
  saveAdminCredential,
  toggleAdminCredential,
  deleteAdminCredential,
  setLocalAdminPassword,
  isFirebaseSessionActive,
  loginWithGoogle
} from '../../services/authService';
import { isFirebaseConfigured } from '../../firebase/config';

export const AdminAccessManager: React.FC = () => {
  const [credentials, setCredentials] = useState<AdminCredential[]>([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Add / Edit modal form state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [label, setLabel] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [allowGoogleAuth, setAllowGoogleAuth] = useState(true);
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Primary local password change state
  const [newPrimaryPass, setNewPrimaryPass] = useState('');
  const [primaryPassMsg, setPrimaryPassMsg] = useState<string | null>(null);

  const loadCreds = async () => {
    setLoading(true);
    try {
      const list = await getAdminCredentials();
      setCredentials(list);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCreds();
  }, []);

  const openAddForm = () => {
    setEditingId(undefined);
    setLabel('');
    setIdentifier('');
    setPassword('');
    setAllowGoogleAuth(true);
    setIsActive(true);
    setFeedback(null);
    setIsFormOpen(true);
  };

  const openEditForm = (cred: AdminCredential) => {
    setEditingId(cred.id);
    setLabel(cred.label);
    setIdentifier(cred.identifier);
    setPassword('');
    setAllowGoogleAuth(cred.allowGoogleAuth);
    setIsActive(cred.isActive);
    setFeedback(null);
    setIsFormOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      await saveAdminCredential({
        id: editingId,
        label,
        identifier,
        password: password || undefined,
        allowGoogleAuth,
        isActive,
      });
      setIsFormOpen(false);
      setFeedback({
        type: 'ok',
        text: editingId
          ? 'Identification administrateur mise à jour avec succès.'
          : 'Nouvelle identification administrateur ajoutée avec succès.',
      });
      await loadCreds();
    } catch (err: any) {
      setFeedback({
        type: 'err',
        text: err?.message || "Impossible d'enregistrer cette identification.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (cred: AdminCredential) => {
    setFeedback(null);
    try {
      await toggleAdminCredential(cred);
      await loadCreds();
      setFeedback({
        type: 'ok',
        text: cred.isActive ? `Accès « ${cred.label} » désactivé.` : `Accès « ${cred.label} » réactivé.`,
      });
    } catch (err: any) {
      setFeedback({ type: 'err', text: err?.message || 'Erreur lors de la mise à jour.' });
    }
  };

  const handleDelete = async (cred: AdminCredential) => {
    setFeedback(null);
    try {
      await deleteAdminCredential(cred);
      setConfirmDeleteId(null);
      await loadCreds();
      setFeedback({ type: 'ok', text: `Accès « ${cred.label} » supprimé.` });
    } catch (err: any) {
      setFeedback({ type: 'err', text: err?.message || 'Erreur lors de la suppression.' });
    }
  };

  const handleUpdatePrimaryPass = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPrimaryPass.trim().length < 4) {
      setPrimaryPassMsg('Le mot de passe doit contenir au moins 4 caractères.');
      return;
    }
    setLocalAdminPassword(newPrimaryPass.trim());
    setNewPrimaryPass('');
    setPrimaryPassMsg('Mot de passe local principal mis à jour.');
    setTimeout(() => setPrimaryPassMsg(null), 3500);
  };

  const looksLikeEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identifier.trim());

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-bold text-[#2D2A26]">
            Identifications & Accès Administrateurs
          </h2>
          <p className="text-xs text-[#7C756B]">
            Ajoutez d’autres comptes (Email Google ou Identifiant + Mot de passe) pour accéder à l’administration.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddForm}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#2D2A26] hover:bg-[#3D3A36] text-white text-xs font-semibold rounded-xl shadow transition-colors"
        >
          <UserPlus className="w-4 h-4 text-[#8A9A86]" />
          <span>Ajouter une identification</span>
        </button>
      </div>

      {feedback && (
        <div
          className={`p-3 rounded-xl text-xs font-semibold flex items-center gap-2 border ${
            feedback.type === 'ok'
              ? 'bg-[#EAE4DC] border-[#70826E] text-[#2D2A26]'
              : 'bg-[#FDF0EC] border-[#F5C2B5] text-[#C06C54]'
          }`}
        >
          {feedback.type === 'ok' ? (
            <CheckCircle className="w-4 h-4 text-[#70826E] shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {isFirebaseConfigured && !isFirebaseSessionActive() && (
        <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-amber-900">
          <span>
            Connectez votre compte Google Admin principal pour synchroniser les nouveaux emails autorisés avec Cloud Firestore sur tous vos appareils.
          </span>
          <button
            type="button"
            onClick={async () => {
              try {
                await loginWithGoogle();
                await loadCreds();
                setFeedback({ type: 'ok', text: 'Session Google Firebase active !' });
              } catch (err: any) {
                setFeedback({ type: 'err', text: err?.message || 'Connexion Google annulée.' });
              }
            }}
            className="px-3 py-1.5 bg-[#2D2A26] text-white rounded-lg font-bold shrink-0"
          >
            Connecter Google
          </button>
        </div>
      )}

      {/* Additional Admin Credentials List */}
      <div className="bg-white rounded-2xl border border-[#EAE4DC] p-5 space-y-4 shadow-sm">
        <div className="flex items-center justify-between border-b border-[#F5F2EC] pb-3">
          <div className="flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-[#8A9A86]" />
            <h3 className="font-serif text-base font-bold text-[#2D2A26]">
              Identifications secondaires ({credentials.length})
            </h3>
          </div>
        </div>

        {loading ? (
          <p className="text-xs text-[#7C756B] py-4">Chargement des accès...</p>
        ) : credentials.length === 0 ? (
          <div className="p-6 text-center bg-[#FAF9F6] rounded-xl border border-dashed border-[#DDD5C9] space-y-2">
            <p className="text-xs font-semibold text-[#2D2A26]">
              Aucune autre identification ajoutée pour le moment.
            </p>
            <p className="text-[11px] text-[#7C756B]">
              Cliquez sur « Ajouter une identification » pour autoriser un second email Google ou créer un identifiant + mot de passe dédié.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {credentials.map((cred) => (
              <div
                key={cred.id}
                className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  cred.isActive ? 'bg-[#FAF9F6] border-[#EAE4DC]' : 'bg-amber-50/30 border-amber-200 opacity-80'
                }`}
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-sm text-[#2D2A26]">{cred.label}</span>
                    <span
                      className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                        cred.isActive ? 'bg-[#EAE4DC] text-[#70826E]' : 'bg-red-50 text-red-600'
                      }`}
                    >
                      {cred.isActive ? 'Actif' : 'Désactivé'}
                    </span>
                    {cred.allowGoogleAuth && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-50 text-blue-700">
                        Google Sign-In
                      </span>
                    )}
                    {cred.passwordHash && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#EFEAE2] text-[#4A453F]">
                        Mot de passe
                      </span>
                    )}
                  </div>
                  <p className="text-xs font-mono text-[#4A453F] truncate">{cred.identifier}</p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleToggle(cred)}
                    className="px-2.5 py-1.5 bg-white border border-[#EAE4DC] hover:bg-[#F7F4EE] rounded-lg text-[11px] font-semibold text-[#4A453F]"
                  >
                    {cred.isActive ? 'Désactiver' : 'Activer'}
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditForm(cred)}
                    className="p-1.5 bg-white border border-[#EAE4DC] hover:bg-[#F7F4EE] rounded-lg text-[#4A453F]"
                    title="Modifier"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>

                  {confirmDeleteId === cred.id ? (
                    <div className="flex items-center gap-1 bg-[#FDF0EC] border border-[#F5C2B5] px-2 py-1 rounded-lg">
                      <button
                        type="button"
                        onClick={() => handleDelete(cred)}
                        className="text-[11px] font-bold text-[#C06C54] hover:underline px-1"
                      >
                        Confirmer
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="text-[11px] text-[#7C756B] px-1"
                      >
                        Annuler
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(cred.id)}
                      className="p-1.5 text-[#C06C54] hover:bg-[#FDF0EC] rounded-lg"
                      title="Supprimer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Primary Admins & Password */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl border border-[#EAE4DC] p-5 space-y-3 shadow-sm">
          <div className="flex items-center gap-2 border-b border-[#F5F2EC] pb-2">
            <ShieldCheck className="w-4 h-4 text-[#70826E]" />
            <h3 className="font-serif text-sm font-bold text-[#2D2A26]">
              Administrateurs principaux (protégés)
            </h3>
          </div>
          <ul className="space-y-1.5 text-xs text-[#4A453F] font-mono">
            {ADMIN_EMAILS.slice(0, 3).map((em) => (
              <li key={em} className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-[#8A9A86]" />
                <span>{em}</span>
              </li>
            ))}
          </ul>
          <p className="text-[11px] text-[#7C756B] leading-relaxed">
            Accès rapide admin : ajoutez <code className="bg-[#FAF9F6] px-1 rounded">?admin=1</code> ou <code className="bg-[#FAF9F6] px-1 rounded">#admin</code> à l’URL, utilisez <code className="bg-[#FAF9F6] px-1 rounded">Ctrl+Shift+A</code>, ou passez par l’icône Compte.
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-[#EAE4DC] p-5 space-y-3 shadow-sm">
          <div className="flex items-center gap-2 border-b border-[#F5F2EC] pb-2">
            <Lock className="w-4 h-4 text-[#8A9A86]" />
            <h3 className="font-serif text-sm font-bold text-[#2D2A26]">
              Mot de passe local principal
            </h3>
          </div>
          <form onSubmit={handleUpdatePrimaryPass} className="space-y-2.5 text-xs">
            <input
              type="password"
              value={newPrimaryPass}
              onChange={(e) => setNewPrimaryPass(e.target.value)}
              placeholder="Nouveau mot de passe (min. 4 caractères)"
              className="w-full px-3 py-2 bg-white border border-[#EAE4DC] rounded-xl focus:outline-none focus:border-[#8A9A86]"
            />
            <button
              type="submit"
              className="px-4 py-2 bg-[#2D2A26] hover:bg-[#3D3A36] text-white rounded-xl font-bold"
            >
              Mettre à jour
            </button>
            {primaryPassMsg && (
              <p className="text-[11px] font-semibold text-[#70826E]">{primaryPassMsg}</p>
            )}
          </form>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
          <div
            className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl border border-[#EAE4DC] p-6 space-y-4 my-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#EAE4DC] pb-3">
              <div className="flex items-center gap-2">
                <Plus className="w-4 h-4 text-[#8A9A86]" />
                <h3 className="font-serif text-lg font-bold text-[#2D2A26]">
                  {editingId ? 'Modifier l’identification' : 'Nouvelle identification Admin'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                className="p-1.5 text-[#7C756B] hover:text-[#2D2A26]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-[#4A453F] mb-1">
                  Nom / Libellé *
                </label>
                <input
                  type="text"
                  required
                  value={label}
                  onChange={(e) => setLabel(e.target.value)}
                  placeholder="Ex : Associé, Gérant, Compte Secours"
                  className="w-full px-3 py-2.5 bg-white border border-[#EAE4DC] rounded-xl focus:outline-none focus:border-[#8A9A86]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#4A453F] mb-1">
                  Email Google ou Identifiant personnalisé *
                </label>
                <input
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="Ex : collegue@gmail.com ou admin2"
                  className="w-full px-3 py-2.5 bg-white border border-[#EAE4DC] rounded-xl font-mono focus:outline-none focus:border-[#8A9A86]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#4A453F] mb-1">
                  {editingId
                    ? 'Nouveau mot de passe (laisser vide pour conserver)'
                    : 'Mot de passe de connexion'}
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min. 4 caractères (optionnel si Google uniquement)"
                  className="w-full px-3 py-2.5 bg-white border border-[#EAE4DC] rounded-xl focus:outline-none focus:border-[#8A9A86]"
                />
              </div>

              {looksLikeEmail && (
                <label className="flex items-start gap-2 cursor-pointer font-semibold text-[#2D2A26] p-3 bg-[#FAF9F6] rounded-xl border border-[#EAE4DC]">
                  <input
                    type="checkbox"
                    checked={allowGoogleAuth}
                    onChange={(e) => setAllowGoogleAuth(e.target.checked)}
                    className="rounded border-[#EAE4DC] text-[#70826E] mt-0.5"
                  />
                  <span>
                    Autoriser aussi la connexion via « Continuer avec Google »
                    <span className="block font-normal text-[11px] text-[#7C756B]">
                      Accorde l’accès Admin + droits Cloud Firestore sur tous les appareils avec cet email Google.
                    </span>
                  </span>
                </label>
              )}

              <label className="flex items-center gap-2 cursor-pointer font-semibold text-[#2D2A26]">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="rounded border-[#EAE4DC] text-[#70826E]"
                />
                <span>Accès actif immédiatement</span>
              </label>

              <div className="pt-3 border-t border-[#EAE4DC] flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="px-4 py-2 border border-[#EAE4DC] rounded-xl font-semibold text-[#4A453F]"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 bg-[#2D2A26] hover:bg-[#3D3A36] text-white rounded-xl font-bold disabled:opacity-50"
                >
                  {saving ? 'Enregistrement...' : 'Enregistrer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
