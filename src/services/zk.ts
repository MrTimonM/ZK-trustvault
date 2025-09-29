// Browser-friendly mock ZK proof generation.
// Uses Web Crypto if available, else a simple hash fallback.
function toHex(buf: ArrayBuffer){
  return Array.from(new Uint8Array(buf)).map(b=>b.toString(16).padStart(2,'0')).join('');
}

export async function generateMockProofAsync(seed: string): Promise<string> {
  if (globalThis.crypto?.subtle){
    const data = new TextEncoder().encode(seed + Date.now().toString());
    const digest = await crypto.subtle.digest('SHA-256', data);
    return 'zkp_' + toHex(digest).slice(0,32);
  } else {
    // Fallback non-cryptographic hash (demo only)
    let h = 0; const str = seed + Date.now().toString();
    for(let i=0;i<str.length;i++){ h = Math.imul(31,h) + str.charCodeAt(i) | 0; }
    return 'zkp_' + (h>>>0).toString(16).padStart(8,'0').repeat(4).slice(0,32);
  }
}

// Synchronous wrapper (will block until promise resolved - for demo simplicity use top level await pattern in callers if needed)
export function generateMockProof(seed: string): string {
  // Not truly sync, but we degrade to naive hash to keep existing calls simple.
  let h = 0; const str = seed + Date.now().toString();
  for(let i=0;i<str.length;i++){ h = Math.imul(31,h) + str.charCodeAt(i) | 0; }
  return 'zkp_' + (h>>>0).toString(16).padStart(8,'0').repeat(4).slice(0,32);
}

export function verifyMockProof(proof: string): boolean {
  return proof.startsWith('zkp_') && proof.length === 36; // simple heuristic
}
