'use client';

import React, { useEffect, useState } from 'react';
import {
  History,
  Search,
  Filter,
  ArrowRightLeft,
  Calendar,
  User,
  Printer,
  X,
  Plus,
} from 'lucide-react';
import TransactionModal from '@/components/TransactionModal';

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [selectedType, setSelectedType] = useState('All');
  const [loading, setLoading] = useState(true);
  const [isTxModalOpen, setIsTxModalOpen] = useState(false);

  const fetchTransactions = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (selectedType && selectedType !== 'All') params.append('type', selectedType);

      const res = await fetch(`/api/transactions?${params.toString()}`);
      const data = await res.json();
      if (data.success) {
        setTransactions(data.data || []);
      }
    } catch (err) {
      console.error('Error fetching transactions:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, [search, selectedType]);

  const handlePrintReport = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const rowsHtml = transactions
      .map(
        (tx, idx) => `
      <tr>
        <td>${idx + 1}</td>
        <td>${new Date(tx.createdAt).toLocaleString('id-ID')}</td>
        <td><b>${tx.type}</b></td>
        <td>${tx.borrowerName}</td>
        <td>${tx.item?.name || '-'} (${tx.item?.code || '-'})</td>
        <td>${tx.qty} ${tx.item?.unit || 'unit'}</td>
        <td>${tx.notes || '-'}</td>
      </tr>
    `
      )
      .join('');

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Laporan Riwayat Peminjaman & Pengembalian Barang</title>
          <style>
            body { font-family: sans-serif; padding: 20px; }
            h2 { text-align: center; margin-bottom: 5px; }
            p.sub { text-align: center; color: #555; font-size: 12px; margin-bottom: 20px; }
            table { width: 100%; border-collapse: collapse; font-size: 12px; }
            th, td { border: 1px solid #ccc; padding: 8px; text-align: left; }
            th { background: #f1f5f9; }
            @media print {
              .no-print { display: none; }
            }
          </style>
        </head>
        <body>
          <h2>Laporan Riwayat Peminjaman & Pengembalian Barang</h2>
          <p class="sub">Dicetak pada: ${new Date().toLocaleString('id-ID')}</p>
          <table>
            <thead>
              <tr>
                <th>No</th>
                <th>Tanggal & Waktu</th>
                <th>Tipe</th>
                <th>Peminjam / Pengembali</th>
                <th>Nama Barang (Kode)</th>
                <th>Jumlah</th>
                <th>Catatan</th>
              </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>
          <script>
            window.onload = () => {
              window.print();
            };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Riwayat Transaksi Peminjaman</h1>
          <p className="text-xs text-slate-400">Log pencatatan aktivitas peminjaman & pengembalian barang</p>
        </div>

        <div className="flex space-x-2">
          <button
            onClick={() => setIsTxModalOpen(true)}
            className="flex items-center space-x-2 px-4 py-2.5 bg-amber-600 hover:bg-amber-500 text-white rounded-xl text-sm font-bold shadow-lg transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Input Transaksi Manual</span>
          </button>

          <button
            onClick={handlePrintReport}
            className="flex items-center space-x-2 px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-sm font-semibold transition-colors"
          >
            <Printer className="w-4 h-4 text-cyan-400" />
            <span>Cetak Laporan PDF</span>
          </button>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-lg flex flex-col md:flex-row gap-3 items-center justify-between">
        {/* Search Input */}
        <div className="relative w-full md:w-96">
          <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-500" />
          <input
            type="text"
            placeholder="Cari nama peminjam, nama barang, kode..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute right-3 top-2.5 text-slate-500 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Type Filter Segmented Buttons */}
        <div className="flex items-center space-x-2">
          <Filter className="w-4 h-4 text-slate-500 shrink-0" />
          {['All', 'PINJAM', 'KEMBALI'].map((type) => (
            <button
              key={type}
              onClick={() => setSelectedType(type)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                selectedType === type
                  ? type === 'PINJAM'
                    ? 'bg-amber-600 text-white'
                    : type === 'KEMBALI'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-cyan-600 text-white'
                  : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              {type === 'All' ? 'Semua Tipe' : type}
            </button>
          ))}
        </div>
      </div>

      {/* Main Transactions Log Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-300">
            <thead className="bg-slate-950/80 text-slate-400 text-xs uppercase border-b border-slate-800">
              <tr>
                <th className="p-4">Waktu</th>
                <th className="p-4">Tipe Transaksi</th>
                <th className="p-4">Peminjam / Pengembali</th>
                <th className="p-4">Barang</th>
                <th className="p-4 text-center">Jumlah</th>
                <th className="p-4">Catatan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {loading ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-500">
                    Memuat riwayat transaksi...
                  </td>
                </tr>
              ) : transactions.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-12 text-center text-slate-400">
                    <History className="w-12 h-12 text-slate-600 mx-auto mb-2" />
                    <p className="font-semibold text-slate-300">Belum ada data transaksi.</p>
                  </td>
                </tr>
              ) : (
                transactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-slate-800/40 transition-colors">
                    {/* Timestamp */}
                    <td className="p-4 text-xs text-slate-400 whitespace-nowrap">
                      <div className="flex items-center space-x-1.5">
                        <Calendar className="w-3.5 h-3.5 text-slate-500" />
                        <span>
                          {new Date(tx.createdAt).toLocaleString('id-ID', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>
                    </td>

                    {/* Type Badge */}
                    <td className="p-4">
                      <span
                        className={`inline-flex items-center space-x-1 px-3 py-1 rounded-full text-xs font-extrabold uppercase border ${
                          tx.type === 'PINJAM'
                            ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                            : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                        }`}
                      >
                        <ArrowRightLeft
                          className={`w-3 h-3 ${tx.type === 'PINJAM' ? 'rotate-45' : '-rotate-45'}`}
                        />
                        <span>{tx.type}</span>
                      </span>
                    </td>

                    {/* Borrower */}
                    <td className="p-4">
                      <div className="flex items-center space-x-2 text-white font-semibold">
                        <User className="w-4 h-4 text-cyan-400 shrink-0" />
                        <span>{tx.borrowerName}</span>
                      </div>
                    </td>

                    {/* Item Name & Code */}
                    <td className="p-4">
                      <div className="font-bold text-white text-sm">{tx.item?.name || 'Barang Terhapus'}</div>
                      <div className="text-xs font-mono text-cyan-400">{tx.item?.code}</div>
                    </td>

                    {/* Quantity */}
                    <td className="p-4 text-center">
                      <span className="font-extrabold text-sm text-white bg-slate-950 border border-slate-800 px-3 py-1 rounded-lg">
                        {tx.qty} {tx.item?.unit || 'Pcs'}
                      </span>
                    </td>

                    {/* Notes */}
                    <td className="p-4 text-xs text-slate-400 max-w-xs truncate">
                      {tx.notes || '-'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <TransactionModal
        isOpen={isTxModalOpen}
        onClose={() => setIsTxModalOpen(false)}
        onSuccess={fetchTransactions}
      />
    </div>
  );
}
