"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";

export function QrBadge({ code, size = 180 }: { code: string; size?: number }) {
  const [dataUrl, setDataUrl] = useState<string | null>(null);

  useEffect(() => {
    const url = `${window.location.origin}/connect/${code}`;
    QRCode.toDataURL(url, {
      width: size * 2,
      margin: 1,
      color: { dark: "#073649", light: "#ffffff" },
    })
      .then(setDataUrl)
      .catch(() => setDataUrl(null));
  }, [code, size]);

  return (
    <div className="flex flex-col items-center gap-2">
      <div
        className="overflow-hidden rounded-2xl border-4 border-teal-600 bg-white p-2 shadow-card"
        style={{ width: size + 20, height: size + 20 }}
      >
        {dataUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={dataUrl} alt={`QR code linking to founder profile ${code}`} width={size} height={size} />
        ) : (
          <div className="flex h-full items-center justify-center text-ink-300">…</div>
        )}
      </div>
      <p className="text-center text-2xl font-bold tracking-[0.3em] text-deep-800">{code}</p>
      <p className="text-center text-xs text-ink-500">
        Scan with any phone camera, or type the code in Connect
      </p>
    </div>
  );
}
