'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Search, User, Check, Plus, Building, Phone } from 'lucide-react';

interface UserSelectProps {
  selectedUserId?: string | null;
  borrowerName: string;
  onSelectUser: (user: any | null, customName?: string) => void;
}

export default function UserSelect({
  selectedUserId,
  borrowerName,
  onSelectUser,
}: UserSelectProps) {
  const [users, setUsers] = useState<any[]>([]);
  const [search, setSearch] = useState<string>('');
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [selectedUserObj, setSelectedUserObj] = useState<any | null>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);

  const fetchUsers = async () => {
    try {
      const res = await fetch('/api/users');
      const data = await res.json();
      if (data.success) {
        setUsers(data.users || []);
        if (selectedUserId) {
          const match = (data.users || []).find((u: any) => u.id === selectedUserId);
          if (match) setSelectedUserObj(match);
        }
      }
    } catch (e) {
      console.error('Error loading users:', e);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredUsers = users.filter(
    (u) =>
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.code.toLowerCase().includes(search.toLowerCase()) ||
      (u.department && u.department.toLowerCase().includes(search.toLowerCase()))
  );

  const handlePickUser = (user: any) => {
    setSelectedUserObj(user);
    onSelectUser(user, user.name);
    setSearch('');
    setIsOpen(false);
  };

  const handleClearSelection = () => {
    setSelectedUserObj(null);
    onSelectUser(null, '');
    setSearch('');
  };

  return (
    <div ref={wrapperRef} className="relative space-y-1">
      {selectedUserObj ? (
        <div className="p-3 bg-slate-950 border border-cyan-900/60 rounded-xl flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-cyan-950 text-cyan-400 rounded-lg border border-cyan-800">
              <User className="w-4 h-4" />
            </div>
            <div>
              <div className="font-bold text-white text-sm flex items-center space-x-2">
                <span>{selectedUserObj.name}</span>
                <span className="text-[10px] px-2 py-0.5 bg-cyan-950 text-cyan-400 border border-cyan-800 rounded-full font-mono">
                  {selectedUserObj.code}
                </span>
              </div>
              <p className="text-xs text-slate-400">
                {selectedUserObj.department || 'Umum'} {selectedUserObj.phone ? `• ${selectedUserObj.phone}` : ''}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClearSelection}
            className="text-xs text-slate-400 hover:text-white underline"
          >
            Ganti / Cari User Lain
          </button>
        </div>
      ) : (
        <div className="relative">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-500" />
            <input
              type="text"
              placeholder="Cari nama user terdaftar atau ketik nama baru..."
              value={search || borrowerName}
              onFocus={() => setIsOpen(true)}
              onChange={(e) => {
                setSearch(e.target.value);
                onSelectUser(null, e.target.value);
                setIsOpen(true);
              }}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-500"
            />
          </div>

          {/* Search Dropdown Popup */}
          {isOpen && (
            <div className="absolute left-0 right-0 top-full mt-1 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl z-50 max-h-56 overflow-y-auto divide-y divide-slate-800">
              <div className="p-2 text-[10px] font-semibold uppercase text-slate-500 bg-slate-950/60 sticky top-0">
                Daftar User Terdaftar ({filteredUsers.length})
              </div>

              {filteredUsers.length === 0 ? (
                <div className="p-3 text-xs text-slate-400 text-center">
                  User terdaftar tidak ditemukan.{' '}
                  <span className="text-cyan-400 font-semibold">"{search}"</span> akan digunakan sebagai nama peminjam baru.
                </div>
              ) : (
                filteredUsers.map((user) => (
                  <div
                    key={user.id}
                    onClick={() => handlePickUser(user)}
                    className="p-3 hover:bg-slate-800/80 cursor-pointer flex items-center justify-between transition-colors"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="p-1.5 bg-slate-800 text-cyan-400 rounded-lg">
                        <User className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="font-bold text-white text-xs flex items-center space-x-1.5">
                          <span>{user.name}</span>
                          <span className="text-[10px] font-mono text-cyan-400">({user.code})</span>
                        </div>
                        <div className="text-[11px] text-slate-400 flex items-center space-x-2">
                          <span>{user.department || 'Staff'}</span>
                          {user.phone && <span>• {user.phone}</span>}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="px-2.5 py-1 bg-cyan-600/20 text-cyan-400 border border-cyan-500/30 rounded text-[11px] font-semibold hover:bg-cyan-600 hover:text-white transition-colors"
                    >
                      Pilih
                    </button>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
