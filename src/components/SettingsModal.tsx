import React, { useEffect, useRef, useState } from 'react';
import {
  Download,
  Moon,
  Sun,
  Trash2,
  Upload,
  Volume2,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { speechService } from '../services/tts';
import {
  exportBackup,
  importBackup,
  resetAllLearningData,
} from '../storage/db';
import type { AppSettings } from '../types';

interface SettingsModalProps {
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ onClose }) => {
  const { settings, updateSettings, savedVocab, refreshAllData } = useApp();
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const loadVoices = () => setVoices(speechService.getEnglishVoices());
    loadVoices();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }
  }, []);

  const downloadJSON = (data: unknown, filename: string) => {
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportProgress = async () => {
    const payload = await exportBackup();
    const date = new Date().toISOString().slice(0, 10);
    downloadJSON(payload, `personal-english-backup-${date}.json`);
    setStatusMsg('ส่งออกข้อมูลสำรอง (Backup JSON) สำเร็จ');
  };

  const handleExportVocab = () => {
    const date = new Date().toISOString().slice(0, 10);
    downloadJSON(savedVocab, `personal-english-vocabulary-${date}.json`);
    setStatusMsg(`ส่งออกคำศัพท์ ${savedVocab.length} คำ สำเร็จ`);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      await importBackup(parsed);
      await refreshAllData();
      setStatusMsg('กู้คืนข้อมูล (Restore Backup) สำเร็จ!');
    } catch {
      setStatusMsg('ไฟล์ Backup ไม่ถูกต้อง กรุณาตรวจสอบอีกครั้ง');
    }
  };

  const handleReset = async () => {
    await resetAllLearningData();
    await refreshAllData();
    setConfirmReset(false);
    setStatusMsg('ล้างข้อมูลการเรียนทั้งหมดเรียบร้อยแล้ว');
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-t-3xl sm:rounded-2xl p-5 sm:p-6 space-y-6 shadow-xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Settings & Local Backup
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Appearance */}
        <div className="space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Appearance & Reading
          </h3>
          <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60">
            <span className="text-sm font-medium text-slate-800 dark:text-slate-200">
              Theme Mode
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => updateSettings({ theme: 'light' })}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 ${
                  settings.theme === 'light'
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-500'
                }`}
              >
                <Sun className="w-3.5 h-3.5" />
                <span>Light</span>
              </button>
              <button
                type="button"
                onClick={() => updateSettings({ theme: 'dark' })}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 ${
                  settings.theme === 'dark'
                    ? 'bg-amber-500 text-slate-950'
                    : 'text-slate-500'
                }`}
              >
                <Moon className="w-3.5 h-3.5" />
                <span>Dark</span>
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60">
            <span className="text-sm font-medium text-slate-800 dark:text-slate-200">
              Reading Font Size
            </span>
            <div className="flex items-center gap-1">
              {(['sm', 'md', 'lg', 'xl'] as AppSettings['fontSize'][]).map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => updateSettings({ fontSize: sz })}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold uppercase ${
                    settings.fontSize === sz
                      ? 'bg-slate-900 text-white dark:bg-amber-500 dark:text-slate-950'
                      : 'text-slate-500'
                  }`}
                >
                  {sz}
                </button>
              ))}
            </div>
          </div>

          <label className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 cursor-pointer">
            <span className="text-sm font-medium text-slate-800 dark:text-slate-200">
              แสดงคำแปลภาษาไทยอัตโนมัติ
            </span>
            <input
              type="checkbox"
              checked={settings.showThaiTranslationDefault}
              onChange={(e) =>
                updateSettings({ showThaiTranslationDefault: e.target.checked })
              }
              className="w-4 h-4 accent-amber-500"
            />
          </label>
        </div>

        {/* Voice & TTS */}
        <div className="space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
            <Volume2 className="w-3.5 h-3.5" />
            <span>Speech & Pronunciation (Browser TTS)</span>
          </h3>
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 space-y-3">
            <div>
              <label className="block text-xs text-slate-500 mb-1">
                Voice Accent
              </label>
              <select
                value={settings.ttsVoiceURI}
                onChange={(e) => updateSettings({ ttsVoiceURI: e.target.value })}
                className="w-full h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-800 dark:text-slate-200"
              >
                <option value="">Default English Voice</option>
                {voices.map((v) => (
                  <option key={v.voiceURI} value={v.voiceURI}>
                    {v.name} ({v.lang})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <div className="flex justify-between text-xs text-slate-500 mb-1">
                <span>Playback Speed</span>
                <span className="font-semibold">{settings.ttsRate}x</span>
              </div>
              <input
                type="range"
                min={0.6}
                max={1.3}
                step={0.05}
                value={settings.ttsRate}
                onChange={(e) =>
                  updateSettings({ ttsRate: parseFloat(e.target.value) })
                }
                className="w-full accent-amber-500"
              />
            </div>
          </div>
        </div>

        {/* Local Backup & Restore */}
        <div className="space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Local Storage & Backup (No Cloud)
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            ข้อมูลทั้งหมดเก็บไว้ในเครื่องของคุณ (IndexedDB) แนะนำให้ส่งออกไฟล์สำรองข้อมูลไว้เป็นระยะ
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={handleExportProgress}
              className="h-11 px-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium flex items-center justify-center gap-2 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <Download className="w-4 h-4" />
              <span>Export Progress (JSON)</span>
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="h-11 px-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium flex items-center justify-center gap-2 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <Upload className="w-4 h-4" />
              <span>Import / Restore Backup</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleImportFile}
              className="hidden"
            />

            <button
              type="button"
              onClick={handleExportVocab}
              className="h-11 px-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium flex items-center justify-center gap-2 hover:bg-slate-50 dark:hover:bg-slate-800 sm:col-span-2"
            >
              <Download className="w-4 h-4" />
              <span>Export Vocabulary ({savedVocab.length} words)</span>
            </button>
          </div>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="w-full h-10 rounded-xl text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 flex items-center justify-center gap-1.5"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Reset Learning Data</span>
            </button>
          ) : (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 space-y-2">
              <p className="text-xs text-rose-800 dark:text-rose-200 font-medium">
                ยืนยันการลบประวัติการเรียน คำศัพท์ และสมุดบันทึกทั้งหมดในเครื่อง?
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleReset}
                  className="flex-1 h-9 rounded-lg bg-rose-600 text-white text-xs font-semibold"
                >
                  ยืนยันลบทั้งหมด
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="flex-1 h-9 rounded-lg bg-white dark:bg-slate-800 text-xs font-medium"
                >
                  ยกเลิก
                </button>
              </div>
            </div>
          )}

          {statusMsg && (
            <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200 text-xs font-medium text-center">
              {statusMsg}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
