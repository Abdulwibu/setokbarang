'use client';

import React, { useState } from 'react';
import {
  FileUp,
  X,
  CheckCircle2,
  AlertCircle,
  FileText,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';

interface ParsedItem {
  id: string;
  code: string;
  name: string;
  category: string;
  totalQty: number;
  unit: string;
  location: string;
  selected: boolean;
}

interface PDFImporterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function PDFImporterModal({
  isOpen,
  onClose,
  onSuccess,
}: PDFImporterModalProps) {
  const [rawText, setRawText] = useState<string>('');
  const [parsedItems, setParsedItems] = useState<ParsedItem[]>([]);
  const [isExtracting, setIsExtracting] = useState<boolean>(false);
  const [isImporting, setIsImporting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [successMsg, setSuccessMsg] = useState<string>('');
  const [step, setStep] = useState<'upload' | 'preview'>('upload');

  const handleParseText = async (textToParse: string) => {
    if (!textToParse.trim()) {
      setErrorMsg('Teks PDF kosong atau tidak dapat dibaca.');
      return;
    }

    setIsExtracting(true);
    setErrorMsg('');

    try {
      const res = await fetch('/api/import-pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rawText: textToParse }),
      });
      const data = await res.json();

      if (data.success && data.items && data.items.length > 0) {
        const formatted: ParsedItem[] = data.items.map((item: any, idx: number) => ({
          ...item,
          id: `temp-${idx}-${Date.now()}`,
          selected: true,
        }));
        setParsedItems(formatted);
        setStep('preview');
      } else {
        setErrorMsg('Tidak ditemukan format tabel barang dalam teks PDF yang dimasukkan.');
      }
    } catch (err: any) {
      setErrorMsg('Gagal mengekstrak data dari PDF.');
    } finally {
      setIsExtracting(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type !== 'application/pdf' && !file.name.endsWith('.pdf') && !file.name.endsWith('.txt')) {
      setErrorMsg('Harap pilih file PDF atau TXT');
      return;
    }

    const reader = new FileReader();
    reader.onload = async (evt) => {
      const content = evt.target?.result as string;
      setRawText(content);
      await handleParseText(content);
    };
    reader.readAsText(file);
  };

  const toggleSelectAll = (checked: boolean) => {
    setParsedItems(parsedItems.map((item) => ({ ...item, selected: checked })));
  };

  const toggleSelectItem = (id: string) => {
    setParsedItems(
      parsedItems.map((item) => (item.id === id ? { ...item, selected: !item.selected } : item))
    );
  };

  const updateItemField = (id: string, field: keyof ParsedItem, value: any) => {
    setParsedItems(
      parsedItems.map((item) => (item.id === id ? { ...item, [field]: value } : item))
    );
  };

  const removeItem = (id: string) => {
    setParsedItems(parsedItems.filter((item) => item.id !== id));
  };

  const handleImportToDatabase = async () => {
    const selectedItems = parsedItems.filter((item) => item.selected);
    if (selectedItems.length === 0) {
      setErrorMsg('Pilih minimal 1 barang untuk diimpor.');
      return;
    }

    setIsImporting(true);
    setErrorMsg('');

    try {
      const res = await fetch('/api/items', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(selectedItems),
      });

      const data = await res.json();
      if (data.success) {
        setSuccessMsg(`Berhasil mengimpor ${data.count} barang ke dalam database!`);
        onSuccess();
        setTimeout(() => {
          onClose();
          resetState();
        }, 1500);
      } else {
        setErrorMsg(data.error || 'Gagal menyimpan barang.');
      }
    } catch (err: any) {
      setErrorMsg('Terjadi kesalahan koneksi server.');
    } finally {
      setIsImporting(false);
    }
  };

  const resetState = () => {
    setRawText('');
    setParsedItems([]);
    setStep('upload');
    setErrorMsg('');
    setSuccessMsg('');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-4xl shadow-2xl text-white overflow-hidden my-8">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900/50">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-blue-500/20 text-blue-400 rounded-xl border border-blue-500/30">
              <FileUp className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-lg text-white">Import Stok Barang dari PDF</h3>
              <p className="text-xs text-slate-400">Ekstrak otomatis tabel barang dari PDF ke database</p>
            </div>
          </div>
          <button
            onClick={() => {
              resetState();
              onClose();
            }}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-5">
          {errorMsg && (
            <div className="flex items-start space-x-3 p-3.5 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-300 text-sm">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="flex items-center space-x-3 p-3.5 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-300 text-sm">
              <CheckCircle2 className="w-5 h-5 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* STEP 1: Upload File or Paste PDF Text */}
          {step === 'upload' && (
            <div className="space-y-4">
              <div className="border-2 border-dashed border-slate-700 hover:border-cyan-500 rounded-2xl p-8 text-center bg-slate-950/50 transition-colors relative group">
                <input
                  type="file"
                  accept=".pdf,.txt"
                  onChange={handleFileUpload}
                  className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                />
                <div className="flex flex-col items-center space-y-3">
                  <div className="p-4 bg-cyan-500/10 text-cyan-400 rounded-full border border-cyan-500/20 group-hover:scale-110 transition-transform">
                    <Upload className="w-8 h-8" />
                  </div>
                  <div>
                    <p className="font-semibold text-white text-base">
                      Klik untuk Upload atau Drag & Drop File PDF
                    </p>
                    <p className="text-xs text-slate-400 mt-1">
                      Mendukung PDF laporan stok, invoice, atau daftar inventaris barang (.pdf, .txt)
                    </p>
                  </div>
                </div>
              </div>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-slate-800"></div>
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-slate-900 px-3 text-slate-500 font-medium">Atau Paste Teks Isi PDF</span>
                </div>
              </div>

              <div>
                <textarea
                  rows={6}
                  placeholder="Salin dan tempel (Copy-Paste) isi tabel teks PDF di sini...&#10;Contoh format:&#10;BRG-001, Laptop Asus, Elektronik, 10, Unit, Rak A&#10;BRG-002, Proyektor Epson, Elektronik, 5, Unit, Rak B"
                  value={rawText}
                  onChange={(e) => setRawText(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-4 text-sm text-white font-mono focus:outline-none focus:border-cyan-500"
                ></textarea>
              </div>

              <button
                onClick={() => handleParseText(rawText)}
                disabled={isExtracting || !rawText.trim()}
                className="w-full py-3 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white font-bold rounded-xl shadow-lg disabled:opacity-50 transition-all"
              >
                {isExtracting ? 'Mengekstrak Data PDF...' : 'Ekstrak Data Barang'}
              </button>
            </div>
          )}

          {/* STEP 2: Preview Extracted Items Table */}
          {step === 'preview' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <span className="text-sm font-semibold text-slate-300">Hasil Ekstraksi PDF:</span>
                  <span className="px-2.5 py-0.5 bg-cyan-950 text-cyan-400 border border-cyan-800 rounded-full text-xs font-bold">
                    {parsedItems.length} Barang Ditemukan
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setStep('upload')}
                  className="text-xs text-slate-400 hover:text-white underline"
                >
                  Kembali Upload File
                </button>
              </div>

              {/* Table View */}
              <div className="border border-slate-800 rounded-xl overflow-x-auto max-h-[360px] bg-slate-950">
                <table className="w-full text-left text-sm text-slate-300">
                  <thead className="bg-slate-900 text-slate-400 text-xs uppercase sticky top-0 border-b border-slate-800">
                    <tr>
                      <th className="p-3 w-10 text-center">
                        <input
                          type="checkbox"
                          checked={parsedItems.every((i) => i.selected)}
                          onChange={(e) => toggleSelectAll(e.target.checked)}
                          className="rounded bg-slate-900 border-slate-700 text-cyan-500"
                        />
                      </th>
                      <th className="p-3">Kode</th>
                      <th className="p-3">Nama Barang</th>
                      <th className="p-3">Kategori</th>
                      <th className="p-3 w-20">Stok</th>
                      <th className="p-3 w-24">Satuan</th>
                      <th className="p-3">Lokasi</th>
                      <th className="p-3 text-center w-12">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {parsedItems.map((item) => (
                      <tr key={item.id} className="hover:bg-slate-900/60">
                        <td className="p-3 text-center">
                          <input
                            type="checkbox"
                            checked={item.selected}
                            onChange={() => toggleSelectItem(item.id)}
                            className="rounded bg-slate-900 border-slate-700 text-cyan-500"
                          />
                        </td>
                        <td className="p-2">
                          <input
                            type="text"
                            value={item.code}
                            onChange={(e) => updateItemField(item.id, 'code', e.target.value)}
                            className="w-28 bg-slate-900 border border-slate-700 rounded px-2 py-1 text-xs text-cyan-400 font-mono"
                          />
                        </td>
                        <td className="p-2">
                          <input
                            type="text"
                            value={item.name}
                            onChange={(e) => updateItemField(item.id, 'name', e.target.value)}
                            className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 text-xs text-white"
                          />
                        </td>
                        <td className="p-2">
                          <input
                            type="text"
                            value={item.category}
                            onChange={(e) => updateItemField(item.id, 'category', e.target.value)}
                            className="w-28 bg-slate-900 border border-slate-700 rounded px-2 py-1 text-xs text-slate-300"
                          />
                        </td>
                        <td className="p-2">
                          <input
                            type="number"
                            min="1"
                            value={item.totalQty}
                            onChange={(e) =>
                              updateItemField(item.id, 'totalQty', parseInt(e.target.value, 10) || 1)
                            }
                            className="w-16 bg-slate-900 border border-slate-700 rounded px-2 py-1 text-xs text-emerald-400 font-bold"
                          />
                        </td>
                        <td className="p-2">
                          <input
                            type="text"
                            value={item.unit}
                            onChange={(e) => updateItemField(item.id, 'unit', e.target.value)}
                            className="w-20 bg-slate-900 border border-slate-700 rounded px-2 py-1 text-xs text-slate-400"
                          />
                        </td>
                        <td className="p-2">
                          <input
                            type="text"
                            value={item.location}
                            onChange={(e) => updateItemField(item.id, 'location', e.target.value)}
                            className="w-28 bg-slate-900 border border-slate-700 rounded px-2 py-1 text-xs text-slate-300"
                          />
                        </td>
                        <td className="p-2 text-center">
                          <button
                            onClick={() => removeItem(item.id)}
                            className="p-1 text-rose-400 hover:text-rose-300 hover:bg-rose-950/50 rounded"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Modal Actions */}
              <div className="flex items-center justify-between pt-2">
                <span className="text-xs text-slate-400">
                  {parsedItems.filter((i) => i.selected).length} barang terpilih untuk dimasukkan ke database.
                </span>
                <div className="flex space-x-3">
                  <button
                    onClick={onClose}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-sm font-medium"
                  >
                    Batal
                  </button>
                  <button
                    onClick={handleImportToDatabase}
                    disabled={isImporting}
                    className="px-6 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-sm font-bold shadow-lg transition-colors"
                  >
                    {isImporting ? 'Simpan ke Database...' : 'Simpan Semua ke Database'}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
