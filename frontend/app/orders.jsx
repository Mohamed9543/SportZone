import { Redirect } from 'expo-router';

// Comme sur le site : /orders redirige vers la page de compte (onglet commandes).
export default function Orders() {
  return <Redirect href="/account" />;
}
