// docs/swagger.ts

import swaggerJsdoc from "swagger-jsdoc";

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Billing API",
      version: "1.0.0",
      description: "invoicing api for freelancers and small businesses",
    },
    servers: [
      {
        url: `http://localhost:${process.env.PORT ?? 5000}/api/v1`,
        description: "Local development server",
      },
    ],
    components: {
      securitySchemes: {
        BearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
      schemas: {
        // ============================================
        // AUTH SCHEMAS
        // ============================================

        RegisterRequest: {
          type: "object",
          required: [
            "firstName",
            "lastName",
            "email",
            "country",
            "companyName",
            "password",
            "confirmPassword",
            "acceptTerms",
          ],
          properties: {
            firstName: { type: "string", example: "John" },
            lastName: { type: "string", example: "Doe" },
            email: {
              type: "string",
              format: "email",
              example: "john@example.com",
            },
            country: { type: "string", example: "CI" },
            companyName: { type: "string", example: "John & Co" },
            address: { type: "string", example: "123 Rue de la Paix" },
            city: { type: "string", example: "Abidjan" },
            phone: { type: "string", example: "+2250101010101" },
            logoUrl: {
              type: "string",
              example: "https://example.com/logo.png",
            },
            password: { type: "string", example: "Password123" },
            confirmPassword: { type: "string", example: "Password123" },
            acceptTerms: { type: "boolean", example: true },
          },
        },

        LoginRequest: {
          type: "object",
          required: ["email", "password"],
          properties: {
            email: {
              type: "string",
              format: "email",
              example: "john@example.com",
            },
            password: { type: "string", example: "Password123" },
          },
        },

        AuthUser: {
          type: "object",
          properties: {
            id: { type: "string", format: "uuid" },
            email: { type: "string", format: "email" },
            firstName: { type: "string" },
            lastName: { type: "string" },
            companyName: { type: "string" },
            taxId: { type: "string", nullable: true },
            taxIdLabel: { type: "string", nullable: true },
            vatNumber: { type: "string", nullable: true },
            country: { type: "string" },
            address: { type: "string", nullable: true },
            city: { type: "string", nullable: true },
            postalCode: { type: "string", nullable: true },
            phone: { type: "string", nullable: true },
            logoUrl: { type: "string", nullable: true },
            acceptTerms: { type: "boolean" },
            createdAt: { type: "string", format: "date-time" },
          },
        },

        AuthResponse: {
          type: "object",
          properties: {
            user: { $ref: "#/components/schemas/AuthUser" },
            accessToken: { type: "string" },
          },
        },

        ForgotPasswordRequest: {
          type: "object",
          required: ["email"],
          properties: {
            email: {
              type: "string",
              format: "email",
              example: "john@example.com",
            },
          },
        },

        ResetPasswordRequest: {
          type: "object",
          required: ["token", "password", "confirmPassword"],
          properties: {
            token: { type: "string" },
            password: { type: "string", example: "NewPassword123" },
            confirmPassword: { type: "string", example: "NewPassword123" },
          },
        },

        ChangePasswordRequest: {
          type: "object",
          required: ["currentPassword", "newPassword", "confirmPassword"],
          properties: {
            currentPassword: { type: "string" },
            newPassword: { type: "string", example: "NewPassword123" },
            confirmPassword: { type: "string", example: "NewPassword123" },
          },
        },

        UpdateProfileRequest: {
          type: "object",
          properties: {
            firstName: { type: "string" },
            lastName: { type: "string" },
            companyName: { type: "string" },
            taxId: { type: "string" },
            taxIdLabel: { type: "string" },
            vatNumber: { type: "string" },
            address: { type: "string" },
            city: { type: "string" },
            postalCode: { type: "string" },
            country: { type: "string" },
            phone: { type: "string" },
            logoUrl: { type: "string" },
          },
        },

        // ============================================
        // ERROR SCHEMAS
        // ============================================

        ErrorResponse: {
          type: "object",
          properties: {
            message: { type: "string", example: "Unauthorized" },
          },
        },

        ValidationErrorResponse: {
          type: "object",
          properties: {
            message: { type: "string", example: "Validation failed" },
            errors: {
              type: "object",
              additionalProperties: {
                type: "array",
                items: { type: "string" },
              },
              example: {
                email: ["Invalid email format"],
                password: ["Password must be at least 8 characters"],
              },
            },
          },
        },

        // ============================================
        // CLIENT SCHEMAS
        // ============================================

        ClientResponse: {
          type: "object",
          properties: {
            id: { type: "string", format: "uuid" },
            userId: { type: "string", format: "uuid" },
            name: { type: "string" },
            email: { type: "string", format: "email" },
            phone: { type: "string", nullable: true },
            companyName: { type: "string", nullable: true },
            taxId: { type: "string", nullable: true },
            taxIdLabel: { type: "string", nullable: true },
            address: { type: "string", nullable: true },
            city: { type: "string", nullable: true },
            postalCode: { type: "string", nullable: true },
            country: { type: "string", nullable: true },
            notes: { type: "string", nullable: true },
            createdAt: { type: "string", format: "date-time" },
            updatedAt: { type: "string", format: "date-time" },
          },
        },

        CreateClientRequest: {
          type: "object",
          required: ["name", "email"],
          properties: {
            name: { type: "string", example: "Acme Corp" },
            email: {
              type: "string",
              format: "email",
              example: "contact@acme.com",
            },
            phone: { type: "string", example: "+2250101010101" },
            companyName: { type: "string", example: "Acme Corporation" },
            taxId: { type: "string", example: "CI-123456" },
            taxIdLabel: { type: "string", example: "RCCM" },
            address: { type: "string", example: "123 Rue du Commerce" },
            city: { type: "string", example: "Abidjan" },
            postalCode: { type: "string", example: "00225" },
            country: { type: "string", example: "CI" },
            notes: { type: "string", example: "Client prioritaire" },
          },
        },

        UpdateClientRequest: {
          type: "object",
          properties: {
            name: { type: "string" },
            email: { type: "string", format: "email" },
            phone: { type: "string" },
            companyName: { type: "string" },
            taxId: { type: "string" },
            taxIdLabel: { type: "string" },
            address: { type: "string" },
            city: { type: "string" },
            postalCode: { type: "string" },
            country: { type: "string" },
            notes: { type: "string" },
          },
        },

        ClientListResponse: {
          type: "object",
          properties: {
            data: {
              type: "array",
              items: { $ref: "#/components/schemas/ClientResponse" },
            },
            total: { type: "integer", example: 25 },
          },
        },

        // ============================================
        // QUOTE SCHEMAS
        // ============================================

        QuoteLineItemResponse: {
          type: "object",
          properties: {
            id: { type: "string", format: "uuid" },
            quoteId: { type: "string", format: "uuid" },
            description: { type: "string" },
            quantity: { type: "number" },
            unit: { type: "string", nullable: true },
            unitPrice: { type: "number" },
            taxRate: { type: "number", nullable: true },
            taxAmount: { type: "number", nullable: true },
            taxLabel: { type: "string", nullable: true },
            total: { type: "number" },
            position: { type: "integer" },
            createdAt: { type: "string", format: "date-time" },
          },
        },

        QuoteResponse: {
          type: "object",
          properties: {
            id: { type: "string", format: "uuid" },
            userId: { type: "string", format: "uuid" },
            clientId: { type: "string", format: "uuid" },
            quoteNumber: { type: "string", example: "QT-2024-847392" },
            status: {
              type: "string",
              enum: [
                "DRAFT",
                "SENT",
                "ACCEPTED",
                "REJECTED",
                "EXPIRED",
                "CANCELLED",
              ],
            },
            subject: { type: "string", nullable: true },
            notes: { type: "string", nullable: true },
            terms: { type: "string", nullable: true },
            subtotal: { type: "number" },
            discountType: {
              type: "string",
              enum: ["PERCENT", "FIXED"],
              nullable: true,
            },
            discountValue: { type: "number" },
            discountAmount: { type: "number" },
            taxRate: { type: "number", nullable: true },
            taxAmount: { type: "number", nullable: true },
            taxLabel: { type: "string", nullable: true },
            total: { type: "number" },
            currency: { type: "string", example: "XOF" },
            validUntil: { type: "string", format: "date-time", nullable: true },
            sentAt: { type: "string", format: "date-time", nullable: true },
            acceptedAt: { type: "string", format: "date-time", nullable: true },
            rejectedAt: { type: "string", format: "date-time", nullable: true },
            pdfUrl: { type: "string", nullable: true },
            createdAt: { type: "string", format: "date-time" },
            updatedAt: { type: "string", format: "date-time" },
            client: {
              type: "object",
              properties: {
                id: { type: "string", format: "uuid" },
                name: { type: "string" },
                email: { type: "string", format: "email" },
              },
            },
            lineItems: {
              type: "array",
              items: { $ref: "#/components/schemas/QuoteLineItemResponse" },
            },
          },
        },

        CreateQuoteRequest: {
          type: "object",
          required: ["clientId", "currency", "lineItems"],
          properties: {
            clientId: { type: "string", format: "uuid" },
            currency: { type: "string", example: "XOF" },
            subject: { type: "string", example: "Développement site web" },
            notes: { type: "string", example: "Paiement en deux tranches" },
            terms: { type: "string", example: "Validité 30 jours" },
            taxRate: { type: "number", example: 18 },
            taxLabel: { type: "string", example: "TVA" },
            discountType: { type: "string", enum: ["PERCENT", "FIXED"] },
            discountValue: { type: "number", example: 10 },
            validUntil: {
              type: "string",
              format: "date",
              example: "2025-06-01",
            },
            lineItems: {
              type: "array",
              items: {
                type: "object",
                required: ["description", "quantity", "unitPrice"],
                properties: {
                  description: { type: "string", example: "Design UI/UX" },
                  quantity: { type: "number", example: 1 },
                  unitPrice: { type: "number", example: 500000 },
                  unit: { type: "string", example: "forfait" },
                  taxRate: { type: "number", example: 18 },
                  taxLabel: { type: "string", example: "TVA" },
                  position: { type: "integer", example: 0 },
                },
              },
            },
          },
        },

        UpdateQuoteRequest: {
          type: "object",
          properties: {
            clientId: { type: "string", format: "uuid" },
            currency: { type: "string" },
            subject: { type: "string" },
            notes: { type: "string" },
            terms: { type: "string" },
            taxRate: { type: "number" },
            taxLabel: { type: "string" },
            discountType: { type: "string", enum: ["PERCENT", "FIXED"] },
            discountValue: { type: "number" },
            validUntil: { type: "string", format: "date" },
            lineItems: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  description: { type: "string" },
                  quantity: { type: "number" },
                  unitPrice: { type: "number" },
                  unit: { type: "string" },
                  taxRate: { type: "number" },
                  taxLabel: { type: "string" },
                  position: { type: "integer" },
                },
              },
            },
          },
        },

        UpdateQuoteStatusRequest: {
          type: "object",
          required: ["status"],
          properties: {
            status: {
              type: "string",
              enum: ["SENT", "ACCEPTED", "REJECTED", "EXPIRED", "CANCELLED"],
            },
          },
        },

        QuoteListResponse: {
          type: "object",
          properties: {
            data: {
              type: "array",
              items: { $ref: "#/components/schemas/QuoteResponse" },
            },
            total: { type: "integer", example: 10 },
          },
        },

        // ============================================
        // CONTRACT SCHEMAS
        // ============================================

        ContractResponse: {
          type: "object",
          properties: {
            id: { type: "string", format: "uuid" },
            userId: { type: "string", format: "uuid" },
            clientId: { type: "string", format: "uuid" },
            quoteId: { type: "string", format: "uuid" },
            contractNumber: { type: "string", example: "CT-2024-847392" },
            status: {
              type: "string",
              enum: ["DRAFT", "SENT", "SIGNED", "CANCELLED"],
            },
            title: { type: "string" },
            content: { type: "string", nullable: true },
            terms: { type: "string", nullable: true },
            startDate: { type: "string", format: "date-time", nullable: true },
            endDate: { type: "string", format: "date-time", nullable: true },
            signedAt: { type: "string", format: "date-time", nullable: true },
            signatureUrl: { type: "string", nullable: true },
            pdfUrl: { type: "string", nullable: true },
            sentAt: { type: "string", format: "date-time", nullable: true },
            createdAt: { type: "string", format: "date-time" },
            updatedAt: { type: "string", format: "date-time" },
            client: {
              type: "object",
              properties: {
                id: { type: "string", format: "uuid" },
                name: { type: "string" },
                email: { type: "string", format: "email" },
              },
            },
          },
        },

        CreateContractRequest: {
          type: "object",
          required: ["quoteId", "title"],
          properties: {
            quoteId: { type: "string", format: "uuid" },
            title: {
              type: "string",
              example: "Contrat développement site web",
            },
            content: {
              type: "string",
              example: "Ce contrat couvre le développement complet...",
            },
            terms: { type: "string", example: "Paiement en deux tranches" },
            startDate: {
              type: "string",
              format: "date",
              example: "2025-04-01",
            },
            endDate: { type: "string", format: "date", example: "2025-06-30" },
          },
        },

        UpdateContractRequest: {
          type: "object",
          properties: {
            title: { type: "string" },
            content: { type: "string" },
            terms: { type: "string" },
            startDate: { type: "string", format: "date" },
            endDate: { type: "string", format: "date" },
          },
        },

        UpdateContractStatusRequest: {
          type: "object",
          required: ["status"],
          properties: {
            status: {
              type: "string",
              enum: ["SENT", "SIGNED", "CANCELLED"],
            },
          },
        },

        ContractListResponse: {
          type: "object",
          properties: {
            data: {
              type: "array",
              items: { $ref: "#/components/schemas/ContractResponse" },
            },
            total: { type: "integer", example: 10 },
          },
        },

        // ============================================
        // INVOICE SCHEMAS
        // ============================================

        InvoiceLineItemResponse: {
          type: "object",
          properties: {
            id: { type: "string", format: "uuid" },
            invoiceId: { type: "string", format: "uuid" },
            quoteLineId: { type: "string", format: "uuid", nullable: true },
            description: { type: "string" },
            quantity: { type: "number" },
            unit: { type: "string", nullable: true },
            unitPrice: { type: "number" },
            taxRate: { type: "number", nullable: true },
            taxAmount: { type: "number", nullable: true },
            taxLabel: { type: "string", nullable: true },
            total: { type: "number" },
            position: { type: "integer" },
            createdAt: { type: "string", format: "date-time" },
          },
        },

        InvoiceResponse: {
          type: "object",
          properties: {
            id: { type: "string", format: "uuid" },
            userId: { type: "string", format: "uuid" },
            clientId: { type: "string", format: "uuid" },
            contractId: { type: "string", format: "uuid", nullable: true },
            quoteId: { type: "string", format: "uuid", nullable: true },
            invoiceNumber: { type: "string", example: "INV-2026-183793" },
            status: {
              type: "string",
              enum: [
                "DRAFT",
                "SENT",
                "PARTIALLY_PAID",
                "PAID",
                "OVERDUE",
                "CANCELLED",
              ],
            },
            subject: { type: "string", nullable: true },
            notes: { type: "string", nullable: true },
            terms: { type: "string", nullable: true },
            subtotal: { type: "number" },
            discountType: {
              type: "string",
              enum: ["PERCENT", "FIXED"],
              nullable: true,
            },
            discountValue: { type: "number" },
            discountAmount: { type: "number" },
            taxRate: { type: "number", nullable: true },
            taxAmount: { type: "number", nullable: true },
            taxLabel: { type: "string", nullable: true },
            total: { type: "number" },
            depositPercentage: { type: "number", example: 30 },
            depositAmount: { type: "number" },
            depositDueDate: {
              type: "string",
              format: "date-time",
              nullable: true,
            },
            depositPaidAt: {
              type: "string",
              format: "date-time",
              nullable: true,
            },
            depositStatus: { type: "string", enum: ["PENDING", "PAID"] },
            amountPaid: { type: "number" },
            amountDue: { type: "number" },
            currency: { type: "string", example: "XOF" },
            issueDate: { type: "string", format: "date-time" },
            dueDate: { type: "string", format: "date-time", nullable: true },
            sentAt: { type: "string", format: "date-time", nullable: true },
            paidAt: { type: "string", format: "date-time", nullable: true },
            pdfUrl: { type: "string", nullable: true },
            createdAt: { type: "string", format: "date-time" },
            updatedAt: { type: "string", format: "date-time" },
            client: {
              type: "object",
              properties: {
                id: { type: "string", format: "uuid" },
                name: { type: "string" },
                email: { type: "string", format: "email" },
              },
            },
            contract: {
              type: "object",
              nullable: true,
              properties: {
                id: { type: "string", format: "uuid" },
                contractNumber: { type: "string" },
              },
            },
            quote: {
              type: "object",
              nullable: true,
              properties: {
                id: { type: "string", format: "uuid" },
                quoteNumber: { type: "string" },
              },
            },
            lineItems: {
              type: "array",
              items: { $ref: "#/components/schemas/InvoiceLineItemResponse" },
            },
          },
        },

        CreateInvoiceRequest: {
          type: "object",
          required: ["clientId", "currency", "lineItems"],
          properties: {
            clientId: { type: "string", format: "uuid" },
            contractId: { type: "string", format: "uuid" },
            quoteId: { type: "string", format: "uuid" },
            currency: { type: "string", example: "XOF" },
            subject: { type: "string", example: "Développement site web" },
            notes: { type: "string", example: "Paiement sous 30 jours" },
            terms: { type: "string", example: "50% à la commande" },
            taxRate: { type: "number", example: 18 },
            taxLabel: { type: "string", example: "TVA" },
            discountType: { type: "string", enum: ["PERCENT", "FIXED"] },
            discountValue: { type: "number", example: 10 },
            depositPercentage: { type: "number", example: 30 },
            dueDate: { type: "string", format: "date", example: "2026-04-15" },
            lineItems: {
              type: "array",
              items: {
                type: "object",
                required: ["description", "quantity", "unitPrice"],
                properties: {
                  description: { type: "string", example: "Design UI/UX" },
                  quantity: { type: "number", example: 1 },
                  unitPrice: { type: "number", example: 500000 },
                  unit: { type: "string", example: "forfait" },
                  taxRate: { type: "number", example: 18 },
                  taxLabel: { type: "string", example: "TVA" },
                  position: { type: "integer", example: 1 },
                },
              },
            },
          },
        },

        UpdateInvoiceRequest: {
          type: "object",
          properties: {
            currency: { type: "string" },
            subject: { type: "string" },
            notes: { type: "string" },
            terms: { type: "string" },
            taxRate: { type: "number" },
            taxLabel: { type: "string" },
            discountType: { type: "string", enum: ["PERCENT", "FIXED"] },
            discountValue: { type: "number" },
            depositPercentage: { type: "number" },
            dueDate: { type: "string", format: "date" },
            lineItems: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  description: { type: "string" },
                  quantity: { type: "number" },
                  unitPrice: { type: "number" },
                  unit: { type: "string" },
                  taxRate: { type: "number" },
                  taxLabel: { type: "string" },
                  position: { type: "integer" },
                },
              },
            },
          },
        },

        UpdateInvoiceStatusRequest: {
          type: "object",
          required: ["status"],
          properties: {
            status: {
              type: "string",
              enum: ["SENT", "PARTIALLY_PAID", "PAID", "OVERDUE", "CANCELLED"],
            },
          },
        },

        InvoiceListResponse: {
          type: "object",
          properties: {
            data: {
              type: "array",
              items: { $ref: "#/components/schemas/InvoiceResponse" },
            },
            total: { type: "integer", example: 10 },
          },
        },

        // ============================================
        // PAYMENT SCHEMAS
        // ============================================

        PaymentResponse: {
          type: "object",
          properties: {
            id: { type: "string", format: "uuid" },
            invoiceId: { type: "string", format: "uuid" },
            type: { type: "string", enum: ["DEPOSIT", "PAYMENT"] },
            amount: { type: "number", example: 350460 },
            currency: { type: "string", example: "XOF" },
            method: {
              type: "string",
              enum: [
                "BANK_TRANSFER",
                "MOBILE_MONEY",
                "CARD",
                "CHECK",
                "CASH",
                "OTHER",
              ],
              nullable: true,
            },
            reference: { type: "string", nullable: true },
            notes: { type: "string", nullable: true },
            paidAt: { type: "string", format: "date-time" },
            createdAt: { type: "string", format: "date-time" },
            invoice: {
              type: "object",
              properties: {
                id: { type: "string", format: "uuid" },
                invoiceNumber: { type: "string", example: "INV-2026-183793" },
              },
            },
          },
        },

        CreatePaymentRequest: {
          type: "object",
          required: ["invoiceId", "type", "currency", "amount", "paidAt"],
          properties: {
            invoiceId: { type: "string", format: "uuid" },
            type: { type: "string", enum: ["DEPOSIT", "PAYMENT"] },
            currency: { type: "string", example: "XOF" },
            amount: { type: "number", example: 350460 },
            method: {
              type: "string",
              enum: [
                "BANK_TRANSFER",
                "MOBILE_MONEY",
                "CARD",
                "CHECK",
                "CASH",
                "OTHER",
              ],
            },
            reference: { type: "string", example: "VIR-2026-001" },
            notes: { type: "string", example: "Acompte initial" },
            paidAt: {
              type: "string",
              format: "date-time",
              example: "2026-03-20T10:00:00Z",
            },
          },
        },

        PaymentListResponse: {
          type: "object",
          properties: {
            data: {
              type: "array",
              items: { $ref: "#/components/schemas/PaymentResponse" },
            },
            total: { type: "integer", example: 5 },
          },
        },

        // ============================================
        // RECEIPT SCHEMAS
        // ============================================

        ReceiptResponse: {
          type: "object",
          properties: {
            id: { type: "string", format: "uuid" },
            userId: { type: "string", format: "uuid" },
            clientId: { type: "string", format: "uuid" },
            invoiceId: { type: "string", format: "uuid" },
            receiptNumber: { type: "string", example: "REC-2026-847392" },
            total: { type: "number", example: 1168200 },
            currency: { type: "string", example: "XOF" },
            issuedAt: { type: "string", format: "date-time" },
            pdfUrl: { type: "string", nullable: true },
            createdAt: { type: "string", format: "date-time" },
            client: {
              type: "object",
              properties: {
                id: { type: "string", format: "uuid" },
                name: { type: "string" },
                email: { type: "string", format: "email" },
              },
            },
            invoice: {
              type: "object",
              properties: {
                id: { type: "string", format: "uuid" },
                invoiceNumber: { type: "string", example: "INV-2026-183793" },
              },
            },
          },
        },

        ReceiptListResponse: {
          type: "object",
          properties: {
            data: {
              type: "array",
              items: { $ref: "#/components/schemas/ReceiptResponse" },
            },
            total: { type: "integer", example: 5 },
          },
        },

        // ============================================
        // AUDIT SCHEMAS
        // ============================================

        AuditResponse: {
          type: "object",
          properties: {
            id: { type: "string", format: "uuid" },
            userId: { type: "string", format: "uuid", nullable: true },
            entityType: {
              type: "string",
              enum: [
                "USER",
                "CLIENT",
                "QUOTE",
                "CONTRACT",
                "INVOICE",
                "PAYMENT",
                "RECEIPT",
              ],
            },
            entityId: { type: "string", format: "uuid" },
            action: {
              type: "string",
              enum: [
                "CREATED",
                "UPDATED",
                "STATUS_CHANGED",
                "PDF_GENERATED",
                "SENT",
                "SIGNED",
                "DELETED",
              ],
            },
            oldData: { type: "object", nullable: true },
            newData: { type: "object", nullable: true },
            ipAddress: { type: "string", nullable: true },
            createdAt: { type: "string", format: "date-time" },
            user: {
              type: "object",
              nullable: true,
              properties: {
                id: { type: "string", format: "uuid" },
                firstName: { type: "string" },
                lastName: { type: "string" },
              },
            },
          },
        },

        AuditListResponse: {
          type: "object",
          properties: {
            data: {
              type: "array",
              items: { $ref: "#/components/schemas/AuditResponse" },
            },
            total: { type: "integer", example: 10 },
          },
        },
      },
    },
    paths: {
      // ============================================
      // AUTH PATHS
      // ============================================

      "/auth/register": {
        post: {
          tags: ["Auth"],
          summary: "Register a new user",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/RegisterRequest" },
              },
            },
          },
          responses: {
            201: {
              description: "User registered successfully",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/AuthResponse" },
                },
              },
            },
            400: {
              description: "Validation failed",
              content: {
                "application/json": {
                  schema: {
                    $ref: "#/components/schemas/ValidationErrorResponse",
                  },
                },
              },
            },
            409: {
              description: "Email already exists",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
          },
        },
      },

      "/auth/login": {
        post: {
          tags: ["Auth"],
          summary: "Login",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/LoginRequest" },
              },
            },
          },
          responses: {
            200: {
              description: "Login successful",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/AuthResponse" },
                },
              },
            },
            401: {
              description: "Invalid email or password",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
          },
        },
      },

      "/auth/refresh": {
        post: {
          tags: ["Auth"],
          summary: "Refresh access token",
          responses: {
            200: {
              description: "Token refreshed successfully",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      accessToken: { type: "string" },
                    },
                  },
                },
              },
            },
            401: {
              description: "Invalid or expired refresh token",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
          },
        },
      },

      "/auth/logout": {
        post: {
          tags: ["Auth"],
          summary: "Logout",
          security: [{ BearerAuth: [] }],
          responses: {
            200: {
              description: "Logged out successfully",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      message: {
                        type: "string",
                        example: "Logged out successfully",
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },

      "/auth/me": {
        get: {
          tags: ["Auth"],
          summary: "Get current user",
          security: [{ BearerAuth: [] }],
          responses: {
            200: {
              description: "Current user",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      user: { $ref: "#/components/schemas/AuthUser" },
                    },
                  },
                },
              },
            },
            401: {
              description: "Unauthorized",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
          },
        },
        patch: {
          tags: ["Auth"],
          summary: "Update profile",
          security: [{ BearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/UpdateProfileRequest" },
              },
            },
          },
          responses: {
            200: {
              description: "Profile updated successfully",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      user: { $ref: "#/components/schemas/AuthUser" },
                    },
                  },
                },
              },
            },
            401: {
              description: "Unauthorized",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
          },
        },
      },

      "/auth/me/password": {
        patch: {
          tags: ["Auth"],
          summary: "Change password",
          security: [{ BearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ChangePasswordRequest" },
              },
            },
          },
          responses: {
            200: {
              description: "Password changed successfully",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      message: {
                        type: "string",
                        example: "Password changed successfully",
                      },
                    },
                  },
                },
              },
            },
            401: {
              description: "Unauthorized",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
          },
        },
      },

      "/auth/forgot-password": {
        post: {
          tags: ["Auth"],
          summary: "Forgot password",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ForgotPasswordRequest" },
              },
            },
          },
          responses: {
            200: {
              description: "Reset link sent if email exists",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      message: {
                        type: "string",
                        example:
                          "If this email exists, a reset link has been sent",
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },

      "/auth/reset-password": {
        post: {
          tags: ["Auth"],
          summary: "Reset password",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ResetPasswordRequest" },
              },
            },
          },
          responses: {
            200: {
              description: "Password reset successfully",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      message: {
                        type: "string",
                        example: "Password reset successfully",
                      },
                    },
                  },
                },
              },
            },
            401: {
              description: "Invalid or expired token",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
          },
        },
      },

      "/auth/upload-logo": {
        post: {
          tags: ["Auth"],
          summary: "Upload logo without authentication (for register)",
          requestBody: {
            required: true,
            content: {
              "multipart/form-data": {
                schema: {
                  type: "object",
                  properties: {
                    logo: { type: "string", format: "binary" },
                  },
                },
              },
            },
          },
          responses: {
            200: {
              description: "Logo uploaded successfully",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      logoUrl: {
                        type: "string",
                        example: "https://res.cloudinary.com/...",
                      },
                    },
                  },
                },
              },
            },
            400: {
              description: "No file uploaded or invalid format",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
          },
        },
      },

      "/auth/me/logo": {
        post: {
          tags: ["Auth"],
          summary: "Upload logo for authenticated user",
          security: [{ BearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              "multipart/form-data": {
                schema: {
                  type: "object",
                  properties: {
                    logo: { type: "string", format: "binary" },
                  },
                },
              },
            },
          },
          responses: {
            200: {
              description: "Logo uploaded successfully",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      user: { $ref: "#/components/schemas/AuthUser" },
                    },
                  },
                },
              },
            },
            400: {
              description: "No file uploaded or invalid format",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
            401: {
              description: "Unauthorized",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
          },
        },
      },

      // ============================================
      // CLIENT PATHS
      // ============================================

      "/clients": {
        post: {
          tags: ["Clients"],
          summary: "Create a new client",
          security: [{ BearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/CreateClientRequest" },
              },
            },
          },
          responses: {
            201: {
              description: "Client created successfully",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ClientResponse" },
                },
              },
            },
            400: {
              description: "Validation failed",
              content: {
                "application/json": {
                  schema: {
                    $ref: "#/components/schemas/ValidationErrorResponse",
                  },
                },
              },
            },
            401: {
              description: "Unauthorized",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
            409: {
              description: "Client with this email already exists",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
          },
        },
        get: {
          tags: ["Clients"],
          summary: "Get all clients",
          security: [{ BearerAuth: [] }],
          parameters: [
            {
              name: "page",
              in: "query",
              description: "Page number",
              schema: { type: "integer", default: 1 },
            },
            {
              name: "limit",
              in: "query",
              description: "Items per page",
              schema: { type: "integer", default: 10 },
            },
            {
              name: "search",
              in: "query",
              description: "Search by name, email or company",
              schema: { type: "string" },
            },
          ],
          responses: {
            200: {
              description: "List of clients",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ClientListResponse" },
                },
              },
            },
            401: {
              description: "Unauthorized",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
          },
        },
      },

      "/clients/{id}": {
        get: {
          tags: ["Clients"],
          summary: "Get client by ID",
          security: [{ BearerAuth: [] }],
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              description: "Client ID",
              schema: { type: "string", format: "uuid" },
            },
          ],
          responses: {
            200: {
              description: "Client found",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ClientResponse" },
                },
              },
            },
            401: {
              description: "Unauthorized",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
            404: {
              description: "Client not found",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
          },
        },
        patch: {
          tags: ["Clients"],
          summary: "Update client",
          security: [{ BearerAuth: [] }],
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              description: "Client ID",
              schema: { type: "string", format: "uuid" },
            },
          ],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/UpdateClientRequest" },
              },
            },
          },
          responses: {
            200: {
              description: "Client updated successfully",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ClientResponse" },
                },
              },
            },
            401: {
              description: "Unauthorized",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
            404: {
              description: "Client not found",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
            409: {
              description: "Email already exists",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
          },
        },
        delete: {
          tags: ["Clients"],
          summary: "Delete client",
          security: [{ BearerAuth: [] }],
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              description: "Client ID",
              schema: { type: "string", format: "uuid" },
            },
          ],
          responses: {
            200: {
              description: "Client deleted successfully",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      message: {
                        type: "string",
                        example: "Client deleted successfully",
                      },
                    },
                  },
                },
              },
            },
            401: {
              description: "Unauthorized",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
            404: {
              description: "Client not found",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
          },
        },
      },

      // ============================================
      // QUOTE PATHS
      // ============================================

      "/quotes": {
        post: {
          tags: ["Quotes"],
          summary: "Create a new quote",
          security: [{ BearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/CreateQuoteRequest" },
              },
            },
          },
          responses: {
            201: {
              description: "Quote created successfully",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/QuoteResponse" },
                },
              },
            },
            400: {
              description: "Validation failed",
              content: {
                "application/json": {
                  schema: {
                    $ref: "#/components/schemas/ValidationErrorResponse",
                  },
                },
              },
            },
            401: {
              description: "Unauthorized",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
            404: {
              description: "Client not found",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
          },
        },
        get: {
          tags: ["Quotes"],
          summary: "Get all quotes",
          security: [{ BearerAuth: [] }],
          parameters: [
            {
              name: "page",
              in: "query",
              schema: { type: "integer", default: 1 },
            },
            {
              name: "limit",
              in: "query",
              schema: { type: "integer", default: 10 },
            },
            { name: "search", in: "query", schema: { type: "string" } },
            {
              name: "status",
              in: "query",
              schema: {
                type: "string",
                enum: [
                  "DRAFT",
                  "SENT",
                  "ACCEPTED",
                  "REJECTED",
                  "EXPIRED",
                  "CANCELLED",
                ],
              },
            },
          ],
          responses: {
            200: {
              description: "List of quotes",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/QuoteListResponse" },
                },
              },
            },
            401: {
              description: "Unauthorized",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
          },
        },
      },

      "/quotes/{id}": {
        get: {
          tags: ["Quotes"],
          summary: "Get quote by ID",
          security: [{ BearerAuth: [] }],
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              schema: { type: "string", format: "uuid" },
            },
          ],
          responses: {
            200: {
              description: "Quote found",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/QuoteResponse" },
                },
              },
            },
            401: {
              description: "Unauthorized",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
            404: {
              description: "Quote not found",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
          },
        },
        patch: {
          tags: ["Quotes"],
          summary: "Update quote",
          security: [{ BearerAuth: [] }],
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              schema: { type: "string", format: "uuid" },
            },
          ],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/UpdateQuoteRequest" },
              },
            },
          },
          responses: {
            200: {
              description: "Quote updated successfully",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/QuoteResponse" },
                },
              },
            },
            400: {
              description: "Only DRAFT quotes can be updated",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
            401: {
              description: "Unauthorized",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
            404: {
              description: "Quote not found",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
          },
        },
        delete: {
          tags: ["Quotes"],
          summary: "Delete quote",
          security: [{ BearerAuth: [] }],
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              schema: { type: "string", format: "uuid" },
            },
          ],
          responses: {
            200: {
              description: "Quote deleted successfully",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      message: {
                        type: "string",
                        example: "Quote deleted successfully",
                      },
                    },
                  },
                },
              },
            },
            400: {
              description: "Only DRAFT or CANCELLED quotes can be deleted",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
            401: {
              description: "Unauthorized",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
            404: {
              description: "Quote not found",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
          },
        },
      },

      "/quotes/{id}/status": {
        patch: {
          tags: ["Quotes"],
          summary: "Update quote status",
          security: [{ BearerAuth: [] }],
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              schema: { type: "string", format: "uuid" },
            },
          ],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/UpdateQuoteStatusRequest",
                },
              },
            },
          },
          responses: {
            200: {
              description: "Quote status updated successfully",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/QuoteResponse" },
                },
              },
            },
            400: {
              description: "Invalid status transition",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
            401: {
              description: "Unauthorized",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
            404: {
              description: "Quote not found",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
          },
        },
      },

      "/quotes/{id}/pdf": {
        get: {
          tags: ["Quotes"],
          summary: "Generate quote PDF",
          security: [{ BearerAuth: [] }],
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              description: "Quote ID",
              schema: { type: "string", format: "uuid" },
            },
          ],
          responses: {
            200: {
              description: "PDF generated successfully",
              content: {
                "application/pdf": {
                  schema: { type: "string", format: "binary" },
                },
              },
            },
            401: {
              description: "Unauthorized",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
            404: {
              description: "Quote not found",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
          },
        },
      },

      // ============================================
      // CONTRACT PATHS
      // ============================================

      "/contracts": {
        post: {
          tags: ["Contracts"],
          summary: "Create a new contract from an accepted quote",
          security: [{ BearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/CreateContractRequest" },
              },
            },
          },
          responses: {
            201: {
              description: "Contract created successfully",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ContractResponse" },
                },
              },
            },
            400: {
              description: "Quote is not ACCEPTED or already has a contract",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
            401: {
              description: "Unauthorized",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
            404: {
              description: "Quote not found",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
            409: {
              description: "A contract already exists for this quote",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
          },
        },
        get: {
          tags: ["Contracts"],
          summary: "Get all contracts",
          security: [{ BearerAuth: [] }],
          parameters: [
            {
              name: "page",
              in: "query",
              schema: { type: "integer", default: 1 },
            },
            {
              name: "limit",
              in: "query",
              schema: { type: "integer", default: 10 },
            },
            { name: "search", in: "query", schema: { type: "string" } },
            {
              name: "status",
              in: "query",
              schema: {
                type: "string",
                enum: ["DRAFT", "SENT", "SIGNED", "CANCELLED"],
              },
            },
          ],
          responses: {
            200: {
              description: "List of contracts",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ContractListResponse" },
                },
              },
            },
            401: {
              description: "Unauthorized",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
          },
        },
      },

      "/contracts/{id}": {
        get: {
          tags: ["Contracts"],
          summary: "Get contract by ID",
          security: [{ BearerAuth: [] }],
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              schema: { type: "string", format: "uuid" },
            },
          ],
          responses: {
            200: {
              description: "Contract found",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ContractResponse" },
                },
              },
            },
            401: {
              description: "Unauthorized",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
            404: {
              description: "Contract not found",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
          },
        },
        patch: {
          tags: ["Contracts"],
          summary: "Update contract",
          security: [{ BearerAuth: [] }],
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              schema: { type: "string", format: "uuid" },
            },
          ],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/UpdateContractRequest" },
              },
            },
          },
          responses: {
            200: {
              description: "Contract updated successfully",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ContractResponse" },
                },
              },
            },
            400: {
              description: "Only DRAFT contracts can be updated",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
            401: {
              description: "Unauthorized",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
            404: {
              description: "Contract not found",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
          },
        },
        delete: {
          tags: ["Contracts"],
          summary: "Delete contract",
          security: [{ BearerAuth: [] }],
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              schema: { type: "string", format: "uuid" },
            },
          ],
          responses: {
            200: {
              description: "Contract deleted successfully",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      message: {
                        type: "string",
                        example: "Contract deleted successfully",
                      },
                    },
                  },
                },
              },
            },
            400: {
              description: "Only DRAFT or CANCELLED contracts can be deleted",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
            401: {
              description: "Unauthorized",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
            404: {
              description: "Contract not found",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
          },
        },
      },

      "/contracts/{id}/status": {
        patch: {
          tags: ["Contracts"],
          summary: "Update contract status",
          security: [{ BearerAuth: [] }],
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              schema: { type: "string", format: "uuid" },
            },
          ],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/UpdateContractStatusRequest",
                },
              },
            },
          },
          responses: {
            200: {
              description: "Contract status updated successfully",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ContractResponse" },
                },
              },
            },
            400: {
              description: "Invalid status transition",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
            401: {
              description: "Unauthorized",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
            404: {
              description: "Contract not found",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
          },
        },
      },

      "/contracts/{id}/pdf": {
        get: {
          tags: ["Contracts"],
          summary: "Generate contract PDF",
          security: [{ BearerAuth: [] }],
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              description: "Contract ID",
              schema: { type: "string", format: "uuid" },
            },
          ],
          responses: {
            200: {
              description: "PDF generated successfully",
              content: {
                "application/pdf": {
                  schema: { type: "string", format: "binary" },
                },
              },
            },
            401: {
              description: "Unauthorized",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
            404: {
              description: "Contract not found",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
          },
        },
      },

      // ============================================
      // INVOICE PATHS
      // ============================================

      "/invoices": {
        post: {
          tags: ["Invoices"],
          summary: "Create a new invoice",
          security: [{ BearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/CreateInvoiceRequest" },
              },
            },
          },
          responses: {
            201: {
              description: "Invoice created successfully",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/InvoiceResponse" },
                },
              },
            },
            400: {
              description: "Validation failed",
              content: {
                "application/json": {
                  schema: {
                    $ref: "#/components/schemas/ValidationErrorResponse",
                  },
                },
              },
            },
            401: {
              description: "Unauthorized",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
            404: {
              description: "Client not found",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
          },
        },
        get: {
          tags: ["Invoices"],
          summary: "Get all invoices",
          security: [{ BearerAuth: [] }],
          parameters: [
            {
              name: "page",
              in: "query",
              schema: { type: "integer", default: 1 },
            },
            {
              name: "limit",
              in: "query",
              schema: { type: "integer", default: 10 },
            },
            { name: "search", in: "query", schema: { type: "string" } },
            {
              name: "status",
              in: "query",
              schema: {
                type: "string",
                enum: [
                  "DRAFT",
                  "SENT",
                  "PARTIALLY_PAID",
                  "PAID",
                  "OVERDUE",
                  "CANCELLED",
                ],
              },
            },
          ],
          responses: {
            200: {
              description: "List of invoices",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/InvoiceListResponse" },
                },
              },
            },
            401: {
              description: "Unauthorized",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
          },
        },
      },

      "/invoices/{id}": {
        get: {
          tags: ["Invoices"],
          summary: "Get invoice by ID",
          security: [{ BearerAuth: [] }],
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              schema: { type: "string", format: "uuid" },
            },
          ],
          responses: {
            200: {
              description: "Invoice found",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/InvoiceResponse" },
                },
              },
            },
            401: {
              description: "Unauthorized",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
            404: {
              description: "Invoice not found",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
          },
        },
        patch: {
          tags: ["Invoices"],
          summary: "Update invoice",
          security: [{ BearerAuth: [] }],
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              schema: { type: "string", format: "uuid" },
            },
          ],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/UpdateInvoiceRequest" },
              },
            },
          },
          responses: {
            200: {
              description: "Invoice updated successfully",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/InvoiceResponse" },
                },
              },
            },
            400: {
              description: "Only DRAFT invoices can be updated",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
            401: {
              description: "Unauthorized",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
            404: {
              description: "Invoice not found",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
          },
        },
        delete: {
          tags: ["Invoices"],
          summary: "Delete invoice",
          security: [{ BearerAuth: [] }],
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              schema: { type: "string", format: "uuid" },
            },
          ],
          responses: {
            200: {
              description: "Invoice deleted successfully",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      message: {
                        type: "string",
                        example: "Invoice deleted successfully",
                      },
                    },
                  },
                },
              },
            },
            400: {
              description: "Only DRAFT or CANCELLED invoices can be deleted",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
            401: {
              description: "Unauthorized",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
            404: {
              description: "Invoice not found",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
          },
        },
      },

      "/invoices/{id}/status": {
        patch: {
          tags: ["Invoices"],
          summary: "Update invoice status",
          security: [{ BearerAuth: [] }],
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              schema: { type: "string", format: "uuid" },
            },
          ],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  $ref: "#/components/schemas/UpdateInvoiceStatusRequest",
                },
              },
            },
          },
          responses: {
            200: {
              description: "Invoice status updated successfully",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/InvoiceResponse" },
                },
              },
            },
            400: {
              description: "Invalid status transition",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
            401: {
              description: "Unauthorized",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
            404: {
              description: "Invoice not found",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
          },
        },
      },

      "/invoices/{id}/pdf": {
        get: {
          tags: ["Invoices"],
          summary: "Generate invoice PDF",
          security: [{ BearerAuth: [] }],
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              description: "Invoice ID",
              schema: { type: "string", format: "uuid" },
            },
          ],
          responses: {
            200: {
              description: "PDF generated successfully",
              content: {
                "application/pdf": {
                  schema: { type: "string", format: "binary" },
                },
              },
            },
            401: {
              description: "Unauthorized",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
            404: {
              description: "Invoice not found",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
          },
        },
      },

      // ============================================
      // PAYMENT PATHS
      // ============================================

      "/invoices/{invoiceId}/payments": {
        post: {
          tags: ["Payments"],
          summary: "Create a payment for an invoice",
          security: [{ BearerAuth: [] }],
          parameters: [
            {
              name: "invoiceId",
              in: "path",
              required: true,
              description: "Invoice ID",
              schema: { type: "string", format: "uuid" },
            },
          ],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/CreatePaymentRequest" },
              },
            },
          },
          responses: {
            201: {
              description: "Payment created successfully",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/PaymentResponse" },
                },
              },
            },
            400: {
              description:
                "Invalid payment (already paid, amount exceeds due...)",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
            401: {
              description: "Unauthorized",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
            404: {
              description: "Invoice not found",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
          },
        },
        get: {
          tags: ["Payments"],
          summary: "Get all payments for an invoice",
          security: [{ BearerAuth: [] }],
          parameters: [
            {
              name: "invoiceId",
              in: "path",
              required: true,
              description: "Invoice ID",
              schema: { type: "string", format: "uuid" },
            },
            {
              name: "page",
              in: "query",
              schema: { type: "integer", default: 1 },
            },
            {
              name: "limit",
              in: "query",
              schema: { type: "integer", default: 10 },
            },
            { name: "search", in: "query", schema: { type: "string" } },
            {
              name: "method",
              in: "query",
              description: "Filter by payment method",
              schema: {
                type: "string",
                enum: [
                  "BANK_TRANSFER",
                  "MOBILE_MONEY",
                  "CARD",
                  "CHECK",
                  "CASH",
                  "OTHER",
                ],
              },
            },
          ],
          responses: {
            200: {
              description: "List of payments",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/PaymentListResponse" },
                },
              },
            },
            401: {
              description: "Unauthorized",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
            404: {
              description: "Invoice not found",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
          },
        },
      },

      "/invoices/{invoiceId}/payments/{id}": {
        get: {
          tags: ["Payments"],
          summary: "Get payment by ID",
          security: [{ BearerAuth: [] }],
          parameters: [
            {
              name: "invoiceId",
              in: "path",
              required: true,
              description: "Invoice ID",
              schema: { type: "string", format: "uuid" },
            },
            {
              name: "id",
              in: "path",
              required: true,
              description: "Payment ID",
              schema: { type: "string", format: "uuid" },
            },
          ],
          responses: {
            200: {
              description: "Payment found",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/PaymentResponse" },
                },
              },
            },
            401: {
              description: "Unauthorized",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
            404: {
              description: "Payment not found",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
          },
        },
        delete: {
          tags: ["Payments"],
          summary: "Delete payment",
          security: [{ BearerAuth: [] }],
          parameters: [
            {
              name: "invoiceId",
              in: "path",
              required: true,
              description: "Invoice ID",
              schema: { type: "string", format: "uuid" },
            },
            {
              name: "id",
              in: "path",
              required: true,
              description: "Payment ID",
              schema: { type: "string", format: "uuid" },
            },
          ],
          responses: {
            200: {
              description: "Payment deleted successfully",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      message: {
                        type: "string",
                        example: "Payment deleted successfully",
                      },
                    },
                  },
                },
              },
            },
            401: {
              description: "Unauthorized",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
            404: {
              description: "Payment not found",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
          },
        },
      },

      // ============================================
      // RECEIPT PATHS
      // ============================================

      "/receipts": {
        get: {
          tags: ["Receipts"],
          summary: "Get all receipts",
          security: [{ BearerAuth: [] }],
          parameters: [
            {
              name: "page",
              in: "query",
              schema: { type: "integer", default: 1 },
            },
            {
              name: "limit",
              in: "query",
              schema: { type: "integer", default: 10 },
            },
            {
              name: "search",
              in: "query",
              description: "Search by receipt number or client name",
              schema: { type: "string" },
            },
          ],
          responses: {
            200: {
              description: "List of receipts",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ReceiptListResponse" },
                },
              },
            },
            401: {
              description: "Unauthorized",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
          },
        },
      },

      "/receipts/{id}": {
        get: {
          tags: ["Receipts"],
          summary: "Get receipt by ID",
          security: [{ BearerAuth: [] }],
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              description: "Receipt ID",
              schema: { type: "string", format: "uuid" },
            },
          ],
          responses: {
            200: {
              description: "Receipt found",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ReceiptResponse" },
                },
              },
            },
            401: {
              description: "Unauthorized",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
            404: {
              description: "Receipt not found",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
          },
        },
      },

      "/receipts/{id}/pdf": {
        get: {
          tags: ["Receipts"],
          summary: "Generate receipt PDF",
          security: [{ BearerAuth: [] }],
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              description: "Receipt ID",
              schema: { type: "string", format: "uuid" },
            },
          ],
          responses: {
            200: {
              description: "PDF generated successfully",
              content: {
                "application/pdf": {
                  schema: { type: "string", format: "binary" },
                },
              },
            },
            401: {
              description: "Unauthorized",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
            404: {
              description: "Receipt not found",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
          },
        },
      },

      // ============================================
      // AUDIT PATHS
      // ============================================

      "/audit-logs": {
        get: {
          tags: ["Audit"],
          summary: "Get all audit logs",
          security: [{ BearerAuth: [] }],
          parameters: [
            {
              name: "page",
              in: "query",
              schema: { type: "integer", default: 1 },
            },
            {
              name: "limit",
              in: "query",
              schema: { type: "integer", default: 10 },
            },
            {
              name: "entityType",
              in: "query",
              description: "Filter by entity type",
              schema: {
                type: "string",
                enum: [
                  "USER",
                  "CLIENT",
                  "QUOTE",
                  "CONTRACT",
                  "INVOICE",
                  "PAYMENT",
                  "RECEIPT",
                ],
              },
            },
          ],
          responses: {
            200: {
              description: "List of audit logs",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/AuditListResponse" },
                },
              },
            },
            401: {
              description: "Unauthorized",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
          },
        },
      },

      "/audit-logs/{entityId}": {
        get: {
          tags: ["Audit"],
          summary: "Get audit logs by entity ID",
          security: [{ BearerAuth: [] }],
          parameters: [
            {
              name: "entityId",
              in: "path",
              required: true,
              description: "Entity ID",
              schema: { type: "string", format: "uuid" },
            },
            {
              name: "page",
              in: "query",
              schema: { type: "integer", default: 1 },
            },
            {
              name: "limit",
              in: "query",
              schema: { type: "integer", default: 10 },
            },
          ],
          responses: {
            200: {
              description: "Audit logs for entity",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/AuditListResponse" },
                },
              },
            },
            401: {
              description: "Unauthorized",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/ErrorResponse" },
                },
              },
            },
          },
        },
      },
    },
  },
  apis: [],
};

export const swaggerSpec = swaggerJsdoc(options);
