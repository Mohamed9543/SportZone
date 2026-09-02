import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { ShopProvider, useShop } from '../context/ShopContext';

const wrapper = ({ children }) => <ShopProvider>{children}</ShopProvider>;

const product = (overrides = {}) => ({
  id: 'prod_1',
  name: 'Ballon Football',
  price: 50,
  image: 'https://example.com/img.jpg',
  category: 'Football',
  brand: 'SportZone',
  ...overrides,
});

describe('ShopContext — panier', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  it('ajoute un nouvel article au panier', () => {
    const { result } = renderHook(() => useShop(), { wrapper });

    act(() => result.current.addToCart(product(), 2));

    expect(result.current.cart).toHaveLength(1);
    expect(result.current.cart[0].quantity).toBe(2);
    expect(result.current.cartCount).toBe(2);
    expect(result.current.cartTotal).toBe(100);
  });

  it('fusionne les quantités pour un même article (même taille/couleur)', () => {
    const { result } = renderHook(() => useShop(), { wrapper });

    act(() => result.current.addToCart(product(), 1));
    act(() => result.current.addToCart(product(), 3));

    expect(result.current.cart).toHaveLength(1);
    expect(result.current.cart[0].quantity).toBe(4);
  });

  it('garde deux lignes distinctes pour un même produit avec des tailles différentes', () => {
    const { result } = renderHook(() => useShop(), { wrapper });

    act(() => result.current.addToCart(product({ size: 'M' }), 1));
    act(() => result.current.addToCart(product({ size: 'L' }), 1));

    expect(result.current.cart).toHaveLength(2);
    expect(result.current.cartCount).toBe(2);
  });

  it('supprime un article par sa clé', () => {
    const { result } = renderHook(() => useShop(), { wrapper });
    act(() => result.current.addToCart(product(), 1));
    const key = result.current.cartKeyOf(result.current.cart[0]);

    act(() => result.current.removeFromCart(key));

    expect(result.current.cart).toHaveLength(0);
  });

  it('met à jour la quantité d\'un article', () => {
    const { result } = renderHook(() => useShop(), { wrapper });
    act(() => result.current.addToCart(product(), 1));
    const key = result.current.cartKeyOf(result.current.cart[0]);

    act(() => result.current.updateQuantity(key, 5));

    expect(result.current.cart[0].quantity).toBe(5);
    expect(result.current.cartTotal).toBe(250);
  });

  it('supprime l\'article si la quantité tombe à 0 ou moins', () => {
    const { result } = renderHook(() => useShop(), { wrapper });
    act(() => result.current.addToCart(product(), 1));
    const key = result.current.cartKeyOf(result.current.cart[0]);

    act(() => result.current.updateQuantity(key, 0));

    expect(result.current.cart).toHaveLength(0);
  });

  it('vide complètement le panier', () => {
    const { result } = renderHook(() => useShop(), { wrapper });
    act(() => result.current.addToCart(product(), 2));

    act(() => result.current.clearCart());

    expect(result.current.cart).toHaveLength(0);
    expect(result.current.cartTotal).toBe(0);
    // Note : un effet persiste `cart` à chaque changement, donc la clé localStorage
    // reste présente mais avec un tableau vide plutôt que d'être supprimée.
    expect(JSON.parse(localStorage.getItem('sportzone_cart') || '[]')).toEqual([]);
  });

  it('déplace un article vers "enregistré pour plus tard" puis le remet au panier', () => {
    const { result } = renderHook(() => useShop(), { wrapper });
    act(() => result.current.addToCart(product(), 2));
    const key = result.current.cartKeyOf(result.current.cart[0]);

    act(() => result.current.saveForLater(key));
    expect(result.current.cart).toHaveLength(0);
    expect(result.current.savedForLater).toHaveLength(1);

    act(() => result.current.moveToCart(key));
    expect(result.current.cart).toHaveLength(1);
    expect(result.current.cart[0].quantity).toBe(2);
    expect(result.current.savedForLater).toHaveLength(0);
  });
});

describe('ShopContext — authentification', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  it('stocke exactement le token fourni, sans jamais le remplacer par une valeur inventée', () => {
    const { result } = renderHook(() => useShop(), { wrapper });
    const realToken = 'eyJhbGciOiJIUzI1NiJ9.real-jwt-token';

    act(() => result.current.login({ email: 'test@example.com', firstName: 'Test' }, realToken, true));

    expect(localStorage.getItem('sportzone_token')).toBe(realToken);
    expect(result.current.user.email).toBe('test@example.com');
  });

  it('stocke en sessionStorage quand rememberMe est false', () => {
    const { result } = renderHook(() => useShop(), { wrapper });

    act(() => result.current.login({ email: 'test@example.com' }, 'tok', false));

    expect(sessionStorage.getItem('sportzone_token')).toBe('tok');
    expect(localStorage.getItem('sportzone_token')).toBeNull();
  });

  it('logout efface toutes les traces de session (localStorage et sessionStorage)', () => {
    const { result } = renderHook(() => useShop(), { wrapper });
    act(() => result.current.login({ email: 'test@example.com' }, 'tok', true));

    act(() => result.current.logout());

    expect(result.current.user).toBeNull();
    expect(localStorage.getItem('sportzone_token')).toBeNull();
    expect(localStorage.getItem('sportzone_user')).toBeNull();
  });

  it('se déconnecte automatiquement sur un événement auth:logout (401 depuis l\'API)', () => {
    const { result } = renderHook(() => useShop(), { wrapper });
    act(() => result.current.login({ email: 'test@example.com' }, 'tok', true));
    expect(result.current.user).not.toBeNull();

    act(() => window.dispatchEvent(new CustomEvent('auth:logout')));

    expect(result.current.user).toBeNull();
  });
});
