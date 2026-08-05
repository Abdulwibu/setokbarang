'use client';

import React, { useState } from 'react';
import CameraScannerModal from '@/components/CameraScannerModal';
import { QrCode, ArrowRightLeft, History, CheckCircle2 } from 'lucide-react';

export default function ScanPage() {
  const [isScannerOpen, setIsScannerOpen] = useState(true);
  const [lastScannedMessage, setLastScannedMessage] = useState('');

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="text-center space-y-2 py-4">
        <div className="inline-flex items-center space-x-2 px-3 py-1 bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 rounded-full text-xs font-semibold">
          <QrCode className="w-3.5 h-3.5" />
          <span>Sistem Pemindaian Barcode Real-time</span>
        </div>
        <h1 className="text-3xl font-extrabold text-white">Scan Peminjaman & Pengembalian</h1>
        <p className="text-sm text-slate-400 max-w-md mx-auto">
          Gunakan kamera smartphone atau webcam PC untuk memindai barcode fisik pada barang inventaris.
        </p>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-2xl text-center space-y-6">
        <div className="w-20 h-20 bg-gradient-to-tr from-cyan-500 to-blue-600 rounded-3xl mx-auto flex items-center justify-center shadow-xl shadow-cyan-500/20">
          <QrCode className="w-10 h-10 text-white animate-pulse" />
        </div>

        <div className="space-y-2">
          <h3 className="text-xl font-bold text-white">Siap Pemindaian Kamera</h3>
          <p className="text-xs text-slate-400">
            Arahkan kamera ke kode barcode yang tertera pada barang atau stiker label cetak.
          </p>
        </div>

        <button
          onClick={() => setIsScannerOpen(true)}
          className="px-8 py-3.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold rounded-2xl shadow-xl hover:shadow-cyan-500/20 active:scale-95 transition-all text-base"
        >
          Buka Scanner Kamera Sekarang
        </button>

        {lastScannedMessage && (
          <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl text-emerald-300 text-sm flex items-center justify-center space-x-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            <span>{lastScannedMessage}</span>
          </div>
        )}
      </div>

      <CameraScannerModal
        isOpen={isScannerOpen}
        onClose={() => setIsScannerOpen(false)}
        onSuccess={() => {
          setLastScannedMessage('Transaksi peminjaman/pengembalian berhasil diperbarui!');
        }}
      />
    </div>
  );
}
