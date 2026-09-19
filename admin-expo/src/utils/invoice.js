import { Platform } from 'react-native';
import { fdatetime } from './format';

export const getStatusText = (status) => {
  const statusMap = { pending: 'En Attente', processing: 'En Traitement', delivered: 'Livrée', cancelled: 'Annulée', shipped: 'Expédiée' };
  return statusMap[status] || status;
};

const paymentText = (m) => (m === 'cash' ? 'Espèces' : m === 'card' ? 'Carte' : m === 'bank_transfer' ? 'Virement' : 'Paiement');

// Même facture HTML que l'Admin web. Web : nouvelle fenêtre imprimable (« Enregistrer en PDF »). Mobile : boîte d'impression native (expo-print).
export const buildInvoiceHtml = (order) => {
  const products = Array.isArray(order.products) ? order.products : [];
  const rows = products
    .map(
      (p) => `
      <tr>
        <td>${p.name || 'Produit sans nom'}</td>
        <td style="text-align:center">${p.quantity || 1}</td>
        <td style="text-align:right">${(p.price || 0).toFixed(2)} DT</td>
        <td style="text-align:right">${((p.price || 0) * (p.quantity || 1)).toFixed(2)} DT</td>
      </tr>
    `
    )
    .join('');

  return `
      <!DOCTYPE html>
      <html lang="fr">
      <head>
        <meta charset="UTF-8" />
        <title>Facture ${order.orderNumber}</title>
        <style>
          body { font-family: Arial, sans-serif; color: #111; padding: 40px; max-width: 800px; margin: 0 auto; }
          h1 { color: #4f46e5; margin-bottom: 0; }
          .subtitle { color: #666; margin-top: 4px; }
          .grid { display: flex; justify-content: space-between; margin: 32px 0; }
          .grid div { max-width: 45%; }
          h3 { margin-bottom: 4px; }
          table { width: 100%; border-collapse: collapse; margin-top: 24px; }
          th, td { padding: 10px; border-bottom: 1px solid #ddd; }
          th { text-align: left; background: #f3f4f6; }
          .totals { margin-top: 24px; text-align: right; }
          .totals p { margin: 4px 0; }
          .total-final { font-size: 1.3em; font-weight: bold; color: #4f46e5; }
          @media print { button { display: none; } }
        </style>
      </head>
      <body>
        <h1>SportZone</h1>
        <p class="subtitle">Facture — Commande ${order.orderNumber}</p>

        <div class="grid">
          <div>
            <h3>Facturé à</h3>
            <p>${order.customer}<br/>
            ${order.email}<br/>
            ${order.phone}<br/>
            ${order.address}${order.city ? `, ${order.city}` : ''}${order.postalCode ? ` ${order.postalCode}` : ''}<br/>
            ${order.country || ''}</p>
          </div>
          <div>
            <h3>Détails</h3>
            <p>Date : ${fdatetime(order.createdAt)}<br/>
            Statut : ${getStatusText(order.status)}<br/>
            Paiement : ${paymentText(order.paymentMethod)}<br/>
            ID commande : ${order.id}</p>
          </div>
        </div>

        <table>
          <thead>
            <tr><th>Produit</th><th style="text-align:center">Qté</th><th style="text-align:right">Prix unitaire</th><th style="text-align:right">Sous-total</th></tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>

        <div class="totals">
          ${order.subtotal > 0 ? `<p>Sous-total : ${order.subtotal.toFixed(2)} DT</p>` : ''}
          ${order.tax > 0 ? `<p>Taxe : ${order.tax.toFixed(2)} DT</p>` : ''}
          ${order.shipping > 0 ? `<p>Livraison : ${order.shipping.toFixed(2)} DT</p>` : ''}
          <p class="total-final">Total : ${order.total.toFixed(2)} DT</p>
        </div>

        ${Platform.OS === 'web' ? `<button onclick="window.print()" style="margin-top:32px;padding:10px 20px;background:#4f46e5;color:#fff;border:none;border-radius:8px;cursor:pointer;">Imprimer / Enregistrer en PDF</button>` : ''}
      </body>
      </html>
    `;
};

// Retourne false si l'ouverture a échoué (pop-up bloquée sur le web).
export const openInvoice = async (order) => {
  const html = buildInvoiceHtml(order);
  if (Platform.OS === 'web') {
    const win = window.open('', '_blank');
    if (!win) return false;
    win.document.write(html);
    win.document.close();
    return true;
  }
  const Print = await import('expo-print');
  await Print.printAsync({ html });
  return true;
};
