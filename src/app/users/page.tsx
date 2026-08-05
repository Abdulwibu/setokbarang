'use client';

import React, { useEffect, useState } from 'react';
import {
  Users,
  Search,
  Plus,
  Edit,
  Trash2,
  X,
  UserCheck,
  Building,
  Phone,
  Mail,
  History,
  AlertCircle,
  Package,
} from 'lucide-react';

export default function UsersPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  // Add / Edit Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editUserData, setEditUserData] = useState<any | null>(null);

  // Form State
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [department, setDepartment] = useState('Staff');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // User History View Modal State
  const [viewHistoryUser, setViewHistoryUser] = useState<any | null>(null);
  const [userHistoryLoading, setUserHistoryLoading] = useState(false);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.append('search', search);

      const res = await fetch(`/api/users?${params.toString()}`);
      const data = await res.json();
      if (data.success) {
        setUsers(data.users || []);
      }
    } catch (err) {
      console.error('Error fetching users:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [search]);

  const handleOpenAddModal = () => {
    setEditUserData(null);
    setCode(`USR-${Math.floor(1000 + Math.random() * 9000)}`);
    setName('');
    setDepartment('Staff');
    setPhone('');
    setEmail('');
    setErrorMsg('');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (user: any) => {
    setEditUserData(user);
    setCode(user.code || '');
    setName(user.name || '');
    setDepartment(user.department || 'Staff');
    setPhone(user.phone || '');
    setEmail(user.email || '');
    setErrorMsg('');
    setIsModalOpen(true);
  };

  const handleDeleteUser = async (id: string, userName: string) => {
    if (!confirm(`Apakah Anda yakin ingin menghapus user peminjam "${userName}"?`)) return;

    try {
      const res = await fetch(`/api/users/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        fetchUsers();
      } else {
        alert(data.error || 'Gagal menghapus user');
      }
    } catch (err) {
      alert('Terjadi kesalahan koneksi server');
    }
  };

  const handleSubmitUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setErrorMsg('Nama Peminjam / User wajib diisi!');
      return;
    }

    setIsSubmitting(true);
    setErrorMsg('');

    try {
      const url = editUserData ? `/api/users/${editUserData.id}` : '/api/users';
      const method = editUserData ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: code.trim(),
          name: name.trim(),
          department: department.trim(),
          phone: phone.trim(),
          email: email.trim(),
        }),
      });

      const data = await res.json();
      if (data.success) {
        setIsModalOpen(false);
        fetchUsers();
      } else {
        setErrorMsg(data.error || 'Gagal menyimpan user.');
      }
    } catch (err) {
      setErrorMsg('Terjadi kesalahan koneksi server.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleViewUserHistory = async (user: any) => {
    setUserHistoryLoading(true);
    setViewHistoryUser(user);
    try {
      const res = await fetch(`/api/users/${user.id}`);
      const data = await res.json();
      if (data.success) {
        setViewHistoryUser(data.data);
      }
    } catch (e) {
      console.error('Error fetching user history:', e);
    } finally {
      setUserHistoryLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white flex items-center space-x-2">
            <span>Manajemen Data User / Peminjam</span>
          </h1>
          <p className="text-xs text-slate-400">
            Kelola daftar nama peminjam terdaftar untuk transaksi peminjaman & pengembalian otomatis
          </p>
        </div>

        <button
          onClick={handleOpenAddModal}
          className="flex items-center space-x-2 px-5 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold rounded-xl shadow-lg transition-all self-start md:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah User Baru</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-lg flex items-center justify-between">
        <div className="relative w-full md:w-96">
          <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-500" />
          <input
            type="text"
            placeholder="Cari nama user, ID/NIP, divisi/kelas, telepon..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
          />
          {search && (
            <button onClick={() => setSearch('')} className="absolute right-3 top-2.5 text-slate-500 hover:text-white">
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <span className="text-xs text-slate-400 hidden md:inline-block">
          Total: <b className="text-cyan-400 font-bold">{users.length}</b> User Terdaftar
        </span>
      </div>

      {/* Users Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-300">
            <thead className="bg-slate-950/80 text-slate-400 text-xs uppercase border-b border-slate-800">
              <tr>
                <th className="p-4">ID Peminjam</th>
                <th className="p-4">Nama Lengkap</th>
                <th className="p-4">Divisi / Jabatan</th>
                <th className="p-4">No. Telepon / Email</th>
                <th className="p-4 text-center">Total Transaksi</th>
                <th className="p-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {loading ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-500">
                    Memuat data user...
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-12 text-center text-slate-400">
                    <Users className="w-12 h-12 text-slate-600 mx-auto mb-2" />
                    <p className="font-semibold text-slate-300">Belum ada data user terdaftar.</p>
                    <p className="text-xs text-slate-500 mt-1">Klik "Tambah User Baru" untuk mendaftarkan peminjam.</p>
                  </td>
                </tr>
              ) : (
                users.map((user) => (
                  <tr key={user.id} className="hover:bg-slate-800/40 transition-colors">
                    {/* User Code */}
                    <td className="p-4 font-mono font-semibold text-cyan-400 text-xs">
                      {user.code}
                    </td>

                    {/* User Name */}
                    <td className="p-4">
                      <div className="font-bold text-white text-sm flex items-center space-x-2">
                        <UserCheck className="w-4 h-4 text-cyan-400" />
                        <span>{user.name}</span>
                      </div>
                    </td>

                    {/* Department */}
                    <td className="p-4 text-xs text-slate-300">
                      <span className="px-2.5 py-1 bg-slate-950 border border-slate-800 rounded-lg font-medium">
                        {user.department || 'Staff'}
                      </span>
                    </td>

                    {/* Contact */}
                    <td className="p-4 text-xs text-slate-400">
                      <div>{user.phone || '-'}</div>
                      <div className="text-[11px] text-slate-500">{user.email || ''}</div>
                    </td>

                    {/* Transactions Count */}
                    <td className="p-4 text-center">
                      <button
                        onClick={() => handleViewUserHistory(user)}
                        className="inline-flex items-center space-x-1 px-3 py-1 bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-cyan-500/40 text-cyan-400 rounded-lg text-xs font-semibold"
                      >
                        <History className="w-3.5 h-3.5" />
                        <span>{user._count?.transactions || 0} Transaksi</span>
                      </button>
                    </td>

                    {/* Actions */}
                    <td className="p-4 text-right space-x-2">
                      <button
                        onClick={() => handleOpenEditModal(user)}
                        className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
                        title="Edit User"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteUser(user.id, user.name)}
                        className="p-1.5 text-rose-400 hover:text-rose-300 hover:bg-rose-950/50 rounded-lg transition-colors"
                        title="Hapus User"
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

      {/* Add / Edit User Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md shadow-2xl text-white overflow-hidden my-8">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900/50">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-cyan-500/20 text-cyan-400 rounded-xl border border-cyan-500/30">
                  <Users className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-lg text-white">
                    {editUserData ? 'Edit Data User' : 'Tambah User Peminjam'}
                  </h3>
                  <p className="text-xs text-slate-400">Isi identitas pengguna peminjam barang</p>
                </div>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitUser} className="p-6 space-y-4">
              {errorMsg && (
                <div className="flex items-start space-x-3 p-3.5 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-300 text-sm">
                  <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {/* ID Peminjam */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  ID Kode Peminjam <span className="text-slate-500">(NIP / NIS / Auto)</span>
                </label>
                <input
                  type="text"
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-cyan-400 font-mono focus:outline-none focus:border-cyan-500"
                />
              </div>

              {/* Nama Lengkap */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Nama Lengkap <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Budi Santoso"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              {/* Divisi / Jabatan */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Divisi / Departemen / Jabatan
                </label>
                <input
                  type="text"
                  placeholder="Contoh: Divisi IT, Staff HR, Kelas XII IPS"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              {/* Telepon & Email */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">No. Telepon / WA</label>
                  <input
                    type="text"
                    placeholder="08123456789"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Email</label>
                  <input
                    type="email"
                    placeholder="user@domain.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-sm font-medium"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-6 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white rounded-xl text-sm font-bold shadow-lg transition-all"
                >
                  {isSubmitting ? 'Simpan...' : 'Simpan Data User'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View User Transaction History Modal */}
      {viewHistoryUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl shadow-2xl text-white overflow-hidden my-8">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900/50">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-cyan-500/20 text-cyan-400 rounded-xl border border-cyan-500/30">
                  <History className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-lg text-white">Riwayat Transaksi User</h3>
                  <p className="text-xs text-slate-400">
                    {viewHistoryUser.name} ({viewHistoryUser.code}) - {viewHistoryUser.department}
                  </p>
                </div>
              </div>
              <button onClick={() => setViewHistoryUser(null)} className="p-1.5 text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 max-h-[420px] overflow-y-auto">
              {userHistoryLoading ? (
                <div className="text-center py-8 text-xs text-slate-500">Memuat riwayat...</div>
              ) : !viewHistoryUser.transactions || viewHistoryUser.transactions.length === 0 ? (
                <div className="text-center py-8 text-xs text-slate-400">Belum pernah melakukan peminjaman/pengembalian barang.</div>
              ) : (
                <div className="space-y-3">
                  {viewHistoryUser.transactions.map((tx: any) => (
                    <div key={tx.id} className="p-3.5 bg-slate-950 rounded-xl border border-slate-800 flex items-center justify-between text-xs">
                      <div className="space-y-1">
                        <div className="flex items-center space-x-2">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              tx.type === 'PINJAM' ? 'bg-amber-500/20 text-amber-400' : 'bg-emerald-500/20 text-emerald-400'
                            }`}
                          >
                            {tx.type}
                          </span>
                          <span className="font-bold text-white">{tx.item?.name}</span>
                          <span className="font-mono text-cyan-400">({tx.item?.code})</span>
                        </div>
                        <p className="text-slate-400">
                          Jumlah: <b>{tx.qty} {tx.item?.unit || 'unit'}</b> {tx.notes ? `| Catatan: ${tx.notes}` : ''}
                        </p>
                      </div>
                      <span className="text-slate-500 text-[11px]">
                        {new Date(tx.createdAt).toLocaleString('id-ID')}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
