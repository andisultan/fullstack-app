import bcrypt from "bcrypt";

const SALT_ROUNDS = 12;
const MAX_PASSWORD_BYTES = 72;

function validatePassword(password: string): void {
  if (typeof password !== "string" || password.length === 0) {
    throw new Error("Password is required");
  }

  if (Buffer.byteLength(password, "utf8") > MAX_PASSWORD_BYTES) {
    throw new Error("Password exceeds maximum supported length");
  }
}

export async function hashPassword(password: string): Promise<string> {
  validatePassword(password);

  return bcrypt.hash(password, SALT_ROUNDS);
}

export async function comparePassword(password: string, hashedPassword: string): Promise<boolean> {
  validatePassword(password);

  if (typeof hashedPassword !== "string" || !hashedPassword) {
    return false;
  }

  return bcrypt.compare(password, hashedPassword);
}
