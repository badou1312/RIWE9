import React, { useState, useRef } from 'react';
import {
  Download,
  Upload,
  HardDrive,
  CheckCircle,
  AlertCircle,
  FileJson,
  RefreshCw,
  ShieldCheck
} from 'lucide-react';
import { Product, Category, Order, Promotion, StoreBackupPayload } from '../../types';
import {
  downloadStoreBackupJson,
  parseAndValidateBackupJson,
  restoreStoreBackup
} from '../../services/storeService';
import { isFirebaseConfigured } from '../../firebase/config';
import { isFirebaseSessionActive } from '../../services/authService';

interface BackupRestoreManagerProps {
  products: Product[];
  categories: Category[];
  orders: Order[];
  promotions: Promotion[];
  onRefreshData: () => void;
}

export const BackupRestoreManager: React.FC<BackupRestoreManagerProps> = ({
  products,
  categories,
  orders,
  promotions,
  onRefreshData,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [exporting, setExporting] = useState(false);
  const [exportSuccessMsg, setExportSuccessMsg] = useState<string | null>(null);

  const [pendingBackup, setPendingBackup] = useState<StoreBackupPayload | null>(null);
  const [pendingFileName, setPendingFileName] = useState<string>('');
  const [syncFirebaseOnRestore, setSyncFirebaseOnRestore] = useState<boolean>(true);
  const [restoring, setRestoring] = useState(false);
  const [restoreError, setRestoreError] = useState<string | null>(null);
  const [restoreSuccessMsg, setRestoreSuccessMsg] = useState<string | null>(null);

  const handleDownloadBackup = async () => {
    setExporting(true);
    setExportSuccessMsg(null);
    try {
      const backup = await downloadStoreBackupJson();
      setExportSuccessMsg(
        `Sauvegarde exportée avec succès (${backup.data.products.length} produits, ${backup.data.categories.length} catégories, ${backup.data.orders.length} commandes, ${backup.data.promotions.length} promos et toutes les sections du site).`
      );
    } catch (err: any) {
      setRestoreError(err?.message || "Erreur lors de la création de la sauvegarde.");
    } finally {
      setExporting(false);
    }
  };

  const handleFileSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setRestoreError(null);
    setRestoreSuccessMsg(null);
    setPendingBackup(null);

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = String(event.target?.result || '');
        const validated = parseAndValidateBackupJson(text);
        setPendingBackup(validated);
        setPendingFileName(file.name);
      } catch (err: any) {
        setRestoreError(err?.message || "Fichier de sauvegarde .json invalide.");
      }
    };
    reader.readAsText(file, 'utf-8');
    e.target.value = '';
  };

  const handleConfirmRestore = async () => {
    if (!pendingBackup) return;
    setRestoring(true);
    setRestoreError(null);
    setRestoreSuccessMsg(null);

    try {
      const result = await restoreStoreBackup(
        pendingBackup,
        syncFirebaseOnRestore && isFirebaseConfigured && isFirebaseSessionActive()
      );
      setRestoreSuccessMsg(
        `Restauration terminée : ${result.products} produit(s), ${result.categories} catégorie(s), ${result.orders} commande(s), ${result.promotions} promo(s) et réglages/sections restaurés${
          result.syncedToFirebase ? ' et synchronisés vers Cloud Firestore.' : ' localement.'
        }`
      );
      setPendingBackup(null);
      setPendingFileName('');
      onRefreshData();
    } catch (err: any) {
      setRestoreError(err?.message || "Erreur lors de la restauration de la sauvegarde.");
    } finally {
      setRestoring(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="font-serif text-2xl font-bold text-[#2D2A26]">
          Sauvegarde Locale & Restauration (.json)
        </h2>
        <p className="text-xs text-[#7C756B]">
          Exportez une copie complète de votre boutique sur votre appareil et restaurez-la à tout moment depuis un fichier .json.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Card 1: Export Local Backup */}
        <div className="bg-white rounded-2xl border border-[#EAE4DC] p-6 space-y-4 shadow-sm flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-[#EAE4DC] flex items-center justify-center text-[#70826E]">
                <HardDrive className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-serif text-base font-bold text-[#2D2A26]">
                  Créer une sauvegarde locale
                </h3>
                <p className="text-[11px] text-[#7C756B]">Format universel JSON (.json)</p>
              </div>
            </div>

            <div className="p-3.5 bg-[#FAF9F6] rounded-xl border border-[#EAE4DC] space-y-1.5 text-xs text-[#4A453F]">
              <p className="font-bold text-[#2D2A26] mb-1">Contenu inclus dans le fichier :</p>
              <div className="flex justify-between">
                <span>Produits du catalogue :</span>
                <span className="font-mono font-bold">{products.length}</span>
              </div>
              <div className="flex justify-between">
                <span>Catégories :</span>
                <span className="font-mono font-bold">{categories.length}</span>
              </div>
              <div className="flex justify-between">
                <span>Commandes clients :</span>
                <span className="font-mono font-bold">{orders.length}</span>
              </div>
              <div className="flex justify-between">
                <span>Codes promotionnels :</span>
                <span className="font-mono font-bold">{promotions.length}</span>
              </div>
              <div className="flex justify-between">
                <span>Sections, avis & réglages :</span>
                <span className="font-bold text-[#70826E]">Inclus</span>
              </div>
            </div>

            {exportSuccessMsg && (
              <div className="p-3 bg-[#EAE4DC] border border-[#70826E] text-[#2D2A26] rounded-xl text-[11px] font-semibold flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-[#70826E] shrink-0 mt-0.5" />
                <span>{exportSuccessMsg}</span>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={handleDownloadBackup}
            disabled={exporting}
            className="w-full py-3 px-4 bg-[#2D2A26] hover:bg-[#3D3A36] text-white text-xs font-bold rounded-xl shadow flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
          >
            <Download className="w-4 h-4 text-[#D4A39D]" />
            <span>{exporting ? 'Préparation...' : 'Télécharger la sauvegarde (.json)'}</span>
          </button>
        </div>

        {/* Card 2: Restore from .json */}
        <div className="bg-white rounded-2xl border border-[#EAE4DC] p-6 space-y-4 shadow-sm flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-[#FDF0EC] flex items-center justify-center text-[#C06C54]">
                <Upload className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-serif text-base font-bold text-[#2D2A26]">
                  Restaurer depuis un fichier .json
                </h3>
                <p className="text-[11px] text-[#7C756B]">Importez une sauvegarde précédente</p>
              </div>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleFileSelected}
              className="hidden"
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-full p-5 border-2 border-dashed border-[#DDD5C9] hover:border-[#8A9A86] rounded-xl bg-[#FAF9F6] hover:bg-[#F7F4EE] transition-colors text-center space-y-1.5 cursor-pointer"
            >
              <FileJson className="w-7 h-7 text-[#8A9A86] mx-auto" />
              <p className="text-xs font-bold text-[#2D2A26]">
                Cliquez pour choisir un fichier .json
              </p>
              <p className="text-[11px] text-[#7C756B]">
                Ex : riwaq_sauvegarde_2026-11-15.json
              </p>
            </button>

            {restoreError && (
              <div className="p-3 bg-[#FDF0EC] border border-[#F5C2B5] text-[#C06C54] rounded-xl text-[11px] font-semibold flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{restoreError}</span>
              </div>
            )}

            {restoreSuccessMsg && (
              <div className="p-3 bg-[#EAE4DC] border border-[#70826E] text-[#2D2A26] rounded-xl text-[11px] font-semibold flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-[#70826E] shrink-0 mt-0.5" />
                <span>{restoreSuccessMsg}</span>
              </div>
            )}

            {pendingBackup && (
              <div className="p-3.5 bg-[#F7F4EE] rounded-xl border border-[#8A9A86] space-y-2.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#2D2A26] truncate">{pendingFileName}</span>
                  <span className="text-[10px] bg-[#70826E] text-white px-2 py-0.5 rounded font-bold uppercase shrink-0">
                    Prêt
                  </span>
                </div>
                <p className="text-[11px] text-[#7C756B]">
                  Exportée le : {new Date(pendingBackup.exportedAt).toLocaleString('fr-TN')}
                </p>
                <div className="grid grid-cols-2 gap-1 text-[11px] text-[#4A453F]">
                  <span>• {pendingBackup.data.products.length} produits</span>
                  <span>• {pendingBackup.data.categories.length} catégories</span>
                  <span>• {pendingBackup.data.orders.length} commandes</span>
                  <span>• {pendingBackup.data.promotions.length} promos</span>
                </div>

                {isFirebaseConfigured && isFirebaseSessionActive() && (
                  <label className="flex items-center gap-2 text-[11px] font-semibold text-[#2D2A26] pt-1 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={syncFirebaseOnRestore}
                      onChange={(e) => setSyncFirebaseOnRestore(e.target.checked)}
                      className="rounded border-[#EAE4DC] text-[#70826E]"
                    />
                    <span>Synchroniser aussi vers Cloud Firestore</span>
                  </label>
                )}

                <div className="flex gap-2 pt-1">
                  <button
                    type="button"
                    onClick={handleConfirmRestore}
                    disabled={restoring}
                    className="flex-1 py-2 bg-[#70826E] hover:bg-[#5E705C] text-white rounded-lg font-bold flex items-center justify-center gap-1.5 disabled:opacity-50"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${restoring ? 'animate-spin' : ''}`} />
                    <span>{restoring ? 'Restauration...' : 'Confirmer et Restaurer'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPendingBackup(null);
                      setPendingFileName('');
                    }}
                    className="px-3 py-2 bg-white border border-[#EAE4DC] rounded-lg font-semibold text-[#4A453F]"
                  >
                    Annuler
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="pt-2 border-t border-[#F5F2EC] flex items-center gap-2 text-[11px] text-[#7C756B]">
            <ShieldCheck className="w-4 h-4 text-[#70826E] shrink-0" />
            <span>Validation stricte du format JSON avant toute modification.</span>
          </div>
        </div>
      </div>
    </div>
  );
};
