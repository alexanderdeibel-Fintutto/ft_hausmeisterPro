import React, { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Camera, X, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';

export default function InventoryScanner({ open, onClose, onAssetScanned, allAssets }) {
    const [isScanning, setIsScanning] = useState(false);
    const [error, setError] = useState(null);
    const [lastScanned, setLastScanned] = useState(null);
    const html5QrCodeRef = useRef(null);

    useEffect(() => {
        if (open && !html5QrCodeRef.current) {
            startScanner();
        }

        return () => {
            stopScanner();
        };
    }, [open]);

    const startScanner = async () => {
        try {
            setError(null);
            setIsScanning(true);

            const html5QrCode = new Html5Qrcode("inventory-qr-reader");
            html5QrCodeRef.current = html5QrCode;

            await html5QrCode.start(
                { facingMode: "environment" },
                {
                    fps: 10,
                    qrbox: { width: 250, height: 250 }
                },
                onScanSuccess,
                onScanError
            );
        } catch (err) {
            console.error('Scanner-Fehler:', err);
            setError('Kamera konnte nicht gestartet werden. Bitte Berechtigungen prüfen.');
            setIsScanning(false);
        }
    };

    const stopScanner = async () => {
        if (html5QrCodeRef.current) {
            try {
                await html5QrCodeRef.current.stop();
                html5QrCodeRef.current.clear();
                html5QrCodeRef.current = null;
            } catch (err) {
                console.error('Fehler beim Stoppen:', err);
            }
        }
    };

    const onScanSuccess = async (decodedText) => {
        try {
            // Extract asset ID from QR code
            const assetId = decodedText.includes('asset-') 
                ? decodedText.split('asset-')[1] 
                : decodedText;

            // Find asset in all assets
            const asset = allAssets.find(a => a.id === assetId);

            if (asset) {
                setLastScanned(asset);
                onAssetScanned(asset);
                
                // Brief pause before allowing next scan
                setTimeout(() => {
                    setLastScanned(null);
                }, 2000);
            } else {
                toast.error('Asset nicht gefunden');
                setError('Asset nicht in der Datenbank');
                setTimeout(() => setError(null), 2000);
            }
        } catch (err) {
            console.error('Scan-Fehler:', err);
            toast.error('Fehler beim Verarbeiten des QR-Codes');
        }
    };

    const onScanError = (error) => {
        // Ignore scanning errors (happen constantly during scanning)
    };

    const handleClose = async () => {
        await stopScanner();
        onClose();
    };

    return (
        <Dialog open={open} onOpenChange={handleClose}>
            <DialogContent className="max-w-md">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <Camera className="w-5 h-5" />
                        Inventur-Scanner
                    </DialogTitle>
                </DialogHeader>

                <div className="space-y-4">
                    <div 
                        id="inventory-qr-reader"
                        className="w-full rounded-lg overflow-hidden bg-black"
                        style={{ minHeight: '300px' }}
                    />

                    {lastScanned && (
                        <div className="p-4 bg-green-50 border-2 border-green-300 rounded-lg">
                            <div className="flex items-center gap-2 text-green-800 mb-2">
                                <CheckCircle className="w-5 h-5" />
                                <span className="font-semibold">Asset gescannt!</span>
                            </div>
                            <div className="text-sm text-green-700">
                                <div className="font-medium">{lastScanned.name}</div>
                                <div>Typ: {lastScanned.asset_type}</div>
                            </div>
                        </div>
                    )}

                    {error && (
                        <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-800">
                            {error}
                        </div>
                    )}

                    <div className="text-center text-sm text-gray-600">
                        Scannen Sie fortlaufend die QR-Codes Ihrer Assets
                    </div>

                    <div className="flex gap-2">
                        <Button 
                            variant="outline" 
                            onClick={handleClose}
                            className="flex-1"
                        >
                            <X className="w-4 h-4 mr-2" />
                            Schließen
                        </Button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}