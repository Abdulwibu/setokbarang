'use client';

import React, { useState, useEffect } from 'react';
import {
  X,
  ArrowRightLeft,
  FileText,
  Package,
  CheckCircle2,
  AlertCircle,
  Search,
} from 'lucide-react';
import UserSelect from '@/components/UserSelect';

interface TransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  preSelectedItem?: any | null;
}

export default function TransactionModal({
  isOpen,
  onClose,
  onSuccess,
  preSelectedItem = null,
}: TransactionModalProps) {
  const [items, setItems] = useState<any[]>([]);
  const [selectedItem, setSelectedItem] = useState<any | null>(null);
  const [itemSearch, setItemSearch] = useState<string>('');
  
  const [transactionType, setTransactionType] = useState<'PINJAM' | 'KEMBALI'>('PINJAM');
  const [selectedUser, setSelectedUser] = useState<any | null>(null);
  const [borrowerName, setBorrowerName] = useState<string>('');
  const [qty, setQty] = useState<number>(1);
  const [notes, setNotes] = useState<string>('');

  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [successMsg, setSuccessMsg] = useState<string>('');

  const fetchItemsList = async () => {
    try {
      const res = await fetch('/api/items');
      const data = await res.json();
      if (data.success) {
        setItems(data.items || []);
      }
    } catch (e) {
      console.error('Error fetching items:', e);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchItemsList();
      if (preSelectedItem) {
        setSelectedItem(preSelectedItem);
      } else {
        setSelectedItem(null);
      }
      setTransactionType('PINJAM');
      setSelectedUser(null);
      setBorrowerName('');
      setQty(1);
      setNotes('');
      setErrorMsg('');
      setSuccessMsg('');
    }
  }, [isOpen, preSelectedItem]);

  const filteredItems = items.filter(
    (i) =>
      i.name.toLowerCase().includes(itemSearch.toLowerCase()) ||
      i.code.toLowerCase().includes(itemSearch.toLowerCase())
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItem) {
      setErrorMsg('Harap pilih barang terlebih dahulu!');
      return;
    }
    if (!borrowerName.trim() && !selectedUser) {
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
          itemCode: selectedItem.code,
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
        onSuccess();
        setTimeout(() => {
          onClose();
        }, 1200);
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
            <div className="p-2 bg-amber-500/20 text-amber-400 rounded-xl border border-amber-500/30">
              <ArrowRightLeft className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-lg text-white">Input Transaksi Manual</h3>
              <p className="text-xs text-slate-400">Peminjaman atau pengembalian barang tanpa scan barcode</p>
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
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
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

          {/* 1. Select Item */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Pilih Barang <span className="text-rose-400">*</span>
            </label>
            {selectedItem ? (
              <div className="p-3 bg-slate-950 rounded-xl border border-cyan-900/50 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-cyan-950 text-cyan-400 rounded-lg border border-cyan-800">
                    <Package className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-sm">{selectedItem.name}</h4>
                    <p className="text-xs text-slate-400">
                      Kode: <span className="font-mono text-cyan-400">{selectedItem.code}</span> | Tersedia: <b className="text-emerald-400">{selectedItem.availableQty} {selectedItem.unit}</b>
                    </p>
                  </div>
                </div>
                {!preSelectedItem && (
                  <button
                    type="button"
                    onClick={() => setSelectedItem(null)}
                    className="text-xs text-slate-400 hover:text-white underline"
                  >
                    Ganti
                  </button>
                )}
              </div>
            ) : (
              <div className="space-y-2">
                <div className="relative">
                  <Search className="w-4 h-4 absolute left-3 top-3 text-slate-500" />
                  <input
                    type="text"
                    placeholder="Cari barang berdasarkan nama atau kode..."
                    value={itemSearch}
                    onChange={(e) => setItemSearch(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <div className="max-h-36 overflow-y-auto border border-slate-800 rounded-xl divide-y divide-slate-800 bg-slate-950">
                  {filteredItems.length === 0 ? (
                    <div className="p-3 text-xs text-slate-500 text-center">Barang tidak ditemukan</div>
                  ) : (
                    filteredItems.map((item) => (
                      <div
                        key={item.id}
                        onClick={() => setSelectedItem(item)}
                        className="p-2.5 hover:bg-slate-800/80 cursor-pointer flex items-center justify-between text-xs transition-colors"
                      >
                        <div>
                          <span className="font-bold text-white">{item.name}</span>
                          <span className="ml-2 font-mono text-cyan-400">({item.code})</span>
                        </div>
                        <span className="text-slate-400">
                          Stok: <b className="text-emerald-400">{item.availableQty}</b>/{item.totalQty}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* 2. Transaction Type Switch */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Tipe Transaksi</label>
            <div className="grid grid-cols-2 gap-2 p-1 bg-slate-950 rounded-xl border border-slate-800">
              <button
                type="button"
                onClick={() => setTransactionType('PINJAM')}
                className={`py-2 rounded-lg font-bold text-xs flex items-center justify-center space-x-2 transition-all ${
                  transactionType === 'PINJAM'
                    ? 'bg-amber-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <ArrowRightLeft className="w-3.5 h-3.5 rotate-45" />
                <span>Peminjaman</span>
              </button>
              <button
                type="button"
                onClick={() => setTransactionType('KEMBALI')}
                className={`py-2 rounded-lg font-bold text-xs flex items-center justify-center space-x-2 transition-all ${
                  transactionType === 'KEMBALI'
                    ? 'bg-emerald-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <ArrowRightLeft className="w-3.5 h-3.5 -rotate-45" />
                <span>Pengembalian</span>
              </button>
            </div>
          </div>

          {/* 3. Borrower User Selection with Live Search */}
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

          {/* 4. Quantity */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Jumlah Barang {selectedItem ? `(${selectedItem.unit})` : ''}
            </label>
            <input
              type="number"
              min="1"
              max={selectedItem && transactionType === 'PINJAM' ? selectedItem.availableQty : 999}
              value={qty}
              onChange={(e) => setQty(parseInt(e.target.value, 10) || 1)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-cyan-500 font-bold"
            />
          </div>

          {/* 5. Notes */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Catatan / Keterangan (Opsional)
            </label>
            <div className="relative">
              <FileText className="w-4 h-4 absolute left-3.5 top-3 text-slate-500" />
              <input
                type="text"
                placeholder="Keperluan, lokasi pemakaian, dll..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-500"
              />
            </div>
          </div>

          {/* Actions */}
          <div className="pt-2 flex justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-medium"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !selectedItem}
              className={`px-6 py-2.5 rounded-xl font-bold text-white shadow-lg text-xs transition-all disabled:opacity-50 ${
                transactionType === 'PINJAM'
                  ? 'bg-amber-600 hover:bg-amber-500'
                  : 'bg-emerald-600 hover:bg-emerald-500'
              }`}
            >
              {isSubmitting ? 'Memproses...' : `Simpan ${transactionType === 'PINJAM' ? 'Peminjaman' : 'Pengembalian'}`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
