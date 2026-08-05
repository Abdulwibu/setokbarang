import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search') || '';
    const type = searchParams.get('type') || '';

    const where: any = {};
    if (type && type !== 'All') {
      where.type = type;
    }
    if (search) {
      where.OR = [
        { borrowerName: { contains: search } },
        { notes: { contains: search } },
        { item: { name: { contains: search } } },
        { item: { code: { contains: search } } },
        { user: { name: { contains: search } } },
        { user: { department: { contains: search } } },
      ];
    }

    const transactions = await prisma.transaction.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        item: true,
        user: true,
      },
    });

    return NextResponse.json({ success: true, data: transactions });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { itemCode, type, qty, borrowerName, userId, notes } = body;

    if (!itemCode || !type || (!borrowerName && !userId)) {
      return NextResponse.json(
        { success: false, error: 'Kode Barang, Tipe (PINJAM/KEMBALI), dan Nama Peminjam wajib diisi!' },
        { status: 400 }
      );
    }

    const amount = parseInt(qty || '1', 10);
    if (isNaN(amount) || amount <= 0) {
      return NextResponse.json({ success: false, error: 'Jumlah barang harus lebih dari 0' }, { status: 400 });
    }

    // Find item
    const item = await prisma.item.findFirst({
      where: {
        OR: [{ code: itemCode }, { id: itemCode }],
      },
    });

    if (!item) {
      return NextResponse.json(
        { success: false, error: `Barang dengan kode "${itemCode}" tidak ditemukan!` },
        { status: 404 }
      );
    }

    // Find user if userId passed or find by name
    let foundUserId: string | null = userId || null;
    let finalBorrowerName = borrowerName ? borrowerName.trim() : '';

    if (userId) {
      const dbUser = await prisma.user.findUnique({ where: { id: userId } });
      if (dbUser) {
        finalBorrowerName = dbUser.name;
      }
    } else if (finalBorrowerName) {
      // Auto match or auto create user if needed
      const existingUser = await prisma.user.findFirst({
        where: { name: finalBorrowerName },
      });
      if (existingUser) {
        foundUserId = existingUser.id;
      }
    }

    if (type === 'PINJAM') {
      if (item.availableQty < amount) {
        return NextResponse.json(
          {
            success: false,
            error: `Stok "${item.name}" tidak mencukupi! (Tersedia: ${item.availableQty} ${item.unit})`,
          },
          { status: 400 }
        );
      }
    }

    // Run in transaction
    const result = await prisma.$transaction(async (tx) => {
      const newAvailableQty =
        type === 'PINJAM'
          ? item.availableQty - amount
          : Math.min(item.totalQty, item.availableQty + amount);

      // 1. Update item stock
      const updatedItem = await tx.item.update({
        where: { id: item.id },
        data: { availableQty: newAvailableQty },
      });

      // 2. Create transaction record
      const transaction = await tx.transaction.create({
        data: {
          itemId: item.id,
          userId: foundUserId,
          type: type.toUpperCase(),
          qty: amount,
          borrowerName: finalBorrowerName,
          notes: notes || null,
        },
        include: {
          item: true,
          user: true,
        },
      });

      return { transaction, updatedItem };
    });

    return NextResponse.json({
      success: true,
      message: `Berhasil memproses ${type === 'PINJAM' ? 'Peminjaman' : 'Pengembalian'} ${item.name}!`,
      data: result,
    });
  } catch (error: any) {
    console.error('Error transaction:', error);
    return NextResponse.json({ success: false, error: error.message || 'Gagal memproses transaksi' }, { status: 500 });
  }
}
