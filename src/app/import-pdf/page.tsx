'use client';

import React, { useState } from 'react';
import PDFImporterModal from '@/components/PDFImporterModal';
import { FileUp, CheckCircle2, Download, FileText, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default function ImportPDFPage() {
  const [isModalOpen, setIsModalOpen] = useState(true);

  const samplePdfContent = `KODE,NAMA_BARANG,KATEGORI,JUMLAH,SATUAN,LOKASI
BRG-2001,Kamera DSLR Canon EOS 1500D,Elektronik,4,Unit,Rak B-1
BRG-2002,Tripod Takara Video,Aksesori,6,Pcs,Rak B-2
BRG-2003,Mikrofon Clip-On Boya BY-M1,Aksesori,12,Pcs,Rak B-3
BRG-2004,Lampu Studio Softbox Godox,Elektronik,3,Set,Rak A-4
BRG-2005,Memori SanDisk Extreme 64GB,Aksesori,15,Pcs,Laci 2`;

  const downloadSampleTemplate = () => {
    const element = document.createElement('a');
    const file = new Blob([samplePdfContent], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = 'Sample_Stok_Barang.txt';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="text-center space-y-2 py-4">
        <div className="inline-flex items-center space-x-2 px-3 py-1 bg-blue-500/10 border border-blue-500/20 text-blue-400 rounded-full text-xs font-semibold">
          <FileUp className="w-3.5 h-3.5" />
          <span>Fitur Import Otomatis Data Stok</span>
        </div>
        <h1 className="text-3xl font-extrabold text-white">Import Stok Barang dari PDF / File</h1>
        <p className="text-sm text-slate-400 max-w-md mx-auto">
          Unggah dokumen PDF daftar inventaris Anda untuk mengekstrak dan memasukkan data barang ke database secara cepat.
        </p>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-2xl space-y-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 p-4 bg-slate-950 rounded-2xl border border-slate-800">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-blue-500/10 text-blue-400 rounded-xl border border-blue-500/20">
              <FileText className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-white text-sm">Unduh File Contoh Format PDF / TXT</h4>
              <p className="text-xs text-slate-400">Gunakan file contoh ini untuk mencoba fitur ekstraksi stok PDF</p>
            </div>
          </div>

          <button
            onClick={downloadSampleTemplate}
            className="flex items-center space-x-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-xl border border-slate-700 transition-colors shrink-0"
          >
            <Download className="w-4 h-4 text-cyan-400" />
            <span>Download Sample (.txt / .pdf)</span>
          </button>
        </div>

        <div className="text-center py-6 space-y-4">
          <button
            onClick={() => setIsModalOpen(true)}
            className="px-8 py-3.5 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white font-bold rounded-2xl shadow-xl hover:shadow-cyan-500/20 active:scale-95 transition-all text-base"
          >
            Buka Form Upload PDF & Ekstrak Data
          </button>

          <div>
            <Link href="/items" className="text-xs text-slate-400 hover:text-white underline">
              Atau kembali ke Daftar Stok Barang
            </Link>
          </div>
        </div>
      </div>

      <PDFImporterModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={() => {}}
      />
    </div>
  );
}
