// Lightweight browser-safe hashing (NOT cryptographic)
export function createHash(input: string){
  let h = 0; for(let i=0;i<input.length;i++){ h = Math.imul(31,h) + input.charCodeAt(i) | 0; }
  return (h>>>0).toString(16).padStart(8,'0').repeat(4);
}
