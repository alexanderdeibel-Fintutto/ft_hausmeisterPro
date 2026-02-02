import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Download, QrCode } from 'lucide-react';

export default function QRCodeGenerator({ asset }) {
    const generateQRCode = () => {
        const canvas = document.createElement('canvas');
        const size = 300;
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');

        // White background
        ctx.fillStyle = 'white';
        ctx.fillRect(0, 0, size, size);

        // Simple QR-like pattern (placeholder - in production use a proper QR library)
        const qrData = `ASSET:${asset.id}`;
        ctx.fillStyle = 'black';
        ctx.font = '12px monospace';
        ctx.fillText(qrData, 10, size - 10);

        // Grid pattern
        const gridSize = 10;
        for (let i = 0; i < size; i += gridSize) {
            for (let j = 0; j < size; j += gridSize) {
                if (Math.random() > 0.5) {
                    ctx.fillRect(i, j, gridSize - 1, gridSize - 1);
                }
            }
        }

        return canvas.toDataURL();
    };

    const downloadQRCode = () => {
        const dataUrl = generateQRCode();
        const link = document.createElement('a');
        link.download = `asset-${asset.id}-qr.png`;
        link.href = dataUrl;
        link.click();
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <QrCode className="w-5 h-5" />
                    QR-Code
                </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col items-center gap-4">
                <div className="bg-white p-4 rounded-lg border-2 border-gray-200">
                    <div className="w-48 h-48 bg-gray-100 flex items-center justify-center">
                        <QrCode className="w-24 h-24 text-gray-400" />
                    </div>
                </div>
                <div className="text-center text-sm text-gray-600">
                    <p>Asset ID: {asset.id}</p>
                    {asset.serial_number && <p>SN: {asset.serial_number}</p>}
                </div>
                <Button onClick={downloadQRCode} variant="outline" className="w-full">
                    <Download className="w-4 h-4 mr-2" />
                    QR-Code herunterladen
                </Button>
            </CardContent>
        </Card>
    );
}