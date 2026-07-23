import { randomBytes, randomUUID } from "crypto";

/** Unambiguous alphabet: no 0/O, 1/I/L */
const CODE_ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";

export function newId(): string {
  return randomUUID();
}

export function newFounderCode(isTaken: (code: string) => boolean): string {
  for (let attempt = 0; attempt < 50; attempt++) {
    const bytes = randomBytes(5);
    let code = "";
    for (let i = 0; i < 5; i++) {
      code += CODE_ALPHABET[bytes[i] % CODE_ALPHABET.length];
    }
    if (!isTaken(code)) return code;
  }
  throw new Error("Could not generate a unique founder code");
}
