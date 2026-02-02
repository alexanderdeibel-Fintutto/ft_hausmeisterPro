import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { document_id, data, isEncrypt = true } = body;

    if (!document_id || !data) {
      return Response.json({ error: 'Missing required fields: document_id, data' }, { status: 400 });
    }

    const encoder = new TextEncoder();
    const decoder = new TextDecoder();

    if (isEncrypt) {
      // Encrypt data
      const key = await crypto.subtle.generateKey(
        { name: 'AES-GCM', length: 256 },
        true,
        ['encrypt', 'decrypt']
      );

      const iv = crypto.getRandomValues(new Uint8Array(12));
      const encrypted = await crypto.subtle.encrypt(
        { name: 'AES-GCM', iv },
        key,
        encoder.encode(JSON.stringify(data))
      );

      const exportedKey = await crypto.subtle.exportKey('raw', key);

      return Response.json({
        success: true,
        encrypted: true,
        data: btoa(String.fromCharCode(...new Uint8Array(encrypted))),
        iv: btoa(String.fromCharCode(...iv)),
        key: btoa(String.fromCharCode(...new Uint8Array(exportedKey)))
      });
    } else {
      // Decrypt data
      const { encryptedData, iv, key } = data;

      const cryptoKey = await crypto.subtle.importKey(
        'raw',
        Uint8Array.from(atob(key), c => c.charCodeAt(0)),
        { name: 'AES-GCM' },
        true,
        ['decrypt']
      );

      const decrypted = await crypto.subtle.decrypt(
        { name: 'AES-GCM', iv: Uint8Array.from(atob(iv), c => c.charCodeAt(0)) },
        cryptoKey,
        Uint8Array.from(atob(encryptedData), c => c.charCodeAt(0))
      );

      return Response.json({
        success: true,
        encrypted: false,
        data: JSON.parse(decoder.decode(decrypted))
      });
    }
  } catch (error) {
    console.error('Encryption error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});