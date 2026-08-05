import type { Metadata } from 'next';
import './globals.css';
import Navbar from '@/components/Navbar';

export const metadata: Metadata = {
  title: 'Stokify - Sistem Manajemen Stok & Peminjaman Barang Barcode',
  description: 'Aplikasi manajemen inventaris stok barang, peminjaman & pengembalian otomatis via scan barcode kamera HP, generator barcode, dan import dari PDF.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body className="bg-slate-950 text-slate-100 flex flex-col min-h-screen">
        <Navbar />
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {children}
        </main>
        <footer className="bg-slate-900 border-t border-slate-800 text-slate-400 py-6 text-center text-xs">
          <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
            <p>© {new Date().getFullYear()} Stokify Inventory System. All rights reserved.</p>
            <p className="text-slate-500">Mendukung Scan Kamera HP, Barcode CODE128 & Cloud Database.</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
