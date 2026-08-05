import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { rawText } = body;

    if (!rawText || typeof rawText !== 'string') {
      return NextResponse.json(
        { success: false, error: 'Teks dari PDF tidak ditemukan' },
        { status: 400 }
      );
    }

    const lines = rawText
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line.length > 0);

    const parsedItems: Array<{
      code: string;
      name: string;
      category: string;
      totalQty: number;
      unit: string;
      location: string;
    }> = [];

    // Parse lines into items
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];

      // Skip table header lines
      if (
        /kode|nama|kategori|jumlah|qty|stok|lokasi|no|keterangan/i.test(line) &&
        !/\d/.test(line)
      ) {
        continue;
      }

      // Pattern 1: CSV or tab separated (e.g. BRG-001, Proyektor, Elektronik, 5, Pcs, Rak A)
      const parts = line.split(/[,;\t|]+/).map((p) => p.trim());
      if (parts.length >= 2) {
        let code = parts[0];
        let name = parts[1];
        let category = parts[2] || 'Umum';
        let qty = parseInt(parts[3] || '1', 10);
        let unit = parts[4] || 'Pcs';
        let location = parts[5] || 'Gudang Utama';

        if (!isNaN(qty) && name && name.length > 1) {
          parsedItems.push({
            code: code.length > 2 ? code : `BRG-${Math.floor(100000 + Math.random() * 900000)}`,
            name,
            category,
            totalQty: Math.max(1, qty),
            unit: unit || 'Pcs',
            location,
          });
          continue;
        }
      }

      // Pattern 2: Regex extraction for general lines
      // Example: "1. BRG-101 Laptop Asus (Elektronik) Qty: 5 Pcs - Gudang 1"
      const codeMatch = line.match(/\b([A-Z0-9]{3,10}-\d+|\d{5,13}|BRG-\d+)\b/i);
      const qtyMatch = line.match(/(?:qty|jumlah|stok|count)?\s*[:=]?\s*(\d+)\s*(pcs|unit|buah|set|box)?/i);

      if (codeMatch || line.length > 5) {
        const code = codeMatch ? codeMatch[1].toUpperCase() : `BRG-${Math.floor(100000 + Math.random() * 900000)}`;
        // Clean name from code and numbers
        let cleanName = line
          .replace(codeMatch ? codeMatch[0] : '', '')
          .replace(/^\d+[\.\)\-]\s*/, '') // Remove row numbers like "1."
          .replace(/(?:qty|jumlah|stok)?\s*[:=]?\s*\d+\s*(pcs|unit|buah|set|box)?/gi, '')
          .trim();

        if (cleanName.length >= 2) {
          const qty = qtyMatch ? parseInt(qtyMatch[1], 10) : 1;
          const unit = qtyMatch && qtyMatch[2] ? qtyMatch[2] : 'Pcs';

          parsedItems.push({
            code,
            name: cleanName,
            category: 'Umum',
            totalQty: isNaN(qty) || qty <= 0 ? 1 : qty,
            unit,
            location: 'Gudang Utama',
          });
        }
      }
    }

    return NextResponse.json({
      success: true,
      extractedCount: parsedItems.length,
      items: parsedItems,
    });
  } catch (error: any) {
    console.error('Error parsing PDF text:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Gagal memproses file PDF' },
      { status: 500 }
    );
  }
}
