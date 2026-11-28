// src/infrastructure/pdf/templates/quote.template.ts

import { QuoteResponse } from "../../../modules/sales/quotes/quote.types";

export function quoteTemplate(quote: QuoteResponse): string {
  const lineItemsRows = quote.lineItems
    .map(
      (item) => `
      <tr>
        <td>${item.description}</td>
        <td class="right">${formatAmount(item.unitPrice)} ${quote.currency}</td>
        <td class="center">${item.quantity}</td>
        <td class="center">${item.unit ?? "—"}</td>
        <td class="right">${formatAmount(item.total)} ${quote.currency}</td>
      </tr>
    `,
    )
    .join("");

  return `
    <!DOCTYPE html>
    <html lang="fr">
    <head>
      <meta charset="UTF-8" />
      <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Plus Jakarta Sans', sans-serif; font-size: 13px; color: #1a1a2e; background: #fff; }

        .page { max-width: 800px; margin: auto; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden; }

        /* ── HEADER ── */
        .qt-head {
          background: #2ecc71;
          position: relative;
          padding: 28px 40px 64px;
          text-align: center;
          overflow: hidden;
        }
        .qt-head-top {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 14px;
        }
        .qt-logo {
          width: 52px; height: 52px; border-radius: 10px;
          background: rgba(255,255,255,0.2);
          border: 1px solid rgba(255,255,255,0.35);
          display: flex; align-items: center; justify-content: center;
          font-size: 10px; font-weight: 800; color: #fff;
          text-align: center; line-height: 1.2; overflow: hidden; flex-shrink: 0;
        }
        .qt-logo img { width: 100%; height: 100%; object-fit: contain; }
        .qt-head-num { text-align: right; }
        .qt-num-lbl { font-size: 9px; color: rgba(255,255,255,0.65); text-transform: uppercase; letter-spacing: 1px; font-weight: 600; }
        .qt-num-val { font-size: 15px; font-weight: 700; color: #fff; margin-top: 2px; }
        .qt-head-title { font-size: 28px; font-weight: 800; color: #fff; letter-spacing: 0.5px; }
        .qt-wave { position: absolute; bottom: 0; left: 0; width: 100%; }

        /* ── META ── */
        .qt-meta {
          display: grid; grid-template-columns: 1fr 1fr;
          padding: 22px 40px 10px;
        }
        .qt-meta-row {
          font-size: 12px; color: #64748b;
          margin-bottom: 6px; display: flex; gap: 6px;
        }
        .qt-meta-lbl { font-weight: 700; color: #0f172a; white-space: nowrap; }

        /* ── TABLE ── */
        .qt-section-lbl {
          font-size: 9px; font-weight: 700; color: #16a34a;
          text-transform: uppercase; letter-spacing: 1px;
          padding: 6px 40px 10px;
        }
        .qt-table-wrap { padding: 0 40px; margin-bottom: 16px; }
        .qt-table { width: 100%; border-collapse: collapse; border-radius: 8px; overflow: hidden; }
        .qt-table thead tr { background: #2ecc71; }
        .qt-table thead th {
          padding: 10px 14px; font-size: 9px; font-weight: 700;
          color: #fff; text-transform: uppercase; letter-spacing: 0.8px; text-align: left;
        }
        .qt-table thead th.center { text-align: center; }
        .qt-table thead th.right { text-align: right; }
        .qt-table tbody tr { background: #f0fdf4; }
        .qt-table tbody tr:nth-child(even) { background: #e8faf0; }
        .qt-table tbody td {
          padding: 11px 14px; font-size: 12px; color: #374151;
          border-bottom: 1px solid #d1fae5;
        }
        .qt-table tbody tr:last-child td { border-bottom: none; }
        .qt-table tbody td.center { text-align: center; }
        .qt-table tbody td.right { text-align: right; font-weight: 600; }

        /* ── BOTTOM ── */
        .qt-bottom {
          padding: 18px 40px 28px;
          display: flex; justify-content: space-between;
          align-items: flex-end; gap: 24px;
        }

        /* Signature */
        .qt-sign { flex: 1; }
        .qt-sign-lbl { font-size: 12px; font-weight: 700; color: #0f172a; margin-bottom: 3px; }
        .qt-sign-sub { font-size: 10px; color: #64748b; font-style: italic; margin-bottom: 12px; }
        .qt-sign-box {
          border: 1px dashed #d1d5db; border-radius: 8px;
          height: 70px; display: flex; align-items: center; justify-content: center;
        }
        .qt-sign-img { max-height: 60px; max-width: 160px; object-fit: contain; }
        .qt-sign-placeholder { font-size: 11px; color: #94a3b8; font-style: italic; }

        /* Totals */
        .qt-totals { width: 230px; flex-shrink: 0; }
        .qt-tot-row {
          display: flex; justify-content: space-between; align-items: center;
          padding: 8px 0; border-bottom: 1px solid #f1f5f9; font-size: 12.5px;
        }
        .qt-tot-row:last-of-type { border-bottom: none; }
        .qt-tot-lbl { color: #64748b; font-weight: 500; }
        .qt-tot-val { font-weight: 600; color: #0f172a; }
        .qt-tot-final {
          background: #2ecc71; border-radius: 8px;
          display: flex; justify-content: space-between; align-items: center;
          padding: 11px 14px; margin-top: 8px;
        }
        .qt-tot-final-lbl { font-size: 11px; font-weight: 700; color: #fff; text-transform: uppercase; letter-spacing: 1px; }
        .qt-tot-final-val { font-size: 16px; font-weight: 800; color: #fff; }

        /* ── FOOTER ── */
        .qt-footer {
          background: #2ecc71;
          display: grid; grid-template-columns: 1fr 1fr;
          align-items: stretch; overflow: hidden;
        }
        .qt-footer-col {
          padding: 14px 20px;
          border-right: 1px solid rgba(255,255,255,0.2);
        }
        .qt-footer-col:last-child {
          border-right: none; background: #27ae60;
          display: flex; align-items: center; justify-content: center;
        }
        .qt-footer-col-lbl {
          font-size: 9px; font-weight: 700; text-transform: uppercase;
          letter-spacing: 1px; color: rgba(255,255,255,0.7); margin-bottom: 5px;
        }
        .qt-footer-col-val { font-size: 11.5px; color: #fff; line-height: 1.8; }
        .qt-merci { font-size: 17px; font-weight: 800; color: #fff; letter-spacing: 0.5px; }
      </style>
    </head>
    <body>
      <div class="page">

        <!-- ── HEADER ── -->
        <div class="qt-head">
          <div class="qt-head-top">
            <div class="qt-logo">
              ${
                quote.user?.logoUrl
                  ? `<img src="${quote.user.logoUrl}" alt="logo" />`
                  : (quote.user?.companyName ?? "Ent")
                      .substring(0, 3)
                      .toUpperCase()
              }
            </div>
            <div class="qt-head-num">
              <div class="qt-num-lbl">N° de devis</div>
              <div class="qt-num-val">${quote.quoteNumber}</div>
            </div>
          </div>
          <div class="qt-head-title">Devis</div>
          <svg class="qt-wave" viewBox="0 0 800 55" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0,32 C200,62 600,2 800,32 L800,55 L0,55 Z" fill="#fff"/>
          </svg>
        </div>

        <!-- ── META ── -->
        <div class="qt-meta">
          <div>
            <div class="qt-meta-row"><span class="qt-meta-lbl">Date du devis :</span><span>${formatDate(quote.createdAt)}</span></div>
            ${quote.validUntil ? `<div class="qt-meta-row"><span class="qt-meta-lbl">Valable jusqu'au :</span><span>${formatDate(quote.validUntil)}</span></div>` : ""}
            <div class="qt-meta-row"><span class="qt-meta-lbl">Émis par :</span><span>${quote.user?.companyName ?? "—"}</span></div>
          </div>
          <div>
            <div class="qt-meta-row"><span class="qt-meta-lbl">Préparé pour :</span><span>${quote.client.name}</span></div>
            ${quote.client.address ? `<div class="qt-meta-row"><span class="qt-meta-lbl">Adresse :</span><span>${quote.client.address}</span></div>` : ""}
            <div class="qt-meta-row"><span class="qt-meta-lbl">E-mail :</span><span>${quote.client.email}</span></div>
          </div>
        </div>

        ${
          quote.subject
            ? `
        <div style="padding: 0 40px 10px; font-size: 12px; color: #64748b;">
          <span style="font-weight:700;color:#0f172a;">Objet :</span> ${quote.subject}
        </div>`
            : ""
        }

        <div class="qt-section-lbl">Détail des prestations</div>

        <!-- ── TABLE ── -->
        <div class="qt-table-wrap">
          <table class="qt-table">
            <thead>
              <tr>
                <th>Description</th>
                <th class="right">Prix unitaire (HT)</th>
                <th class="center">Qté</th>
                <th class="center">Unité</th>
                <th class="right">Total (HT)</th>
              </tr>
            </thead>
            <tbody>
              ${lineItemsRows}
            </tbody>
          </table>
        </div>

        <!-- ── BOTTOM: SIGNATURE + TOTALS ── -->
        <div class="qt-bottom">
          <div class="qt-sign">
            <div class="qt-sign-lbl">Signature du client</div>
            <div class="qt-sign-sub">(précédée de la mention « Bon pour accord »)</div>
            <div class="qt-sign-box">
              <span class="qt-sign-placeholder">Signer ici</span>
            </div>
          </div>

          <div class="qt-totals">
            <div class="qt-tot-row">
              <span class="qt-tot-lbl">Sous-total (HT)</span>
              <span class="qt-tot-val">${formatAmount(quote.subtotal)} ${quote.currency}</span>
            </div>
            ${
              Number(quote.discountAmount) > 0
                ? `
            <div class="qt-tot-row">
              <span class="qt-tot-lbl">Remise</span>
              <span class="qt-tot-val">- ${formatAmount(quote.discountAmount)} ${quote.currency}</span>
            </div>`
                : ""
            }
            <div class="qt-tot-row">
              <span class="qt-tot-lbl">${quote.taxLabel ?? "TVA"}${quote.taxRate ? ` (${quote.taxRate}%)` : ""}</span>
              <span class="qt-tot-val">${formatAmount(quote.taxAmount ?? 0)} ${quote.currency}</span>
            </div>
            <div class="qt-tot-final">
              <span class="qt-tot-final-lbl">Total (TTC)</span>
              <span class="qt-tot-final-val">${formatAmount(quote.total)} ${quote.currency}</span>
            </div>
          </div>
        </div>

        <!-- ── NOTES & TERMS ── -->
        ${
          quote.notes || quote.terms
            ? `
        <div style="padding: 0 40px 20px; display: flex; flex-direction: column; gap: 8px;">
          ${
            quote.notes
              ? `
          <div style="font-size: 11.5px; color: #64748b; font-style: italic; line-height: 1.7;">
            <span style="font-weight: 700; font-style: normal; color: #0f172a;">Notes :</span> ${quote.notes}
          </div>`
              : ""
          }
          ${
            quote.terms
              ? `
          <div style="font-size: 11.5px; color: #64748b; font-style: italic; line-height: 1.7;">
            <span style="font-weight: 700; font-style: normal; color: #0f172a;">Conditions :</span> ${quote.terms}
          </div>`
              : ""
          }
        </div>`
            : ""
        }

        <!-- ── FOOTER ── -->
        <div class="qt-footer">
          <div class="qt-footer-col">
            <div class="qt-footer-col-lbl">Coordonnées</div>
            <div class="qt-footer-col-val">
              ${quote.user?.companyName ?? ""}<br/>
              ${quote.user?.email ? `${quote.user.email}<br/>` : ""}
              ${quote.user?.phone ?? ""}
            </div>
          </div>
          <div class="qt-footer-col">
            <span class="qt-merci">Merci !</span>
          </div>
        </div>

      </div>
    </body>
    </html>
  `;
}

function formatAmount(amount: number | string): string {
  return Number(amount).toLocaleString("fr-FR", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });
}

function formatDate(date: Date | string): string {
  return new Date(date).toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}
