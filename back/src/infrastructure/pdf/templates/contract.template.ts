// src/infrastructure/pdf/templates/contract.template.ts

import { ContractResponse } from "../../../modules/sales/contracts/contract.types";

export function contractTemplate(contract: ContractResponse): string {
  const depositAmount = Number(contract.depositAmount ?? 0);
  const balanceAmount = Number(contract.balanceAmount ?? 0);
  const totalAmount = depositAmount + balanceAmount;
  const depositPercent =
    totalAmount > 0 ? Math.round((depositAmount / totalAmount) * 100) : 0;
  const balancePercent = 100 - depositPercent;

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
        .ct-head {
          background: #1e293b;
          padding: 20px 32px;
          display: flex; justify-content: space-between; align-items: center;
        }
        .ct-head-left { display: flex; align-items: center; gap: 14px; }
        .ct-logo {
          width: 48px; height: 48px; border-radius: 8px;
          background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.2);
          display: flex; align-items: center; justify-content: center;
          font-size: 10px; font-weight: 800; color: #fff;
          text-align: center; line-height: 1.2; overflow: hidden; flex-shrink: 0;
        }
        .ct-logo img { width: 100%; height: 100%; object-fit: contain; }
        .ct-head-title { font-size: 15px; font-weight: 700; color: #f8fafc; }
        .ct-head-sub { font-size: 11px; color: #94a3b8; margin-top: 2px; }
        .ct-head-right { text-align: right; }
        .ct-num-lbl { font-size: 9px; color: #64748b; text-transform: uppercase; letter-spacing: 1px; font-weight: 600; }
        .ct-num { font-size: 14px; font-weight: 700; color: #f8fafc; margin-top: 2px; letter-spacing: 0.5px; }

        /* ── BODY ── */
        .ct-body { padding: 24px 32px; }
        .ct-intro { font-size: 12px; color: #64748b; margin-bottom: 18px; font-style: italic; }

        /* Parties */
        .ct-parties {
          display: grid; grid-template-columns: 1fr 1fr;
          border: 1px solid #e2e8f0; border-radius: 10px; overflow: hidden; margin-bottom: 24px;
        }
        .ct-party { padding: 14px 18px; }
        .ct-party:first-child { border-right: 1px solid #e2e8f0; }
        .ct-party-lbl { font-size: 9px; font-weight: 700; color: #64748b; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 5px; }
        .ct-party-name { font-size: 14px; font-weight: 700; color: #0f172a; }
        .ct-party-detail { font-size: 11px; color: #64748b; line-height: 1.7; margin-top: 2px; }

        /* Articles */
        .ct-article { margin-bottom: 20px; }
        .ct-article-head { display: flex; align-items: center; gap: 10px; margin-bottom: 10px; }
        .ct-article-num {
          width: 24px; height: 24px; border-radius: 50%;
          background: #1e293b; display: flex; align-items: center; justify-content: center;
          font-size: 10px; font-weight: 800; color: #fff; flex-shrink: 0;
        }
        .ct-article-title { font-size: 13px; font-weight: 700; color: #0f172a; }
        .ct-article-intro { font-size: 12px; color: #64748b; margin-bottom: 8px; padding-left: 34px; }
        .ct-article-box {
          background: #f8fafc; border-left: 3px solid #1e293b;
          border-radius: 0 6px 6px 0;
          padding: 12px 16px; margin-left: 34px;
          font-size: 12px; color: #374151; line-height: 1.8;
        }
        .ct-article-box ul { padding-left: 16px; }
        .ct-article-box ul li { margin-bottom: 4px; }
        .ct-article-box-italic { font-style: italic; color: #64748b; margin-top: 8px; font-size: 11.5px; }

        /* Maintenance box (green accent) */
        .ct-maintenance-box {
          background: #f0fdf4; border-left: 3px solid #16a34a;
          border-radius: 0 6px 6px 0;
          padding: 12px 16px; margin-left: 34px;
          font-size: 12px; color: #166534; line-height: 1.8;
        }
        .ct-maintenance-box ul { padding-left: 16px; }
        .ct-maintenance-box ul li { margin-bottom: 4px; }

        /* Payment table */
        .ct-payment-table {
          width: calc(100% - 34px); margin-left: 34px; margin-top: 8px;
          border-collapse: collapse; border-radius: 8px; overflow: hidden;
          border: 1px solid #e2e8f0;
        }
        .ct-payment-table thead tr { background: #1e293b; }
        .ct-payment-table thead th { padding: 8px 14px; font-size: 9px; font-weight: 700; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.8px; text-align: left; }
        .ct-payment-table tbody tr { border-bottom: 1px solid #f1f5f9; }
        .ct-payment-table tbody tr:last-child { border-bottom: none; }
        .ct-payment-table tbody td { padding: 9px 14px; font-size: 12px; color: #374151; }
        .ct-payment-table tbody td:last-child { font-weight: 600; }

        .ct-divider { height: 1px; background: #f1f5f9; margin: 4px 0 20px; }

        /* Signatures */
        .ct-sign-section { margin-top: 28px; padding-top: 20px; border-top: 1px solid #e2e8f0; }
        .ct-sign-date { font-size: 12px; color: #64748b; margin-bottom: 20px; }
        .ct-sign-date strong { color: #0f172a; }
        .ct-sign-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; }
        .ct-sign-box { border: 1px solid #e2e8f0; border-radius: 10px; padding: 16px; }
        .ct-sign-role { font-size: 9px; font-weight: 700; color: #64748b; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 4px; }
        .ct-sign-name { font-size: 13px; font-weight: 700; color: #0f172a; margin-bottom: 8px; }
        .ct-sign-mention { font-size: 10px; color: #64748b; font-style: italic; margin-bottom: 10px; }
        .ct-sign-line { border-top: 1px solid #d1d5db; padding-top: 8px; min-height: 52px; display: flex; align-items: flex-end; }
        .ct-sign-img { max-height: 44px; max-width: 140px; object-fit: contain; }
        .ct-sign-placeholder { font-size: 11px; color: #94a3b8; font-style: italic; }

        /* Footer */
        .ct-footer { border-top: 1px solid #e2e8f0; padding: 10px 32px; text-align: center; }
        .ct-footer-txt { font-size: 10px; color: #94a3b8; font-style: italic; }
      </style>
    </head>
    <body>
      <div class="page">

        <!-- ── HEADER ── -->
        <div class="ct-head">
          <div class="ct-head-left">
            <div class="ct-logo">
              ${
                contract.user?.logoUrl
                  ? `<img src="${contract.user.logoUrl}" alt="logo" />`
                  : (contract.user?.companyName ?? "Ent")
                      .substring(0, 3)
                      .toUpperCase()
              }
            </div>
            <div>
              <div class="ct-head-title">Contrat de prestation de services</div>
              <div class="ct-head-sub">${contract.title ?? "Services informatiques"}</div>
            </div>
          </div>
          <div class="ct-head-right">
            <div class="ct-num-lbl">N° de contrat</div>
            <div class="ct-num">${contract.contractNumber}</div>
          </div>
        </div>

        <!-- ── BODY ── -->
        <div class="ct-body">
          <div class="ct-intro">Entre les soussignés :</div>

          <!-- Parties -->
          <div class="ct-parties">
            <div class="ct-party">
              <div class="ct-party-lbl">Prestataire (Développeur)</div>
              <div class="ct-party-name">${contract.user?.companyName ?? "—"}</div>
              <div class="ct-party-detail">
                ${contract.user?.address ? `${contract.user.address}<br/>` : ""}
                ${contract.user?.email ? `${contract.user.email}<br/>` : ""}
                ${contract.user?.phone ? `${contract.user.phone}` : ""}
              </div>
            </div>
            <div class="ct-party">
              <div class="ct-party-lbl">Client</div>
              <div class="ct-party-name">${contract.client.name}</div>
              <div class="ct-party-detail">
                ${contract.client.email}<br/>
                ${contract.client.address ?? ""}
              </div>
            </div>
          </div>

          <!-- Art. 1 – Objet du contrat -->
          <div class="ct-article">
            <div class="ct-article-head">
              <div class="ct-article-num">1</div>
              <div class="ct-article-title">Article 1 – Objet du contrat</div>
            </div>
            <div class="ct-article-intro">Le Prestataire s'engage à développer et livrer les services décrits ci-dessous :</div>
            <div class="ct-article-box">${contract.description ?? contract.content ?? "—"}</div>
          </div>
          <div class="ct-divider"></div>

          <!-- Art. 2 – Documents de référence -->
          <div class="ct-article">
            <div class="ct-article-head">
              <div class="ct-article-num">2</div>
              <div class="ct-article-title">Article 2 – Documents de référence</div>
            </div>
            <div class="ct-article-intro">Les documents suivants sont intégrés par référence et font partie intégrante du présent contrat :</div>
            <div class="ct-article-box">
              <ul><li>Cahier des charges validé et signé par les deux parties</li></ul>
              <div class="ct-article-box-italic">En cas de conflit entre les documents, le cahier des charges prévaut sur tout autre document.</div>
            </div>
          </div>
          <div class="ct-divider"></div>

          <!-- Art. 3 – Livrables et prestations -->
          <div class="ct-article">
            <div class="ct-article-head">
              <div class="ct-article-num">3</div>
              <div class="ct-article-title">Article 3 – Livrables &amp; Prestations</div>
            </div>
            <div class="ct-article-intro">Le Prestataire s'engage à :</div>
            <div class="ct-article-box">
              <ul>
                <li>Développer la solution conformément aux spécifications convenues et validées ;</li>
                <li>Concevoir et intégrer une interface professionnelle en adéquation avec l'identité visuelle du Client ;</li>
                <li>Effectuer des tests fonctionnels complets avant chaque livraison ;</li>
                <li>Assurer une communication régulière et des points d'avancement tout au long de la mission.</li>
              </ul>
            </div>
          </div>
          <div class="ct-divider"></div>

          <!-- Art. 4 – Délais -->
          <div class="ct-article">
            <div class="ct-article-head">
              <div class="ct-article-num">4</div>
              <div class="ct-article-title">Article 4 – Délais &amp; Livraison</div>
            </div>
            <div class="ct-article-intro">
              Le Prestataire s'engage à livrer dans un délai de
              <strong>${contract.deliveryDelay ?? "à définir"}</strong>
              à compter de la réception effective de l'acompte, sauf cas de force majeure, et hors délais imputables à :
            </div>
            <div class="ct-article-box">
              <ul>
                <li>Modifications ou ajouts demandés par le Client en cours de projet ;</li>
                <li>Retards dans la validation des livrables intermédiaires par le Client ;</li>
                <li>Retard de paiement de l'acompte ou du solde.</li>
              </ul>
            </div>
          </div>
          <div class="ct-divider"></div>

          <!-- Art. 5 – Gestion des modifications -->
          <div class="ct-article">
            <div class="ct-article-head">
              <div class="ct-article-num">5</div>
              <div class="ct-article-title">Article 5 – Gestion des modifications</div>
            </div>
            <div class="ct-article-box" style="margin-left:34px;">
              Toute fonctionnalité ou exigence non explicitement définie dans le cahier des charges initial fera l'objet d'un avenant écrit, pouvant entraîner une révision des honoraires et/ou des délais. Aucune modification ne sera mise en œuvre sans accord écrit préalable des deux parties.
            </div>
          </div>
          <div class="ct-divider"></div>

          <!-- Art. 6 – Hébergement & Infrastructure -->
          <div class="ct-article">
            <div class="ct-article-head">
              <div class="ct-article-num">6</div>
              <div class="ct-article-title">Article 6 – Hébergement &amp; Infrastructure</div>
            </div>
            <div class="ct-article-box" style="margin-left:34px;">
              Sauf mention contraire, les frais d'hébergement, l'enregistrement du nom de domaine et tout service tiers nécessaire au fonctionnement de la solution livrée <strong>ne sont pas inclus</strong> dans le prix du contrat et restent à la charge exclusive du Client. Le Prestataire peut conseiller le Client sur leur acquisition à titre consultatif, sans engager sa responsabilité financière.
            </div>
          </div>
          <div class="ct-divider"></div>

          <!-- Art. 7 – Honoraires & Modalités de paiement -->
          <div class="ct-article">
            <div class="ct-article-head">
              <div class="ct-article-num">7</div>
              <div class="ct-article-title">Article 7 – Honoraires &amp; Modalités de paiement</div>
            </div>
            <div class="ct-article-intro">Montant total du contrat : <strong>${formatAmount(totalAmount)} ${contract.currency ?? "XOF"}</strong></div>
            <table class="ct-payment-table">
              <thead>
                <tr><th>Versement</th><th>Échéance</th><th>Montant</th><th>%</th></tr>
              </thead>
              <tbody>
                <tr>
                  <td>Acompte</td>
                  <td>Avant démarrage</td>
                  <td>${formatAmount(depositAmount)} ${contract.currency ?? "XOF"}</td>
                  <td>${depositPercent}%</td>
                </tr>
                <tr>
                  <td>Solde</td>
                  <td>À la livraison</td>
                  <td>${formatAmount(balanceAmount)} ${contract.currency ?? "XOF"}</td>
                  <td>${balancePercent}%</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div class="ct-divider"></div>

          <!-- Art. 8 – Livrables -->
          <div class="ct-article">
            <div class="ct-article-head">
              <div class="ct-article-num">8</div>
              <div class="ct-article-title">Article 8 – Livrables</div>
            </div>
            <div class="ct-article-box" style="margin-left:34px;">
              <ul>
                ${(contract.deliverables?.length
                  ? contract.deliverables
                  : ["Livrable à préciser"]
                )
                  .map((d: string) => `<li>${d}</li>`)
                  .join("")}
              </ul>
            </div>
          </div>
          <div class="ct-divider"></div>

          <!-- Art. 9 – Maintenance & Support -->
          <div class="ct-article">
            <div class="ct-article-head">
              <div class="ct-article-num">9</div>
              <div class="ct-article-title">Article 9 – Maintenance &amp; Support</div>
            </div>
            <div class="ct-article-intro">La maintenance est <strong>obligatoire</strong> et constitue une condition essentielle du présent contrat. Elle couvre :</div>
            <div class="ct-maintenance-box">
              <ul>
                <li>La correction des bugs et anomalies identifiés après la livraison ;</li>
                <li>Les mises à jour de sécurité et de compatibilité ;</li>
                <li>Le suivi des performances opérationnelles de la solution en conditions réelles.</li>
              </ul>
              <div style="margin-top:8px;font-size:11.5px;">
                <strong>Durée :</strong> ${contract.maintenanceDuration ?? "3 mois"} à compter de la date de livraison définitive.
                ${contract.maintenanceTerms ? `<br/><strong>Conditions :</strong> ${contract.maintenanceTerms}` : ""}
                <br/>Toute demande hors périmètre de maintenance fera l'objet d'un devis séparé.
              </div>
            </div>
          </div>
          <div class="ct-divider"></div>

          <!-- Art. 10 – Propriété intellectuelle -->
          <div class="ct-article">
            <div class="ct-article-head">
              <div class="ct-article-num">10</div>
              <div class="ct-article-title">Article 10 – Propriété intellectuelle</div>
            </div>
            <div class="ct-article-box" style="margin-left:34px;">
              Après règlement intégral de toutes les sommes dues, le Client devient seul propriétaire de l'ensemble des œuvres livrées. Le Prestataire conserve le droit de mentionner ce projet dans son portfolio professionnel, sauf opposition écrite du Client dans les 15 jours suivant la livraison.
              <br/><br/><strong>Droit de portfolio :</strong> ${contract.portfolioRight ? "Accordé" : "Non accordé"}
            </div>
          </div>
          <div class="ct-divider"></div>

          <!-- Art. 11 – Résiliation -->
          <div class="ct-article">
            <div class="ct-article-head">
              <div class="ct-article-num">11</div>
              <div class="ct-article-title">Article 11 – Résiliation</div>
            </div>
            <div class="ct-article-intro">En cas de résiliation du projet à l'initiative du Client :</div>
            <div class="ct-article-box" style="margin-left:34px;">
              <ul>
                <li>L'acompte versé est <strong>non remboursable</strong> ;</li>
                <li>L'ensemble des travaux réalisés à la date de résiliation reste intégralement dû et doit être réglé sous 7 jours ;</li>
                <li>Le Prestataire conserve la propriété des livrables non réglés.</li>
              </ul>
            </div>
          </div>
          <div class="ct-divider"></div>

          <!-- Art. 12 – Confidentialité -->
          <div class="ct-article">
            <div class="ct-article-head">
              <div class="ct-article-num">12</div>
              <div class="ct-article-title">Article 12 – Confidentialité</div>
            </div>
            <div class="ct-article-box" style="margin-left:34px;">
              Les deux parties s'engagent à garder strictement confidentielles toutes les informations échangées dans le cadre du présent contrat, pendant toute la durée de la collaboration et durant une période de <strong>2 ans</strong> suivant sa cessation.
            </div>
          </div>
          <div class="ct-divider"></div>

          <!-- Art. 13 – Droit applicable -->
          <div class="ct-article">
            <div class="ct-article-head">
              <div class="ct-article-num">13</div>
              <div class="ct-article-title">Article 13 – Droit applicable &amp; Juridiction compétente</div>
            </div>
            <div class="ct-article-box" style="margin-left:34px;">
              Le présent contrat est régi et interprété conformément au <strong>droit de la République du Bénin</strong>. En cas de litige découlant du présent contrat ou en lien avec celui-ci, les parties s'engagent à rechercher en premier lieu une résolution amiable dans un délai de 30 jours. À défaut, compétence exclusive est attribuée aux <strong>juridictions compétentes de la République du Bénin</strong>.
            </div>
          </div>
          <div class="ct-divider"></div>

          <!-- Signatures -->
          <div class="ct-sign-section">
            <div class="ct-sign-date">
              Fait à <strong>${contract.issuedAt ?? "Cotonou, Bénin"}</strong>,
              le <strong>${contract.startDate ? formatDate(contract.startDate) : formatDate(new Date())}</strong>
            </div>
            <div class="ct-sign-grid">
              <div class="ct-sign-box">
                <div class="ct-sign-role">Prestataire (Développeur)</div>
                <div class="ct-sign-name">${contract.user?.companyName ?? "—"}</div>
                <div class="ct-sign-mention">Lu et approuvé</div>
                <div class="ct-sign-line">
                  <span class="ct-sign-placeholder">Signature</span>
                </div>
              </div>
              <div class="ct-sign-box">
                <div class="ct-sign-role">Client</div>
                <div class="ct-sign-name">${contract.client.name}</div>
                <div class="ct-sign-mention">Lu et approuvé</div>
                <div class="ct-sign-line">
                  <span class="ct-sign-placeholder">Signature</span>
                </div>
              </div>
            </div>
          </div>

        </div>

        <!-- ── FOOTER ── -->
        <div class="ct-footer">
          <span class="ct-footer-txt">Document confidentiel · Reproduction interdite sans autorisation écrite préalable</span>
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
