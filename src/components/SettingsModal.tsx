import React, { useState } from 'react';
import { useAppStore } from '../store';
import { motion, AnimatePresence } from 'motion/react';
import { X, Globe, Trash2, Download, Upload, AlertTriangle, Check } from 'lucide-react';
import { cn } from '../lib/utils';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function SettingsModal({ isOpen, onClose }: SettingsModalProps) {
  const { language, setLanguage, clearData, importData, matches, players, favorites, games } = useAppStore();
  const [importText, setImportText] = useState('');
  const [showImport, setShowImport] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);

  const handleExport = () => {
    const data = {
      matches,
      players,
      favorites,
      language,
      // We don't export games as they are static for now, but if we had custom games we would
    };
    const json = JSON.stringify(data, null, 2);
    navigator.clipboard.writeText(json);
    alert(language === 'fr' ? 'Données copiées dans le presse-papier !' : 'Data copied to clipboard!');
  };

  const handleImport = () => {
    try {
      const data = JSON.parse(importText);
      importData(data);
      setShowImport(false);
      setImportText('');
      alert(language === 'fr' ? 'Données importées avec succès !' : 'Data imported successfully!');
    } catch (e) {
      alert(language === 'fr' ? 'Erreur lors de l\'importation JSON' : 'Error parsing JSON');
    }
  };

  const handleClear = () => {
    clearData();
    setConfirmClear(false);
    alert(language === 'fr' ? 'Historique supprimé.' : 'History cleared.');
  };

  const t = {
    settings: language === 'fr' ? 'Paramètres' : 'Settings',
    general: language === 'fr' ? 'Général' : 'General',
    language: language === 'fr' ? 'Langue' : 'Language',
    data: language === 'fr' ? 'Données' : 'Data',
    clearData: language === 'fr' ? 'Supprimer l\'historique' : 'Clear History',
    exportData: language === 'fr' ? 'Exporter les données' : 'Export Data',
    importData: language === 'fr' ? 'Importer les données' : 'Import Data',
    confirmClear: language === 'fr' ? 'Êtes-vous sûr ? Cette action est irréversible.' : 'Are you sure? This action cannot be undone.',
    cancel: language === 'fr' ? 'Annuler' : 'Cancel',
    confirm: language === 'fr' ? 'Confirmer' : 'Confirm',
    pasteJson: language === 'fr' ? 'Collez le JSON ici' : 'Paste JSON here',
    import: language === 'fr' ? 'Importer' : 'Import',
    warning: language === 'fr' ? 'Attention' : 'Warning',
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 z-50 backdrop-blur-sm"
          />
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            className="fixed inset-0 m-auto w-full max-w-md h-fit max-h-[80vh] bg-white rounded-[32px] p-6 z-50 shadow-2xl overflow-y-auto"
          >
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-black text-surface">{t.settings}</h2>
              <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full text-gray-400">
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="space-y-8">
              {/* General Section */}
              <section>
                <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-4">{t.general}</h3>
                <div className="bg-gray-50 rounded-2xl p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="bg-white p-2 rounded-xl shadow-sm text-teal">
                      <Globe className="w-5 h-5" />
                    </div>
                    <span className="font-bold text-surface">{t.language}</span>
                  </div>
                  <div className="flex bg-white rounded-lg p-1 shadow-sm">
                    <button
                      onClick={() => setLanguage('en')}
                      className={cn(
                        "px-3 py-1 rounded-md text-sm font-bold transition-colors",
                        language === 'en' ? "bg-teal text-white shadow-sm" : "text-gray-400 hover:text-gray-600"
                      )}
                    >
                      EN
                    </button>
                    <button
                      onClick={() => setLanguage('fr')}
                      className={cn(
                        "px-3 py-1 rounded-md text-sm font-bold transition-colors",
                        language === 'fr' ? "bg-teal text-white shadow-sm" : "text-gray-400 hover:text-gray-600"
                      )}
                    >
                      FR
                    </button>
                  </div>
                </div>
              </section>

              {/* Data Section */}
              <section>
                <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-4">{t.data}</h3>
                <div className="space-y-3">
                  <button
                    onClick={handleExport}
                    className="w-full bg-gray-50 hover:bg-gray-100 p-4 rounded-2xl flex items-center gap-3 transition-colors text-surface font-bold"
                  >
                    <div className="bg-white p-2 rounded-xl shadow-sm text-blue-500">
                      <Download className="w-5 h-5" />
                    </div>
                    {t.exportData}
                  </button>

                  <button
                    onClick={() => setShowImport(!showImport)}
                    className="w-full bg-gray-50 hover:bg-gray-100 p-4 rounded-2xl flex items-center gap-3 transition-colors text-surface font-bold"
                  >
                    <div className="bg-white p-2 rounded-xl shadow-sm text-orange">
                      <Upload className="w-5 h-5" />
                    </div>
                    {t.importData}
                  </button>

                  {showImport && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      className="bg-gray-50 rounded-2xl p-4 border border-gray-200"
                    >
                      <textarea
                        value={importText}
                        onChange={(e) => setImportText(e.target.value)}
                        placeholder={t.pasteJson}
                        className="w-full h-32 bg-white rounded-xl p-3 text-xs font-mono mb-3 focus:outline-none focus:ring-2 focus:ring-teal/20"
                      />
                      <button
                        onClick={handleImport}
                        disabled={!importText}
                        className="w-full bg-teal text-white font-bold py-2 rounded-xl disabled:opacity-50"
                      >
                        {t.import}
                      </button>
                    </motion.div>
                  )}

                  <button
                    onClick={() => setConfirmClear(true)}
                    className="w-full bg-red-50 hover:bg-red-100 p-4 rounded-2xl flex items-center gap-3 transition-colors text-red-500 font-bold"
                  >
                    <div className="bg-white p-2 rounded-xl shadow-sm text-red-500">
                      <Trash2 className="w-5 h-5" />
                    </div>
                    {t.clearData}
                  </button>

                  {confirmClear && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="bg-red-50 border border-red-100 p-4 rounded-2xl"
                    >
                      <div className="flex items-center gap-2 text-red-500 font-bold mb-2">
                        <AlertTriangle className="w-5 h-5" />
                        {t.warning}
                      </div>
                      <p className="text-sm text-red-400 mb-4">{t.confirmClear}</p>
                      <div className="flex gap-2">
                        <button
                          onClick={() => setConfirmClear(false)}
                          className="flex-1 bg-white text-gray-500 py-2 rounded-xl font-bold text-sm hover:bg-gray-50"
                        >
                          {t.cancel}
                        </button>
                        <button
                          onClick={handleClear}
                          className="flex-1 bg-red-500 text-white py-2 rounded-xl font-bold text-sm hover:bg-red-600"
                        >
                          {t.confirm}
                        </button>
                      </div>
                    </motion.div>
                  )}
                </div>
              </section>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
