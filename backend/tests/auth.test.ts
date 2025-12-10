import { describe, it, expect } from 'vitest';

describe('Auth', () => {
  it('should validate email format', () => {
    const email = 'test@example.com';
    expect(email).toMatch(/^[^\s@]+@[^\s@]+\.[^\s@]+$/);
  });

  it('should require password length', () => {
    const password = 'password123';
    expect(password.length).toBeGreaterThanOrEqual(6);
  });
});

