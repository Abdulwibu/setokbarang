'use client';

import React, { useEffect, useState, useRef } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import {
  QrCode,
  X,
  RefreshCw,
  Camera,
  CheckCircle2,
  AlertCircle,
  ArrowRightLeft,
  FileText,
  Package,
} from 'lucide-react';
import UserSelect from '@/components/UserSelect';

interface CameraScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export default function CameraScannerModal({
  isOpen,
  onClose,
  onSuccess,
}: CameraScannerModalProps) {
  const [scannedCode, setScannedCode] = useState<string>('');
  const [manualCode, setManualCode] = useState<string>('');
  const [scannedItem, setScannedItem] = useState<any>(null);
  const [loadingItem, setLoadingItem] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [successMsg, setSuccessMsg] = useState<string>('');

  // Form State
  const [transactionType, setTransactionType] = useState<'PINJAM' | 'KEMBALI'>('PINJAM');
  const [selectedUser, setSelectedUser] = useState<any | null>(null);
  const [borrowerName, setBorrowerName] = useState<string>('');
  const [qty, setQty] = useState<number>(1);
  const [notes, setNotes] = useState<string>('');

  const html5QrcodeRef = useRef<Html5Qrcode | null>(null);
  const [isScanning, setIsScanning] = useState<boolean>(false);

  // Play audio beep sound
  const playBeep = () => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.value = 1200;
      gain.gain.setValueAtTime(0.3, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.15);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.15);
    } catch (e) {
      console.log('Audio Context error:', e);
    }
  };

  // Start Scanner
  const startCamera = async () => {
    try {
      setErrorMsg('');
      const qrCodeId = 'reader-modal-camera';
      const element = document.getElementById(qrCodeId);
      if (!element) return;

      if (html5QrcodeRef.current && html5QrcodeRef.current.isScanning) {
        await html5QrcodeRef.current.stop();
      }

      const html5QrCode = new Html5Qrcode(qrCodeId);
      html5QrcodeRef.current = html5QrCode;

      const config = { fps: 10, qrbox: { width: 250, height: 180 } };

      await html5QrCode.start(
        { facingMode: 'environment' },
        config,
        (decodedText) => {
          playBeep();
          handleBarCodeScanned(decodedText);
        },
        (errorMessage) => {
          // ignore scan errors
        }
      );
      setIsScanning(true);
    } catch (err: any) {
      console.error('Camera start error:', err);
      setErrorMsg('Gagal membuka kamera. Pastikan izin kamera telah diberikan atau gunakan input manual.');
      setIsScanning(false);
    }
  };

  // Stop Scanner
  const stopCamera = async () => {
    if (html5QrcodeRef.current && html5QrcodeRef.current.isScanning) {
      try {
        await html5QrcodeRef.current.stop();
        html5QrcodeRef.current.clear();
      } catch (e) {
        console.log('Stop camera error:', e);
      }
    }
    setIsScanning(false);
  };

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        startCamera();
      }, 300);
    } else {
      stopCamera();
      resetForm();
    }
    return () => {
      stopCamera();
    };
  }, [isOpen]);

  const fetchItemInfo = async (code: string) => {
    setLoadingItem(true);
    setErrorMsg('');
    try {
      const res = await fetch(`/api/items/${encodeURIComponent(code)}`);
      const data = await res.json();
      if (data.success && data.data) {
        setScannedItem(data.data);
        setScannedCode(code);
        stopCamera();
      } else {
        setScannedItem(null);
        setErrorMsg(`Barang dengan kode "${code}" tidak ditemukan dalam database.`);
      }
    } catch (err: any) {
      setErrorMsg('Gagal mengambil data barang.');
    } finally {
      setLoadingItem(false);
    }
  };

  const handleBarCodeScanned = (code: string) => {
    if (!code) return;
    fetchItemInfo(code);
  };

  const handleManualSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (manualCode.trim()) {
      fetchItemInfo(manualCode.trim());
    }
  };

  const resetForm = () => {
    setScannedCode('');
    setManualCode('');
    setScannedItem(null);
    setSelectedUser(null);
    setBorrowerName('');
    setQty(1);
    setNotes('');
    setErrorMsg('');
    setSuccessMsg('');
  };

  const handleSubmitTransaction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!scannedItem || (!borrowerName.trim() && !selectedUser)) {
      setErrorMsg('Nama Peminjam / Pengembali wajib diisi!');
      return;
    }

    setIsSubmitting(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      const res = await fetch('/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          itemCode: scannedItem.code,
          type: transactionType,
          qty,
          userId: selectedUser ? selectedUser.id : null,
          borrowerName: selectedUser ? selectedUser.name : borrowerName.trim(),
          notes: notes.trim(),
        }),
      });

      const data = await res.json();
      if (data.success) {
        setSuccessMsg(data.message);
        if (onSuccess) onSuccess();
        setTimeout(() => {
          resetForm();
          onClose();
        }, 1800);
      } else {
        setErrorMsg(data.error || 'Gagal memproses transaksi.');
      }
    } catch (err: any) {
      setErrorMsg('Terjadi kesalahan koneksi server.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg shadow-2xl text-white overflow-hidden my-8">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900/50">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-cyan-500/20 text-cyan-400 rounded-xl border border-cyan-500/30">
              <QrCode className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-lg text-white">Scanner Barcode</h3>
              <p className="text-xs text-slate-400">Scan via kamera HP/Webcam atau ketik kode</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Content */}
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

          {/* VIEW 1: Camera Scanner & Manual Input */}
          {!scannedItem && (
            <div className="space-y-4">
              <div className="relative bg-slate-950 rounded-xl border border-slate-800 overflow-hidden flex flex-col items-center justify-center min-h-[240px]">
                <div id="reader-modal-camera" className="w-full h-full"></div>

                {!isScanning && (
                  <div className="flex flex-col items-center justify-center p-6 text-center text-slate-400 space-y-3">
                    <Camera className="w-10 h-10 text-slate-500" />
                    <p className="text-xs">Kamera mati atau izin ditolak.</p>
                    <button
                      onClick={startCamera}
                      className="flex items-center space-x-2 px-3 py-1.5 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg text-xs font-medium"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Coba Buka Kamera Lagi</span>
                    </button>
                  </div>
                )}
              </div>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-slate-800"></div>
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-slate-900 px-3 text-slate-500 font-medium">Atau Ketik Kode Barang</span>
                </div>
              </div>

              <form onSubmit={handleManualSearch} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Ketik Kode Barang (contoh: BRG-1001)..."
                  value={manualCode}
                  onChange={(e) => setManualCode(e.target.value)}
                  className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-500"
                />
                <button
                  type="submit"
                  disabled={loadingItem || !manualCode.trim()}
                  className="px-4 py-2.5 bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white font-medium rounded-xl text-sm transition-colors"
                >
                  {loadingItem ? 'Cari...' : 'Cari'}
                </button>
              </form>
            </div>
          )}

          {/* VIEW 2: Item Scanned & Borrow/Return Form */}
          {scannedItem && (
            <form onSubmit={handleSubmitTransaction} className="space-y-4">
              <div className="p-4 bg-slate-950 rounded-xl border border-cyan-900/40 flex items-start justify-between">
                <div className="flex items-start space-x-3">
                  <div className="p-2.5 bg-cyan-950 text-cyan-400 rounded-lg border border-cyan-800">
                    <Package className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-base">{scannedItem.name}</h4>
                    <p className="text-xs text-slate-400">Kode: <span className="font-mono text-cyan-400 font-semibold">{scannedItem.code}</span></p>
                    <div className="flex items-center space-x-3 mt-1.5 text-xs text-slate-300">
                      <span>Total: <b>{scannedItem.totalQty} {scannedItem.unit}</b></span>
                      <span>•</span>
                      <span className="text-emerald-400 font-medium">Tersedia: <b>{scannedItem.availableQty} {scannedItem.unit}</b></span>
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={resetForm}
                  className="text-xs text-cyan-400 hover:underline flex items-center space-x-1"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Scan Ulang</span>
                </button>
              </div>

              {/* Transaction Type Segmented Switch */}
              <div className="grid grid-cols-2 gap-2 p-1 bg-slate-950 rounded-xl border border-slate-800">
                <button
                  type="button"
                  onClick={() => setTransactionType('PINJAM')}
                  className={`py-2.5 rounded-lg font-bold text-sm flex items-center justify-center space-x-2 transition-all ${
                    transactionType === 'PINJAM'
                      ? 'bg-amber-600 text-white shadow-md'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <ArrowRightLeft className="w-4 h-4 rotate-45" />
                  <span>Peminjaman</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTransactionType('KEMBALI')}
                  className={`py-2.5 rounded-lg font-bold text-sm flex items-center justify-center space-x-2 transition-all ${
                    transactionType === 'KEMBALI'
                      ? 'bg-emerald-600 text-white shadow-md'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <ArrowRightLeft className="w-4 h-4 -rotate-45" />
                  <span>Pengembalian</span>
                </button>
              </div>

              {/* Borrower User Select with Live Search */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Pilih User / Nama Peminjam <span className="text-rose-400">*</span>
                </label>
                <UserSelect
                  selectedUserId={selectedUser?.id}
                  borrowerName={borrowerName}
                  onSelectUser={(user, customName) => {
                    setSelectedUser(user);
                    if (customName !== undefined) setBorrowerName(customName);
                  }}
                />
              </div>

              {/* Quantity */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Jumlah Barang ({scannedItem.unit})
                </label>
                <input
                  type="number"
                  min="1"
                  max={transactionType === 'PINJAM' ? scannedItem.availableQty : scannedItem.totalQty}
                  value={qty}
                  onChange={(e) => setQty(parseInt(e.target.value, 10) || 1)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-500 font-bold"
                />
              </div>

              {/* Notes */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Catatan / Keterangan (Opsional)
                </label>
                <div className="relative">
                  <FileText className="w-4 h-4 absolute left-3.5 top-3 text-slate-500" />
                  <input
                    type="text"
                    placeholder="Contoh: Keperluan rapat di Aula Utama"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className={`w-full py-3 rounded-xl font-bold text-white shadow-lg transition-all duration-200 ${
                  transactionType === 'PINJAM'
                    ? 'bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500'
                    : 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500'
                }`}
              >
                {isSubmitting
                  ? 'Memproses Transaksi...'
                  : `Konfirmasi ${transactionType === 'PINJAM' ? 'Pinjam' : 'Pengembalian'}`}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
