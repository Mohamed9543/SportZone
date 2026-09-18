import { describe, it, expect } from 'vitest';
import { resolveImageUrl, API_BASE_URL } from '../services/api';

describe('resolveImageUrl', () => {
  it('préfixe une URL relative avec l\'origine du backend', () => {
    expect(resolveImageUrl('/uploads/product-123.jpg')).toBe(`${API_BASE_URL}/uploads/product-123.jpg`);
  });

  it('laisse une URL absolue inchangée (ex: image externe Unsplash)', () => {
    const absolute = 'https://images.unsplash.com/photo-123?w=800';
    expect(resolveImageUrl(absolute)).toBe(absolute);
  });

  it('retourne une chaîne vide pour une entrée vide ou absente', () => {
    expect(resolveImageUrl('')).toBe('');
    expect(resolveImageUrl(undefined)).toBe('');
    expect(resolveImageUrl(null)).toBe('');
  });
});
