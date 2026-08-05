'use client';

import React, { useEffect, useRef } from 'react';
import JsBarcode from 'jsbarcode';
import { Download, Printer, Copy, Check } from 'lucide-react';

interface BarcodeGeneratorProps {
  code: string;
  name?: string;
  category?: string;
  location?: string;
  width?: number;
  height?: number;
  showText?: boolean;
}

export default function BarcodeGenerator({
  code,
  name,
  category,
  location,
  width = 2,
  height = 50,
  showText = true,
}: BarcodeGeneratorProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [copied, setCopied] = React.useState(false);

  useEffect(() => {
    if (svgRef.current && code) {
      try {
        JsBarcode(svgRef.current, code, {
          format: 'CODE128',
          width: width,
          height: height,
          displayValue: showText,
          fontOptions: 'bold',
          fontSize: 14,
          textMargin: 4,
          margin: 10,
          background: '#ffffff',
          lineColor: '#0f172a',
        });
      } catch (err) {
        console.error('JsBarcode rendering error:', err);
      }
    }
  }, [code, width, height, showText]);

  const handleDownload = () => {
    if (!svgRef.current) return;
    const svgData = new XMLSerializer().serializeToString(svgRef.current);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();

    img.onload = () => {
      canvas.width = img.width + 40;
      canvas.height = img.height + 60;
      if (ctx) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // Draw Header text if name exists
        if (name) {
          ctx.fillStyle = '#0f172a';
          ctx.font = 'bold 16px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(name.substring(0, 30), canvas.width / 2, 25);
        }

        ctx.drawImage(img, 20, 35);
        
        const pngFile = canvas.toDataURL('image/png');
        const downloadLink = document.createElement('a');
        downloadLink.href = pngFile;
        downloadLink.download = `Barcode-${code}.png`;
        document.body.appendChild(downloadLink);
        downloadLink.click();
        document.body.removeChild(downloadLink);
      }
    };
    img.src = 'data:image/svg+xml;base64,' + btoa(svgData);
  };

  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const svgHtml = svgRef.current?.outerHTML || '';

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Cetak Barcode - ${code}</title>
          <style>
            body {
              font-family: sans-serif;
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: center;
              min-height: 100vh;
              margin: 0;
              padding: 20px;
            }
            .label-card {
              border: 2px dashed #000;
              padding: 15px 25px;
              border-radius: 8px;
              text-align: center;
              background: #fff;
            }
            .item-title {
              font-size: 18px;
              font-weight: bold;
              margin-bottom: 5px;
            }
            .item-sub {
              font-size: 12px;
              color: #555;
              margin-bottom: 10px;
            }
            @media print {
              body { min-height: auto; }
              .no-print { display: none; }
            }
          </style>
        </head>
        <body>
          <div class="label-card">
            ${name ? `<div class="item-title">${name}</div>` : ''}
            ${location ? `<div class="item-sub">Lokasi: ${location} | Kat: ${category || 'Umum'}</div>` : ''}
            <div>${svgHtml}</div>
          </div>
          <script>
            window.onload = () => {
              window.print();
              setTimeout(() => window.close(), 1000);
            };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  const copyCode = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex flex-col items-center bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-3">
      {name && (
        <div className="text-center max-w-xs">
          <p className="font-bold text-slate-800 text-sm truncate">{name}</p>
          {location && <p className="text-xs text-slate-500">Lokasi: {location}</p>}
        </div>
      )}

      {/* SVG Barcode Render */}
      <div className="p-2 bg-white rounded border border-slate-100 flex justify-center">
        <svg ref={svgRef}></svg>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center space-x-2">
        <button
          onClick={copyCode}
          title="Salin Kode"
          className="p-2 text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg text-xs font-medium transition-colors"
        >
          {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
        </button>

        <button
          onClick={handleDownload}
          title="Download Gambar Barcode"
          className="flex items-center space-x-1 px-3 py-1.5 bg-slate-800 hover:bg-slate-900 text-white rounded-lg text-xs font-medium transition-colors shadow-sm"
        >
          <Download className="w-3.5 h-3.5" />
          <span>PNG</span>
        </button>

        <button
          onClick={handlePrint}
          title="Cetak Label Barcode"
          className="flex items-center space-x-1 px-3 py-1.5 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg text-xs font-medium transition-colors shadow-sm"
        >
          <Printer className="w-3.5 h-3.5" />
          <span>Cetak</span>
        </button>
      </div>
    </div>
  );
}
