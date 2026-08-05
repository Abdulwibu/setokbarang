import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: Request, { params }: { params: { id: string } }) {
  try {
    const { id } = params;
    // Find by ID or by Code
    const item = await prisma.item.findFirst({
      where: {
        OR: [{ id: id }, { code: id }],
      },
      include: {
        transactions: {
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
      },
    });

    if (!item) {
      return NextResponse.json({ success: false, error: 'Barang tidak ditemukan' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: item });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  try {
    const { id } = params;
    const body = await request.json();
    const { code, name, category, totalQty, availableQty, unit, location } = body;

    const existing = await prisma.item.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ success: false, error: 'Barang tidak ditemukan' }, { status: 404 });
    }

    const updated = await prisma.item.update({
      where: { id },
      data: {
        code: code ?? existing.code,
        name: name ?? existing.name,
        category: category ?? existing.category,
        totalQty: totalQty !== undefined ? parseInt(totalQty, 10) : existing.totalQty,
        availableQty: availableQty !== undefined ? parseInt(availableQty, 10) : existing.availableQty,
        unit: unit ?? existing.unit,
        location: location ?? existing.location,
      },
    });

    return NextResponse.json({ success: true, data: updated });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  try {
    const { id } = params;
    await prisma.item.delete({ where: { id } });
    return NextResponse.json({ success: true, message: 'Barang berhasil dihapus' });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
