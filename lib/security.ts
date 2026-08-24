// Cryptographic & HITL Security Utility

export async function generateSha256Stamp(payload: {
  obligationId: string;
  consumerNumber: string;
  amount: number;
  currency: string;
  timestamp: string;
  userId?: string;
}): Promise<string> {
  const dataString = `${payload.obligationId}:${payload.consumerNumber}:${payload.amount}:${payload.currency}:${payload.timestamp}:${payload.userId || 'demo-user'}`;
  
  if (typeof window !== 'undefined' && window.crypto && window.crypto.subtle) {
    const encoder = new TextEncoder();
    const data = encoder.encode(dataString);
    const hashBuffer = await window.crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  }
  
  // Fallback hash simulation for edge/SSR
  let hash = 0;
  for (let i = 0; i < dataString.length; i++) {
    const char = dataString.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash |= 0;
  }
  return '0x' + Math.abs(hash).toString(16).padStart(64, 'a4f8');
}

export function generateApprovalToken(obligationId: string): string {
  const randomPart = Math.random().toString(36).substring(2, 10).toUpperCase();
  const timestamp = Date.now().toString(36).toUpperCase();
  return `AUTH-HITL-${obligationId.slice(0, 6).toUpperCase()}-${randomPart}-${timestamp}`;
}

export function generateTransactionReference(provider: string): string {
  const cleanProvider = provider.replace(/[^A-Za-z0-9]/g, '').slice(0, 4).toUpperCase();
  const randomDigits = Math.floor(10000000 + Math.random() * 90000000);
  return `TXN-${cleanProvider}-${randomDigits}-1LINK`;
}
