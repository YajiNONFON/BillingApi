// src/infrastructure/pdf/templates/invoice.template.ts

import { InvoiceResponse } from "../../../modules/billing/invoices/invoice.types";

export function invoiceTemplate(invoice: InvoiceResponse): string {
  const lineItemsRows = invoice.lineItems
    .map(
      (item, index) => `
      <tr>
        <td>${item.description}</td>
        <td class="right">${formatAmount(item.total)} ${invoice.currency}</td>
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
        .iv-head {
          background: #5b5bd6;
          padding: 20px 32px;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .iv-head-left { display: flex; align-items: center; gap: 16px; }
        .iv-logo {
          width: 48px; height: 48px; border-radius: 8px;
          background: rgba(255,255,255,0.12);
          border: 1px solid rgba(255,255,255,0.2);
          display: flex; align-items: center; justify-content: center;
          font-size: 10px; font-weight: 800; color: #fff;
          text-align: center; line-height: 1.2; flex-shrink: 0; overflow: hidden;
        }
        .iv-logo img { width: 100%; height: 100%; object-fit: contain; }
        .iv-head-title {
          font-size: 22px; font-weight: 800; color: #fff; letter-spacing: 2px;
        }
        .iv-head-right { text-align: right; }
        .iv-num-lbl { font-size: 9px; color: rgba(255,255,255,0.55); text-transform: uppercase; letter-spacing: 1px; font-weight: 600; }
        .iv-num { font-size: 16px; font-weight: 700; color: #fff; margin-top: 2px; }
        .iv-date { font-size: 11px; color: rgba(255,255,255,0.65); margin-top: 3px; }

        /* ── BODY ── */
        .iv-body { padding: 0 32px 28px; }

        .iv-parties { display: grid; grid-template-columns: 1fr 1fr; border-bottom: 1px solid #e2e8f0; }
        .iv-party { padding: 16px 0; }
        .iv-party:first-child { padding-right: 24px; border-right: 1px solid #e2e8f0; }
        .iv-party:last-child { padding-left: 24px; }
        .iv-party-lbl { font-size: 9px; font-weight: 700; color: #64748b; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 5px; }
        .iv-party-name { font-size: 14px; font-weight: 700; color: #0f172a; }
        .iv-party-detail { font-size: 11.5px; color: #64748b; line-height: 1.8; margin-top: 3px; }

        .iv-section-lbl { font-size: 9px; font-weight: 700; color: #5b5bd6; text-transform: uppercase; letter-spacing: 1px; padding: 16px 0 8px; }

        /* ── TABLE ── */
        .iv-table { width: 100%; border-collapse: collapse; margin-bottom: 0; }
        .iv-table thead tr { background: #5b5bd6; }
        .iv-table thead th { padding: 10px 14px; font-size: 9px; font-weight: 700; color: #fff; text-transform: uppercase; letter-spacing: 0.8px; text-align: left; }
        .iv-table thead th.right { text-align: right; }
        .iv-table tbody tr { border-bottom: 1px solid #f1f5f9; }
        .iv-table tbody tr:last-child { border-bottom: none; }
        .iv-table tbody td { padding: 10px 14px; font-size: 12.5px; color: #374151; }
        .iv-table tbody td.right { text-align: right; font-weight: 600; }

        /* ── TOTAL BAND ── */
        .iv-total-band {
          background: #5b5bd6;
          display: flex; justify-content: space-between; align-items: center;
          padding: 13px 14px; margin-top: 16px;
        }
        .iv-total-lbl { font-size: 11px; font-weight: 700; color: #fff; text-transform: uppercase; letter-spacing: 1px; }
        .iv-total-val { font-size: 16px; font-weight: 800; color: #fff; }

        /* ── DEPOSIT ROW ── */
        .iv-deposit-row {
          display: flex; justify-content: space-between; align-items: center;
          padding: 11px 14px; border-bottom: 1px solid #f1f5f9; font-size: 12.5px;
        }
        .iv-deposit-lbl { color: #64748b; display: flex; align-items: center; gap: 7px; }
        .iv-deposit-pct {
          background: #ede9fe; color: #5b5bd6;
          font-size: 10px; font-weight: 700; padding: 2px 8px; border-radius: 20px;
        }
        .iv-deposit-val { font-weight: 600; color: #0f172a; }

        /* ── BALANCE BAND ── */
        .iv-balance-band {
          background: #16a34a;
          display: flex; justify-content: space-between; align-items: center;
          padding: 13px 14px; margin-bottom: 16px;
        }
        .iv-balance-lbl { font-size: 11px; font-weight: 700; color: #fff; text-transform: uppercase; letter-spacing: 1px; }
        .iv-balance-val { font-size: 16px; font-weight: 800; color: #fff; }

        /* ── INFO BLOCK ── */
        .iv-info-block { border: 1px solid #e2e8f0; border-radius: 8px; overflow: hidden; margin-bottom: 18px; }
        .iv-info-row { display: flex; align-items: stretch; gap: 0; font-size: 12px; border-bottom: 1px solid #f1f5f9; }
        .iv-info-row:last-child { border-bottom: none; }
        .iv-info-accent { width: 4px; flex-shrink: 0; }
        .iv-info-content { padding: 10px 14px; }
        .iv-info-lbl { font-weight: 700; color: #0f172a; margin-right: 6px; }
        .iv-info-val { color: #64748b; }

        /* ── SIGNATURE ── */
        .iv-sign-section { border: 1px solid #e2e8f0; border-radius: 10px; padding: 18px; margin-top: 4px; }
        .iv-sign-lbl { font-size: 9px; font-weight: 700; color: #64748b; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 14px; }
        .iv-sign-inner { display: flex; gap: 20px; align-items: flex-end; }
        .iv-sign-info { font-size: 11.5px; color: #64748b; line-height: 1.9; }
        .iv-sign-info strong { color: #0f172a; font-weight: 700; display: block; }
        .iv-sign-box {
          flex: 1; border: 1px dashed #d1d5db; border-radius: 8px;
          min-height: 70px; display: flex; align-items: center; justify-content: center;
        }
        .iv-sign-name-fallback { font-size: 14px; font-weight: 700; color: #94a3b8; }

        /* ── FOOTER ── */
        .iv-footer { border-top: 1px solid #e2e8f0; padding: 11px 32px; text-align: center; }
        .iv-footer-txt { font-size: 10px; color: #94a3b8; font-style: italic; }
      </style>
    </head>
    <body>
      <div class="page">

        <!-- ── HEADER ── -->
        <div class="iv-head">
          <div class="iv-head-left">
            <div class="iv-logo">
              ${
                invoice.user?.logoUrl
                  ? `<img src="${invoice.user.logoUrl}" alt="logo" />`
                  : (invoice.user?.companyName ?? "Ent")
                      .substring(0, 3)
                      .toUpperCase()
              }
            </div>
            <div class="iv-head-title">FACTURE</div>
          </div>
          <div class="iv-head-right">
            <div class="iv-num-lbl">N° de facture</div>
            <div class="iv-num">${invoice.invoiceNumber}</div>
            <div class="iv-date">${invoice.issueDate ? formatDate(invoice.issueDate) : formatDate(new Date())}</div>
          </div>
        </div>

        <!-- ── BODY ── -->
        <div class="iv-body">

          <!-- Parties -->
          <div class="iv-parties">
            <div class="iv-party">
              <div class="iv-party-lbl">Prestataire</div>
              <div class="iv-party-name">${invoice.user?.companyName ?? "—"}</div>
              <div class="iv-party-detail">
                ${invoice.user?.address ? `${invoice.user.address}<br/>` : ""}
                ${invoice.user?.city ? `${invoice.user.city}<br/>` : ""}
                ${invoice.user?.phone ? `${invoice.user.phone}<br/>` : ""}
                ${invoice.user?.email ? `${invoice.user.email}` : ""}
              </div>
            </div>
            <div class="iv-party">
              <div class="iv-party-lbl">Facturé à</div>
              <div class="iv-party-name">${invoice.client.name}</div>
              <div class="iv-party-detail">${invoice.client.email}</div>
            </div>
          </div>

          <div class="iv-section-lbl">Détail des prestations</div>

          <!-- Table -->
          <table class="iv-table">
            <thead>
              <tr>
                <th>Description</th>
                <th class="right">Montant</th>
              </tr>
            </thead>
            <tbody>
              ${lineItemsRows}
            </tbody>
          </table>

          <!-- Total band -->
          <div class="iv-total-band">
            <span class="iv-total-lbl">Montant total</span>
            <span class="iv-total-val">${formatAmount(invoice.total)} ${invoice.currency}</span>
          </div>

          <!-- Deposit row -->
          ${
            Number(invoice.depositAmount) > 0
              ? `
          <div class="iv-deposit-row">
            <span class="iv-deposit-lbl">
              Acompte versé
              ${invoice.depositPercentage ? `<span class="iv-deposit-pct">${invoice.depositPercentage}%</span>` : ""}
            </span>
            <span class="iv-deposit-val">${formatAmount(invoice.depositAmount)} ${invoice.currency}</span>
          </div>
          `
              : ""
          }

          <!-- Balance band -->
          <div class="iv-balance-band">
            <span class="iv-balance-lbl">
              Solde à régler${invoice.depositPercentage ? ` (${100 - invoice.depositPercentage}%)` : ""}
            </span>
            <span class="iv-balance-val">${formatAmount(invoice.amountDue)} ${invoice.currency}</span>
          </div>

          <!-- Info block -->
          ${
            invoice.notes
              ? `
          <div class="iv-info-row">
            <div class="iv-info-accent" style="background:#0891b2;"></div>
            <div class="iv-info-content">
              <span class="iv-info-lbl">Notes :</span>
              <span class="iv-info-val">${invoice.notes}</span>
            </div>
          </div>
          `
              : ""
          }
          </div>

          <!-- Signature -->
          <div class="iv-sign-section">
            <div class="iv-sign-lbl">Signature du prestataire</div>
            <div class="iv-sign-inner">
              <div class="iv-sign-info">
                Signé par
                <strong>${invoice.user?.companyName ?? "—"}</strong>
                Date
                <strong>${invoice.issueDate ? formatDate(invoice.issueDate) : formatDate(new Date())}</strong>
              </div>
              <div class="iv-sign-box">
              <!-- SIGNATURE URL GOES HERE -->
                ${
                  invoice.user?.companyName
                    ? `<img src="${invoice.user.companyName}" style="max-height:60px;max-width:160px;object-fit:contain;" />`
                    : `<span class="iv-sign-name-fallback">${invoice.user?.companyName ?? "—"}</span>`
                }
              </div>
            </div>
          </div>

        </div>

        <!-- ── FOOTER ── -->
        <div class="iv-footer">
          <span class="iv-footer-txt">Document confidentiel · Reproduction interdite sans autorisation écrite préalable</span>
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
