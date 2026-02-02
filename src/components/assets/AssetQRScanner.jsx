import React, { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Camera, X, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '../../utils';
import { base44 } from '@/api/base44Client';
import { useOrg } from '../contexts/OrgContext';
import { toast } from 'sonner';

export default function AssetQRScanner({ open, onClose }) {
    const { selectedOrgId } = useOrg();
    const navigate = useNavigate();
    const [isScanning, setIsScanning] = useState(false);
    const [error, setError] = useState(null);
    const scannerRef = useRef(null);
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

            const html5QrCode = new Html5Qrcode("qr-reader");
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
            // Stop scanner immediately
            await stopScanner();

            // Extract asset ID from QR code
            const assetId = decodedText.includes('asset-') 
                ? decodedText.split('asset-')[1] 
                : decodedText;

            // Verify asset exists and belongs to this org
            const asset = await base44.entities.Asset.filter({
                id: assetId,
                org_id: selectedOrgId
            });

            if (asset && asset.length > 0) {
                toast.success(`Asset gefunden: ${asset[0].name}`);
                onClose();
                navigate(createPageUrl(`AssetDetail?id=${assetId}`));
            } else {
                toast.error('Asset nicht gefunden oder keine Berechtigung');
                setError('Asset nicht gefunden');
                // Restart scanner
                setTimeout(() => startScanner(), 2000);
            }
        } catch (err) {
            console.error('Scan-Fehler:', err);
            toast.error('Fehler beim Verarbeiten des QR-Codes');
            setError('Fehler beim Verarbeiten');
            setTimeout(() => startScanner(), 2000);
        }
    };

    const onScanError = (error) => {
        // Ignore scanning errors (happen constantly during scanning)
        // console.warn('Scan error:', error);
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
                        QR-Code scannen
                    </DialogTitle>
                </DialogHeader>

                <div className="space-y-4">
                    <div 
                        id="qr-reader" 
                        ref={scannerRef}
                        className="w-full rounded-lg overflow-hidden bg-black"
                        style={{ minHeight: '300px' }}
                    />

                    {error && (
                        <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-800">
                            {error}
                        </div>
                    )}

                    <div className="text-center text-sm text-gray-600">
                        Richten Sie die Kamera auf den QR-Code des Assets
                    </div>

                    <Button 
                        variant="outline" 
                        onClick={handleClose}
                        className="w-full"
                    >
                        <X className="w-4 h-4 mr-2" />
                        Abbrechen
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}