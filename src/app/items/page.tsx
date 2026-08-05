'use client';

import React, { useEffect, useState } from 'react';
import {
  Search,
  Filter,
  Plus,
  QrCode,
  FileUp,
  Edit,
  Trash2,
  Printer,
  X,
  Package,
  ArrowRightLeft,
} from 'lucide-react';
import ItemModal from '@/components/ItemModal';
import PDFImporterModal from '@/components/PDFImporterModal';
import BarcodeGenerator from '@/components/BarcodeGenerator';
import TransactionModal from '@/components/TransactionModal';

export default function ItemsPage() {
  const [items, setItems] = useState<any[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [loading, setLoading] = useState(true);

  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isPdfModalOpen, setIsPdfModalOpen] = useState(false);
  const [isTxModalOpen, setIsTxModalOpen] = useState(false);
  
  const [editItemData, setEditItemData] = useState<any | null>(null);
  const [selectedTxItem, setSelectedTxItem] = useState<any | null>(null);

  // Barcode View Modal
  const [activeBarcodeItem, setActiveBarcodeItem] = useState<any | null>(null);

  const fetchItems = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (selectedCategory && selectedCategory !== 'All') params.append('category', selectedCategory);

      const res = await fetch(`/api/items?${params.toString()}`);
      const data = await res.json();
      if (data.success) {
        setItems(data.items || []);
        if (data.stats && data.stats.categories) {
          setCategories(data.stats.categories);
        }
      }
    } catch (err) {
      console.error('Error fetching items:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, [search, selectedCategory]);

  const handleDeleteItem = async (id: string, name: string) => {
    if (!confirm(`Apakah Anda yakin ingin menghapus barang "${name}"?`)) return;

    try {
      const res = await fetch(`/api/items/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        fetchItems();
      } else {
        alert(data.error || 'Gagal menghapus barang');
      }
    } catch (err) {
      alert('Terjadi kesalahan koneksi server');
    }
  };

  // Batch Barcode Print Handler
  const handlePrintBatchBarcodes = () => {
    if (items.length === 0) {
      alert('Tidak ada barang yang ditampilkan.');
      return;
    }

    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const cardsHtml = items
      .map(
        (item) => `
      <div class="card">
        <div class="item-name">${item.name}</div>
        <div class="item-code">KODE: ${item.code}</div>
        <svg id="barcode-${item.code}"></svg>
        <div class="item-sub">Lokasi: ${item.location || 'Gudang'}</div>
      </div>
    `
      )
      .join('');

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Cetak Lembar Barcode Stok (${items.length} Barang)</title>
          <script src="https://cdn.jsdelivr.net/npm/jsbarcode@3.11.6/dist/JsBarcode.all.min.js"></script>
          <style>
            body { font-family: sans-serif; padding: 20px; background: #fff; margin: 0; }
            h2 { text-align: center; margin-bottom: 20px; font-size: 18px; }
            .grid {
              display: grid;
              grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
              gap: 15px;
            }
            .card {
              border: 1px border-slate-300;
              border: 1px dashed #64748b;
              padding: 12px;
              border-radius: 8px;
              text-align: center;
              page-break-inside: avoid;
            }
            .item-name { font-weight: bold; font-size: 14px; margin-bottom: 3px; }
            .item-code { font-size: 11px; color: #475569; margin-bottom: 5px; font-family: monospace; }
            .item-sub { font-size: 10px; color: #64748b; margin-top: 4px; }
            @media print {
              .no-print { display: none; }
              body { padding: 0; }
            }
          </style>
        </head>
        <body>
          <h2 class="no-print">Lembar Cetak Barcode Inventaris Stok (${items.length} Barang)</h2>
          <div class="grid">${cardsHtml}</div>
          <script>
            window.onload = () => {
              ${JSON.stringify(items)}.forEach(item => {
                try {
                  JsBarcode("#barcode-" + item.code, item.code, {
                    format: "CODE128",
                    width: 1.8,
                    height: 45,
                    fontSize: 12,
                    margin: 5
                  });
                } catch(e){}
              });
              setTimeout(() => { window.print(); }, 800);
            };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <div className="space-y-6">
      {/* Top Header & Action Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Daftar Stok Barang</h1>
          <p className="text-xs text-slate-400">Kelola katalog inventaris, stok, dan barcode barang</p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            onClick={() => {
              setSelectedTxItem(null);
              setIsTxModalOpen(true);
            }}
            className="flex items-center space-x-2 px-4 py-2.5 bg-amber-600/20 text-amber-400 hover:bg-amber-600/30 border border-amber-500/30 rounded-xl text-sm font-semibold transition-colors"
          >
            <ArrowRightLeft className="w-4 h-4" />
            <span>Pinjam / Kembali Manual</span>
          </button>

          <button
            onClick={() => setIsPdfModalOpen(true)}
            className="flex items-center space-x-2 px-4 py-2.5 bg-blue-600/20 text-blue-400 hover:bg-blue-600/30 border border-blue-500/30 rounded-xl text-sm font-semibold transition-colors"
          >
            <FileUp className="w-4 h-4" />
            <span>Import PDF</span>
          </button>

          <button
            onClick={handlePrintBatchBarcodes}
            className="flex items-center space-x-2 px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-sm font-semibold transition-colors"
          >
            <Printer className="w-4 h-4 text-cyan-400" />
            <span>Cetak Semua Barcode</span>
          </button>

          <button
            onClick={() => {
              setEditItemData(null);
              setIsAddModalOpen(true);
            }}
            className="flex items-center space-x-2 px-4 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold rounded-xl shadow-lg transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Barang</span>
          </button>
        </div>
      </div>

      {/* Search & Category Filter Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-lg flex flex-col md:flex-row gap-3 items-center justify-between">
        {/* Search Field */}
        <div className="relative w-full md:w-96">
          <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-500" />
          <input
            type="text"
            placeholder="Cari nama barang, kode barcode, lokasi..."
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

        {/* Category Pill Filters */}
        <div className="flex items-center space-x-2 overflow-x-auto w-full md:w-auto pb-1 md:pb-0">
          <Filter className="w-4 h-4 text-slate-500 shrink-0" />
          <button
            onClick={() => setSelectedCategory('All')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
              selectedCategory === 'All'
                ? 'bg-cyan-600 text-white shadow-md'
                : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
            }`}
          >
            Semua ({items.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                selectedCategory === cat
                  ? 'bg-cyan-600 text-white shadow-md'
                  : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Main Stock Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-300">
            <thead className="bg-slate-950/80 text-slate-400 text-xs uppercase border-b border-slate-800">
              <tr>
                <th className="p-4">Kode Barcode</th>
                <th className="p-4">Nama Barang</th>
                <th className="p-4">Kategori</th>
                <th className="p-4">Lokasi</th>
                <th className="p-4 text-center">Tersedia / Total</th>
                <th className="p-4 text-center">Transaksi</th>
                <th className="p-4 text-center">Barcode</th>
                <th className="p-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {loading ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-slate-500">
                    Memuat data barang...
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-12 text-center text-slate-400">
                    <Package className="w-12 h-12 text-slate-600 mx-auto mb-2" />
                    <p className="font-semibold text-slate-300">Tidak ada data barang ditemukan.</p>
                    <p className="text-xs text-slate-500 mt-1">
                      Coba ubah kata kunci pencarian atau tambah barang baru.
                    </p>
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-800/50 transition-colors">
                    {/* Barcode Code */}
                    <td className="p-4 font-mono font-semibold text-cyan-400 text-xs">
                      {item.code}
                    </td>

                    {/* Name & Unit */}
                    <td className="p-4">
                      <div className="font-bold text-white text-sm">{item.name}</div>
                      <div className="text-xs text-slate-500">Satuan: {item.unit}</div>
                    </td>

                    {/* Category Badge */}
                    <td className="p-4">
                      <span className="px-2.5 py-1 bg-slate-950 border border-slate-800 text-slate-300 rounded-lg text-xs font-medium">
                        {item.category}
                      </span>
                    </td>

                    {/* Location */}
                    <td className="p-4 text-xs text-slate-400">
                      {item.location || 'Gudang Utama'}
                    </td>

                    {/* Stock Counts */}
                    <td className="p-4 text-center">
                      <div className="inline-flex items-center space-x-2">
                        <span
                          className={`font-bold text-sm ${
                            item.availableQty <= 2 ? 'text-rose-400' : 'text-emerald-400'
                          }`}
                        >
                          {item.availableQty}
                        </span>
                        <span className="text-slate-600">/</span>
                        <span className="text-slate-400 text-xs font-semibold">{item.totalQty}</span>
                      </div>
                    </td>

                    {/* Manual Pinjam / Kembali Trigger */}
                    <td className="p-4 text-center">
                      <button
                        onClick={() => {
                          setSelectedTxItem(item);
                          setIsTxModalOpen(true);
                        }}
                        className="inline-flex items-center space-x-1.5 px-3 py-1.5 bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/30 rounded-lg text-xs font-semibold transition-colors"
                      >
                        <ArrowRightLeft className="w-3.5 h-3.5" />
                        <span>Pinjam/Kembali</span>
                      </button>
                    </td>

                    {/* Barcode View Trigger */}
                    <td className="p-4 text-center">
                      <button
                        onClick={() => setActiveBarcodeItem(item)}
                        className="inline-flex items-center space-x-1.5 px-3 py-1.5 bg-slate-950 hover:bg-slate-800 text-cyan-400 border border-slate-800 hover:border-cyan-500/40 rounded-lg text-xs font-medium transition-colors"
                      >
                        <QrCode className="w-3.5 h-3.5" />
                        <span>Lihat</span>
                      </button>
                    </td>

                    {/* Actions (Edit / Delete) */}
                    <td className="p-4 text-right space-x-2">
                      <button
                        onClick={() => {
                          setEditItemData(item);
                          setIsAddModalOpen(true);
                        }}
                        className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
                        title="Edit Barang"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteItem(item.id, item.name)}
                        className="p-1.5 text-rose-400 hover:text-rose-300 hover:bg-rose-950/50 rounded-lg transition-colors"
                        title="Hapus Barang"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Barcode View Modal */}
      {activeBarcodeItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 w-full max-w-sm text-white shadow-2xl relative space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-bold text-base">Detail Barcode</h3>
              <button
                onClick={() => setActiveBarcodeItem(null)}
                className="p-1 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <BarcodeGenerator
              code={activeBarcodeItem.code}
              name={activeBarcodeItem.name}
              category={activeBarcodeItem.category}
              location={activeBarcodeItem.location}
            />
          </div>
        </div>
      )}

      {/* Add / Edit Item Modal */}
      <ItemModal
        isOpen={isAddModalOpen}
        onClose={() => {
          setIsAddModalOpen(false);
          setEditItemData(null);
        }}
        onSuccess={fetchItems}
        editItem={editItemData}
      />

      {/* PDF Importer Modal */}
      <PDFImporterModal
        isOpen={isPdfModalOpen}
        onClose={() => setIsPdfModalOpen(false)}
        onSuccess={fetchItems}
      />

      {/* Manual Transaction Modal */}
      <TransactionModal
        isOpen={isTxModalOpen}
        onClose={() => {
          setIsTxModalOpen(false);
          setSelectedTxItem(null);
        }}
        onSuccess={fetchItems}
        preSelectedItem={selectedTxItem}
      />
    </div>
  );
}
