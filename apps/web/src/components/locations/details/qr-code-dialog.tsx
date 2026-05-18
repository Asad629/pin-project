"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Check, Copy, Download } from "lucide-react";
import QRCode from "qrcode";
import { useEffect, useState } from "react";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "";

function getSiteUrl() {
  return (
    SITE_URL ||
    (typeof window !== "undefined"
      ? window.location.origin
      : "https://pin.works")
  );
}

interface QrCodeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  locationId: string;
  locationName: string;
  publicSubmissionId: string;
  tenantName: string;
}

export function QrCodeDialog({
  open,
  onOpenChange,
  locationId,
  locationName,
  publicSubmissionId,
  tenantName,
}: QrCodeDialogProps) {
  const [copied, setCopied] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);

  const requestUrl = `${getSiteUrl()}/request/${publicSubmissionId}?loc=${locationId}`;

  useEffect(() => {
    if (!open) return;

    QRCode.toDataURL(requestUrl, {
      width: 220,
      margin: 2,
      color: { dark: "#000000", light: "#ffffff" },
    }).then(setQrDataUrl);

    return () => setQrDataUrl(null);
  }, [open, requestUrl]);

  function handleCopyLink() {
    navigator.clipboard.writeText(requestUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function handleDownload() {
    const qrDataUrlLarge = await QRCode.toDataURL(requestUrl, {
      width: 360,
      margin: 2,
      color: { dark: "#000000", light: "#ffffff" },
    });

    const qrImg = new Image();
    qrImg.src = qrDataUrlLarge;
    await new Promise((r) => {
      qrImg.onload = r;
    });

    const canvas = document.createElement("canvas");
    canvas.width = 600;
    canvas.height = 800;
    const ctx = canvas.getContext("2d")!;

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, 600, 800);

    ctx.drawImage(qrImg, 120, 80, 360, 360);

    ctx.textAlign = "center";
    ctx.fillStyle = "#6b7280";
    ctx.font = "500 22px system-ui, -apple-system, sans-serif";
    ctx.fillText("Scan here to report an issue at", 300, 500);

    ctx.fillStyle = "#111827";
    ctx.font = "bold 28px system-ui, -apple-system, sans-serif";
    ctx.fillText(locationName, 300, 540);

    ctx.fillStyle = "#9ca3af";
    ctx.font = "400 20px system-ui, -apple-system, sans-serif";
    ctx.fillText(tenantName, 300, 575);

    const link = document.createElement("a");
    link.download = `qr-${locationName.toLowerCase().replace(/\s+/g, "-")}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>QR Code</DialogTitle>
        </DialogHeader>

        <div className="flex flex-col items-center py-4">
          <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
            {qrDataUrl ? (
              <img // eslint-disable-line @next/next/no-img-element
                src={qrDataUrl}
                alt="QR Code"
                width={220}
                height={220}
              />
            ) : (
              <div className="flex h-55 w-55 items-center justify-center">
                <div className="h-6 w-6 animate-spin rounded-full border-2 border-gray-300 border-t-gray-600" />
              </div>
            )}

            <div className="mt-4 text-center">
              <p className="text-sm text-muted-foreground">
                Scan here to report an issue at
              </p>
              <p className="mt-0.5 text-base font-semibold text-foreground">
                {locationName}
              </p>
              <p className="text-sm text-muted-foreground">{tenantName}</p>
            </div>
          </div>
        </div>

        <div className="flex gap-2">
          <Button variant="outline" className="flex-1" onClick={handleCopyLink}>
            {copied ? (
              <Check className="mr-2 h-4 w-4" />
            ) : (
              <Copy className="mr-2 h-4 w-4" />
            )}
            {copied ? "Copied" : "Copy Link"}
          </Button>
          <Button className="flex-1" onClick={handleDownload}>
            <Download className="mr-2 h-4 w-4" />
            Download PNG
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
