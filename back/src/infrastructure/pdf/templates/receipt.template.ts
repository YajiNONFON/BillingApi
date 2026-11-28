// src/infrastructure/pdf/templates/receipt.template.ts

import { ReceiptResponse } from "../../../modules/billing/receipts/receipt.types";

export function receiptTemplate(receipt: ReceiptResponse): string {
  return `
    <!DOCTYPE html>
    <html lang="fr">
    <head>
      <meta charset="UTF-8" />
      <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Plus Jakarta Sans', sans-serif; font-size: 13px; color: #1a1a2e; background: #fff; }

        .page { max-width: 800px; margin: auto; background: #fff; }

        /* ── HEADER ── */
        .rp-head {
          display: flex; justify-content: space-between; align-items: flex-start;
          padding: 32px 40px 16px;
          border-bottom: 3px solid #2ecc71;
        }
        .rp-head-left {}
        .rp-head-title {
          font-size: 42px; font-weight: 800; color: #2ecc71; letter-spacing: 1px; line-height: 1;
        }
        .rp-badge {
          display: inline-flex; align-items: center; gap: 5px;
          background: #f0fdf4; border: 1.5px solid #2ecc71;
          border-radius: 6px; padding: 4px 10px; margin-top: 10px;
        }
        .rp-badge-dot { width: 6px; height: 6px; background: #2ecc71; border-radius: 50%; flex-shrink: 0; }
        .rp-badge-txt { font-size: 10px; font-weight: 700; letter-spacing: 2px; color: #16a34a; text-transform: uppercase; }

        .rp-logo-box {
          width: 80px; height: 80px; border-radius: 50%;
          background: #f59e0b;
          display: flex; align-items: center; justify-content: center;
          font-size: 12px; font-weight: 800; color: #fff;
          text-align: center; line-height: 1.2; flex-shrink: 0; overflow: hidden;
        }
        .rp-logo-box img { width: 100%; height: 100%; object-fit: contain; }

        /* ── PROVIDER INFO ── */
        .rp-provider {
          padding: 20px 40px 16px;
          border-bottom: 1px solid #e2e8f0;
        }
        .rp-provider-name { font-size: 15px; font-weight: 700; color: #0f172a; margin-bottom: 4px; }
        .rp-provider-detail { font-size: 12px; color: #64748b; line-height: 1.8; }

        /* ── META + CLIENT ── */
        .rp-meta-client {
          display: grid; grid-template-columns: 1fr 1fr;
          padding: 20px 40px; gap: 24px;
          border-bottom: 1px solid #e2e8f0;
        }
        .rp-meta-box {
          background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px;
          padding: 14px 16px;
        }
        .rp-meta-row { display: flex; justify-content: space-between; font-size: 11.5px; padding: 4px 0; border-bottom: 1px solid #f1f5f9; }
        .rp-meta-row:last-child { border-bottom: none; }
        .rp-meta-lbl { color: #64748b; }
        .rp-meta-val { font-weight: 600; color: #0f172a; }

        .rp-client-box { padding: 4px 0; }
        .rp-client-title { font-size: 13px; font-weight: 700; color: #0f172a; margin-bottom: 8px; }
        .rp-client-name { font-size: 14px; font-weight: 700; color: #0f172a; }
        .rp-client-detail { font-size: 11.5px; color: #64748b; line-height: 1.8; margin-top: 4px; font-style: italic; }

        /* ── TABLE ── */
        .rp-section-lbl { font-size: 13px; font-weight: 700; color: #0f172a; padding: 16px 40px 8px; }
        .rp-table-wrap { padding: 0 40px; margin-bottom: 16px; }
        .rp-table { width: 100%; border-collapse: collapse; }
        .rp-table thead tr { border-bottom: 2px solid #2ecc71; }
        .rp-table thead th { padding: 10px 12px; font-size: 11px; font-weight: 700; color: #374151; text-align: left; }
        .rp-table thead th:last-child { text-align: right; }
        .rp-table tbody tr { border-bottom: 1px solid #f1f5f9; }
        .rp-table tbody tr:last-child { border-bottom: none; }
        .rp-table tbody td { padding: 10px 12px; font-size: 12.5px; color: #374151; }
        .rp-table tbody td:first-child { color: #94a3b8; width: 28px; }
        .rp-table tbody td:last-child { text-align: right; font-weight: 500; }

        /* ── TOTALS ── */
        .rp-totals-wrap { padding: 0 40px 20px; }
        .rp-totals { margin-left: auto; width: 280px; }
        .rp-tot-row { display: flex; justify-content: space-between; font-size: 12.5px; padding: 6px 0; border-bottom: 1px solid #f1f5f9; }
        .rp-tot-row:last-of-type { border-bottom: none; }
        .rp-tot-lbl { color: #64748b; }
        .rp-tot-val { font-weight: 600; color: #0f172a; }
        .rp-tot-final-row {
          display: flex; justify-content: space-between; align-items: center;
          background: #f0fdf4; border: 1.5px solid #2ecc71; border-radius: 8px;
          padding: 10px 14px; margin-top: 8px;
        }
        .rp-tot-final-lbl { font-size: 11px; font-weight: 700; color: #16a34a; text-transform: uppercase; letter-spacing: 1px; }
        .rp-tot-final-val { font-size: 16px; font-weight: 800; color: #16a34a; }

        /* ── SIGNATURE ── */
        .rp-sign-section { margin: 0 40px 24px; border: 1px solid #e2e8f0; border-radius: 10px; padding: 18px; }
        .rp-sign-lbl { font-size: 9px; font-weight: 700; color: #64748b; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 14px; }
        .rp-sign-inner { display: flex; gap: 20px; align-items: flex-end; }
        .rp-sign-info { font-size: 11.5px; color: #64748b; line-height: 1.9; }
        .rp-sign-info strong { color: #1a1a2e; font-weight: 600; display: block; }
        .rp-sign-box {
          flex: 1; border: 1px dashed #d1d5db; border-radius: 8px;
          min-height: 64px; display: flex; align-items: center; justify-content: center;
        }
        .rp-sign-name-fallback { font-size: 14px; color: #94a3b8; font-weight: 700; }

        /* ── FOOTER ── */
        .rp-footer {
          border-top: 2px solid #2ecc71;
          display: grid; grid-template-columns: 1fr 1fr 1fr;
          padding: 16px 40px; gap: 24px;
        }
        .rp-footer-col-title { font-size: 11px; font-weight: 700; color: #0f172a; margin-bottom: 6px; }
        .rp-footer-col-val { font-size: 10.5px; color: #64748b; line-height: 1.9; }
      </style>
    </head>
    <body>
      <div class="page">

        <!-- ── HEADER ── -->
        <div class="rp-head">
          <div class="rp-head-left">
            <div class="rp-head-title">Reçu</div>
            <div class="rp-badge">
              <span class="rp-badge-dot"></span>
              <span class="rp-badge-txt">Payé</span>
            </div>
          </div>
          <div class="rp-logo-box">
            ${
              receipt.user?.logoUrl
                ? `<img src="${receipt.user.logoUrl}" alt="logo" />`
                : `<span>Logo</span>`
            }
          </div>
        </div>

        <!-- ── PROVIDER ── -->
        <div class="rp-provider">
          <div class="rp-provider-name">${receipt.user?.companyName ?? "—"}</div>
          <div class="rp-provider-detail">
            ${receipt.user?.address ? `${receipt.user.address}<br/>` : ""}
            ${receipt.user?.city ? `${receipt.user.city}<br/>` : ""}
            ${receipt.user?.phone ? `Téléphone : ${receipt.user.phone}` : ""}
          </div>
        </div>

        <!-- ── META + CLIENT ── -->
        <div class="rp-meta-client">
          <div class="rp-meta-box">
            <div class="rp-meta-row">
              <span class="rp-meta-lbl">Date d'émission :</span>
              <span class="rp-meta-val">${formatDate(receipt.issuedAt)}</span>
            </div>
            <div class="rp-meta-row">
              <span class="rp-meta-lbl">N° de reçu :</span>
              <span class="rp-meta-val">${receipt.receiptNumber}</span>
            </div>
            <div class="rp-meta-row">
              <span class="rp-meta-lbl">Pour facture n° :</span>
              <span class="rp-meta-val">${receipt.invoice.invoiceNumber}</span>
            </div>
            <div class="rp-meta-row">
              <span class="rp-meta-lbl">Émis par :</span>
              <span class="rp-meta-val">${receipt.user?.companyName ?? "—"}</span>
            </div>
            <div class="rp-meta-row">
              <span class="rp-meta-lbl">Contact client :</span>
              <span class="rp-meta-val">${receipt.client.name}</span>
            </div>
          </div>

          <div class="rp-client-box">
            <div class="rp-client-title">Destinataire</div>
            <div class="rp-client-name">${receipt.client.name}</div>
            <div class="rp-client-detail">
              ${receipt.client.email}
            </div>
          </div>
        </div>

        <!-- ── TABLE ── -->
        <div class="rp-section-lbl">Prestations réglées</div>
        <div class="rp-table-wrap">
          <table class="rp-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Description</th>
                <th>Montant TTC</th>
              </tr>
            </thead>
            <tbody>
              ${receipt.invoice.lineItems
                .map(
                  (item, i) => `
              <tr>
                <td>${i + 1}</td>
                <td>${item.description}</td>
                <td>${formatAmount(item.total)} ${receipt.currency}</td>
              </tr>`,
                )
                .join("")}
            </tbody>
          </table>
        </div>

        <!-- ── TOTALS ── -->
        <div class="rp-totals-wrap">
          <div class="rp-totals">
            <div class="rp-tot-row">
              <span class="rp-tot-lbl">Sous-total HT</span>
              <span class="rp-tot-val">${formatAmount(receipt.total)} ${receipt.currency}</span>
            </div>
            <div class="rp-tot-row">
              <span class="rp-tot-lbl">Taxes</span>
              <span class="rp-tot-val">0,00 ${receipt.currency}</span>
            </div>
            <div class="rp-tot-row">
              <span class="rp-tot-lbl">Retenue</span>
              <span class="rp-tot-val">0,00 ${receipt.currency}</span>
            </div>
            <div class="rp-tot-final-row">
              <span class="rp-tot-final-lbl">Total TTC réglé (100%)</span>
              <span class="rp-tot-final-val">${formatAmount(receipt.total)} ${receipt.currency}</span>
            </div>
          </div>
        </div>

        <!-- ── SIGNATURE ── -->
        <div class="rp-sign-section">
          <div class="rp-sign-lbl">Signature du prestataire</div>
          <div class="rp-sign-inner">
            <div class="rp-sign-info">
              Signé par
              <strong>${receipt.user?.companyName ?? "—"}</strong>
              Date
              <strong>${formatDate(receipt.issuedAt)}</strong>
            </div>
            <div class="rp-sign-box">
              <span class="rp-sign-name-fallback">${receipt.user?.companyName ?? "—"}</span>
            </div>
          </div>
        </div>

        <!-- ── FOOTER ── -->
        <div class="rp-footer">
          <div>
            <div class="rp-footer-col-title">Siège social</div>
            <div class="rp-footer-col-val">
              ${receipt.user?.companyName ?? ""}<br/>
              ${receipt.user?.address ?? ""}<br/>
              ${receipt.user?.city ?? ""}
            </div>
          </div>
          <div>
            <div class="rp-footer-col-title">Coordonnées</div>
            <div class="rp-footer-col-val">
              ${receipt.user?.phone ? `Téléphone : ${receipt.user.phone}<br/>` : ""}
              ${receipt.user?.email ? `E-mail : ${receipt.user.email}` : ""}
            </div>
          </div>
          <div>
            <div class="rp-footer-col-title">Statut du paiement</div>
            <div class="rp-footer-col-val">
              Paiement reçu en totalité ✔<br/>
              Document confidentiel
            </div>
          </div>
        </div>

      </div>
    </body>
    </html>
  `;
}

function formatAmount(amount: number | string): string {
  return Number(amount).toLocaleString("fr-FR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function formatDate(date: Date | string): string {
  return new Date(date).toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}
