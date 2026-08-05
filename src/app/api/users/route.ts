import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search') || '';

    const where: any = {};
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { code: { contains: search } },
        { department: { contains: search } },
        { phone: { contains: search } },
        { email: { contains: search } },
      ];
    }

    const users = await prisma.user.findMany({
      where,
      orderBy: { name: 'asc' },
      include: {
        _count: {
          select: { transactions: true },
        },
      },
    });

    return NextResponse.json({ success: true, users });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { code, name, department, phone, email } = body;

    if (!name || !name.trim()) {
      return NextResponse.json({ success: false, error: 'Nama peminjam/user wajib diisi' }, { status: 400 });
    }

    const userCode = code && code.trim() !== '' ? code.trim() : `USR-${Math.floor(1000 + Math.random() * 9000)}`;

    // Check duplicate code
    const existing = await prisma.user.findUnique({ where: { code: userCode } });
    if (existing) {
      return NextResponse.json(
        { success: false, error: `Kode ID Peminjam ${userCode} sudah terdaftar!` },
        { status: 400 }
      );
    }

    const newUser = await prisma.user.create({
      data: {
        code: userCode,
        name: name.trim(),
        department: department ? department.trim() : 'Staff',
        phone: phone ? phone.trim() : null,
        email: email ? email.trim() : null,
      },
    });

    return NextResponse.json({ success: true, data: newUser });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
