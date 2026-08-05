import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search') || '';
    const category = searchParams.get('category') || '';
    const code = searchParams.get('code') || '';

    const where: any = {};
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { code: { contains: search } },
        { location: { contains: search } },
      ];
    }
    if (category && category !== 'All') {
      where.category = category;
    }
    if (code) {
      where.code = code;
    }

    const items = await prisma.item.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        _count: {
          select: { transactions: true }
        }
      }
    });

    // Summary statistics
    const totalItems = await prisma.item.count();
    const categories = await prisma.item.findMany({
      select: { category: true },
      distinct: ['category'],
    });

    const itemsRaw = await prisma.item.findMany();
    const totalQtyCount = itemsRaw.reduce((acc, curr) => acc + curr.totalQty, 0);
    const availableQtyCount = itemsRaw.reduce((acc, curr) => acc + curr.availableQty, 0);
    const borrowedQtyCount = totalQtyCount - availableQtyCount;
    const lowStockCount = itemsRaw.filter((i) => i.availableQty <= 2).length;

    return NextResponse.json({
      success: true,
      items,
      stats: {
        totalItems,
        totalQtyCount,
        availableQtyCount,
        borrowedQtyCount,
        lowStockCount,
        categories: categories.map((c) => c.category),
      },
    });
  } catch (error: any) {
    console.error('Error fetching items:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Gagal mengambil data barang' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    
    // Check if bulk insert
    if (Array.isArray(body)) {
      const createdItems = [];
      for (const itemData of body) {
        const itemCode = itemData.code || `BRG-${Math.floor(100000 + Math.random() * 900000)}`;
        const total = parseInt(itemData.totalQty || itemData.qty || '1', 10);
        
        // Upsert by code
        const item = await prisma.item.upsert({
          where: { code: itemCode },
          update: {
            name: itemData.name,
            category: itemData.category || 'Umum',
            totalQty: total,
            availableQty: total,
            unit: itemData.unit || 'Pcs',
            location: itemData.location || 'Gudang Utama',
          },
          create: {
            code: itemCode,
            name: itemData.name,
            category: itemData.category || 'Umum',
            totalQty: total,
            availableQty: total,
            unit: itemData.unit || 'Pcs',
            location: itemData.location || 'Gudang Utama',
          },
        });
        createdItems.push(item);
      }
      return NextResponse.json({ success: true, count: createdItems.length, data: createdItems });
    }

    // Single item insert
    const { code, name, category, totalQty, unit, location } = body;

    if (!name) {
      return NextResponse.json({ success: false, error: 'Nama barang wajib diisi' }, { status: 400 });
    }

    const itemCode = code && code.trim() !== '' ? code.trim() : `BRG-${Math.floor(100000 + Math.random() * 900000)}`;
    const total = parseInt(totalQty || '1', 10);

    // Check duplicate code
    const existing = await prisma.item.findUnique({ where: { code: itemCode } });
    if (existing) {
      return NextResponse.json({ success: false, error: `Kode barang ${itemCode} sudah terdaftar!` }, { status: 400 });
    }

    const newItem = await prisma.item.create({
      data: {
        code: itemCode,
        name,
        category: category || 'Umum',
        totalQty: total,
        availableQty: total,
        unit: unit || 'Pcs',
        location: location || 'Gudang Utama',
      },
    });

    return NextResponse.json({ success: true, data: newItem });
  } catch (error: any) {
    console.error('Error creating item:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Gagal menambahkan barang' },
      { status: 500 }
    );
  }
}
