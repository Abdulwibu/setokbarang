'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Boxes,
  CheckCircle2,
  AlertTriangle,
  ArrowRightLeft,
  QrCode,
  FileUp,
  Plus,
  ArrowRight,
  TrendingDown,
  Clock,
  Printer,
} from 'lucide-react';
import CameraScannerModal from '@/components/CameraScannerModal';
import ItemModal from '@/components/ItemModal';
import TransactionModal from '@/components/TransactionModal';

export default function DashboardPage() {
  const [stats, setStats] = useState<any>({
    totalItems: 0,
    totalQtyCount: 0,
    availableQtyCount: 0,
    borrowedQtyCount: 0,
    lowStockCount: 0,
  });
  const [recentTransactions, setRecentTransactions] = useState<any[]>([]);
  const [lowStockItems, setLowStockItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Modals
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [isItemModalOpen, setIsItemModalOpen] = useState(false);
  const [isTxModalOpen, setIsTxModalOpen] = useState(false);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      // 1. Fetch Items & Stats
      const itemsRes = await fetch('/api/items');
      const itemsData = await itemsRes.json();
      if (itemsData.success) {
        setStats(itemsData.stats);
        const lowStock = (itemsData.items || []).filter((i: any) => i.availableQty <= 2);
        setLowStockItems(lowStock);
      }

      // 2. Fetch Recent Transactions
      const txRes = await fetch('/api/transactions');
      const txData = await txRes.json();
      if (txData.success) {
        setRecentTransactions((txData.data || []).slice(0, 5));
      }
    } catch (err) {
      console.error('Error loading dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  return (
    <div className="space-y-8">
      {/* Top Banner Hero */}
      <div className="relative overflow-hidden bg-gradient-to-r from-slate-900 via-slate-900 to-cyan-950 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl">
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center space-x-2 px-3 py-1 bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 rounded-full text-xs font-semibold">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping"></span>
              <span>Sistem Inventaris Stok Aktif</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Manajemen Stok & Peminjaman Barang
            </h1>
            <p className="text-sm text-slate-400 max-w-xl">
              Kelola stok barang, cetak barcode unik, serta proses peminjaman & pengembalian secara otomatis via scan kamera HP atau manual.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => setIsTxModalOpen(true)}
              className="flex items-center space-x-2 px-4 py-3 bg-amber-600 hover:bg-amber-500 text-white font-bold rounded-2xl shadow-xl transition-all"
            >
              <ArrowRightLeft className="w-5 h-5" />
              <span>Pinjam / Kembali Manual</span>
            </button>

            <button
              onClick={() => setIsScannerOpen(true)}
              className="flex items-center space-x-2 px-5 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold rounded-2xl shadow-xl hover:shadow-cyan-500/20 active:scale-95 transition-all"
            >
              <QrCode className="w-5 h-5" />
              <span>Scan Barcode Kamera</span>
            </button>
          </div>
        </div>
      </div>

      {/* Summary KPI Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {/* Total Types */}
        <div className="bg-slate-900/80 border border-slate-800 p-5 rounded-2xl shadow-lg relative overflow-hidden group hover:border-cyan-500/40 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Jenis Barang</span>
            <div className="p-2.5 bg-cyan-500/10 text-cyan-400 rounded-xl border border-cyan-500/20">
              <Boxes className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-3xl font-extrabold text-white">{stats.totalItems}</span>
            <span className="text-xs text-slate-400 ml-2">item terdaftar</span>
          </div>
        </div>

        {/* Total Physical Qty */}
        <div className="bg-slate-900/80 border border-slate-800 p-5 rounded-2xl shadow-lg relative overflow-hidden group hover:border-blue-500/40 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Fisik Unit</span>
            <div className="p-2.5 bg-blue-500/10 text-blue-400 rounded-xl border border-blue-500/20">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-3xl font-extrabold text-white">{stats.totalQtyCount}</span>
            <span className="text-xs text-slate-400 ml-2">unit dalam gudang</span>
          </div>
        </div>

        {/* Borrowed Qty */}
        <div className="bg-slate-900/80 border border-slate-800 p-5 rounded-2xl shadow-lg relative overflow-hidden group hover:border-amber-500/40 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Sedang Dipinjam</span>
            <div className="p-2.5 bg-amber-500/10 text-amber-400 rounded-xl border border-amber-500/20">
              <ArrowRightLeft className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-3xl font-extrabold text-amber-400">{stats.borrowedQtyCount}</span>
            <span className="text-xs text-slate-400 ml-2">unit di luar</span>
          </div>
        </div>

        {/* Low Stock Warning */}
        <div className="bg-slate-900/80 border border-slate-800 p-5 rounded-2xl shadow-lg relative overflow-hidden group hover:border-rose-500/40 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Stok Menipis (≤2)</span>
            <div className="p-2.5 bg-rose-500/10 text-rose-400 rounded-xl border border-rose-500/20">
              <AlertTriangle className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-3xl font-extrabold text-rose-400">{stats.lowStockCount}</span>
            <span className="text-xs text-slate-400 ml-2">perlu re-stock</span>
          </div>
        </div>
      </div>

      {/* Main Grid: Low Stock Alert & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Low Stock Table */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-rose-500/10 text-rose-400 rounded-xl border border-rose-500/20">
                <TrendingDown className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-lg text-white">Peringatan Stok Menipis</h3>
                <p className="text-xs text-slate-400">Daftar barang dengan sisa persediaan terbatas</p>
              </div>
            </div>
            <Link
              href="/items"
              className="text-xs text-cyan-400 hover:underline flex items-center space-x-1 font-semibold"
            >
              <span>Lihat Semua</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {lowStockItems.length === 0 ? (
            <div className="p-8 text-center text-slate-400 space-y-2">
              <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" />
              <p className="text-sm font-medium text-slate-300">Semua persediaan stok dalam kondisi aman!</p>
              <p className="text-xs text-slate-500">Tidak ada barang yang persediaannya kurang dari 2 unit.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="text-xs uppercase text-slate-400 bg-slate-950/60 rounded-xl">
                  <tr>
                    <th className="p-3">Kode</th>
                    <th className="p-3">Nama Barang</th>
                    <th className="p-3">Kategori</th>
                    <th className="p-3 text-right">Tersedia</th>
                    <th className="p-3 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {lowStockItems.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-800/40">
                      <td className="p-3 font-mono text-cyan-400 text-xs font-semibold">{item.code}</td>
                      <td className="p-3 font-medium text-white">{item.name}</td>
                      <td className="p-3 text-slate-400 text-xs">{item.category}</td>
                      <td className="p-3 text-right font-bold text-rose-400">
                        {item.availableQty} {item.unit}
                      </td>
                      <td className="p-3 text-right text-slate-400 font-semibold">
                        {item.totalQty} {item.unit}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Recent Transactions Feed */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-cyan-500/10 text-cyan-400 rounded-xl border border-cyan-500/20">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-lg text-white">Aktivitas Terakhir</h3>
                <p className="text-xs text-slate-400">Riwayat transaksi peminjaman</p>
              </div>
            </div>
            <Link
              href="/transactions"
              className="text-xs text-cyan-400 hover:underline flex items-center space-x-1 font-semibold"
            >
              <span>Semua</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {recentTransactions.length === 0 ? (
            <p className="p-6 text-center text-xs text-slate-500">Belum ada riwayat transaksi peminjaman.</p>
          ) : (
            <div className="space-y-3">
              {recentTransactions.map((tx) => (
                <div
                  key={tx.id}
                  className="p-3 bg-slate-950/60 rounded-xl border border-slate-800/80 flex items-start justify-between space-x-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                          tx.type === 'PINJAM'
                            ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                            : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                        }`}
                      >
                        {tx.type}
                      </span>
                      <span className="text-xs font-semibold text-white">{tx.item?.name}</span>
                    </div>
                    <p className="text-xs text-slate-400">
                      Peminjam: <b className="text-slate-200">{tx.borrowerName}</b> ({tx.qty} {tx.item?.unit || 'unit'})
                    </p>
                  </div>
                  <span className="text-[10px] text-slate-500 whitespace-nowrap">
                    {new Date(tx.createdAt).toLocaleDateString('id-ID', {
                      day: 'numeric',
                      month: 'short',
                    })}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Quick Action Hub */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <button
          onClick={() => setIsTxModalOpen(true)}
          className="p-5 bg-slate-900 hover:bg-slate-800/80 border border-slate-800 hover:border-amber-500/40 rounded-2xl flex items-center space-x-3 transition-all group"
        >
          <div className="p-3 bg-amber-500/10 text-amber-400 rounded-xl border border-amber-500/20 group-hover:scale-110 transition-transform">
            <ArrowRightLeft className="w-5 h-5" />
          </div>
          <div className="text-left">
            <h4 className="font-bold text-white text-sm">Pinjam / Kembali Manual</h4>
            <p className="text-xs text-slate-400">Input tanpa kamera/scan</p>
          </div>
        </button>

        <button
          onClick={() => setIsItemModalOpen(true)}
          className="p-5 bg-slate-900 hover:bg-slate-800/80 border border-slate-800 hover:border-cyan-500/40 rounded-2xl flex items-center space-x-3 transition-all group"
        >
          <div className="p-3 bg-cyan-500/10 text-cyan-400 rounded-xl border border-cyan-500/20 group-hover:scale-110 transition-transform">
            <Plus className="w-5 h-5" />
          </div>
          <div className="text-left">
            <h4 className="font-bold text-white text-sm">Tambah Barang Manual</h4>
            <p className="text-xs text-slate-400">Input 1 per 1 barang</p>
          </div>
        </button>

        <Link
          href="/import-pdf"
          className="p-5 bg-slate-900 hover:bg-slate-800/80 border border-slate-800 hover:border-blue-500/40 rounded-2xl flex items-center space-x-3 transition-all group"
        >
          <div className="p-3 bg-blue-500/10 text-blue-400 rounded-xl border border-blue-500/20 group-hover:scale-110 transition-transform">
            <FileUp className="w-5 h-5" />
          </div>
          <div className="text-left">
            <h4 className="font-bold text-white text-sm">Import File PDF</h4>
            <p className="text-xs text-slate-400">Upload & ekstrak PDF</p>
          </div>
        </Link>

        <Link
          href="/items"
          className="p-5 bg-slate-900 hover:bg-slate-800/80 border border-slate-800 hover:border-emerald-500/40 rounded-2xl flex items-center space-x-3 transition-all group"
        >
          <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-xl border border-emerald-500/20 group-hover:scale-110 transition-transform">
            <Printer className="w-5 h-5" />
          </div>
          <div className="text-left">
            <h4 className="font-bold text-white text-sm">Cetak Semua Barcode</h4>
            <p className="text-xs text-slate-400">Print lembar barcode</p>
          </div>
        </Link>
      </div>

      {/* Camera Scanner Modal */}
      <CameraScannerModal
        isOpen={isScannerOpen}
        onClose={() => setIsScannerOpen(false)}
        onSuccess={fetchDashboardData}
      />

      {/* Add Item Modal */}
      <ItemModal
        isOpen={isItemModalOpen}
        onClose={() => setIsItemModalOpen(false)}
        onSuccess={fetchDashboardData}
      />

      {/* Manual Transaction Modal */}
      <TransactionModal
        isOpen={isTxModalOpen}
        onClose={() => setIsTxModalOpen(false)}
        onSuccess={fetchDashboardData}
      />
    </div>
  );
}
