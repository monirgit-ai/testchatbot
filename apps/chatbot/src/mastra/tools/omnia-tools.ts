import { createTool } from '@mastra/core/tools';
import { z } from 'zod';
import { db } from '@repo/database';

// Business Areas Metadata (static, not in DB)
const BUSINESS_AREAS_META: Record<string, { name: string; description: string; typicalServices: string[] }> = {
  consulting: {
    name: 'Consulting',
    description: 'Strategische Unternehmensberatung',
    typicalServices: ['Geschäftsstrategie', 'Prozessoptimierung', 'Change Management'],
  },
  finance: {
    name: 'Finance',
    description: 'Finanzmanagement & Controlling',
    typicalServices: ['Buchhaltung', 'Finanzplanung', 'Liquiditätsmanagement'],
  },
  insurance: {
    name: 'Insurance',
    description: 'Versicherungslösungen für Unternehmen',
    typicalServices: ['Betriebshaftpflicht', 'Cyberversicherung', 'D&O-Versicherung'],
  },
  marketing: {
    name: 'Marketing',
    description: 'Marketing & Kampagnen',
    typicalServices: ['Social Media', 'Content Marketing', 'Werbekampagnen'],
  },
  energy: {
    name: 'Energy',
    description: 'Strom & Energiemanagement',
    typicalServices: ['Stromtarifvergleich', 'Energieoptimierung', 'Nachhaltigkeitsberatung'],
  },
  design: {
    name: 'Design',
    description: 'Grafik & Corporate Design',
    typicalServices: ['Logo-Design', 'Branding', 'Printmedien'],
  },
  webdesign: {
    name: 'Webdesign',
    description: 'Webentwicklung & UX/UI',
    typicalServices: ['Website-Erstellung', 'E-Commerce', 'App-Entwicklung'],
  },
  sales: {
    name: 'Sales',
    description: 'Vertrieb & Lead-Generierung',
    typicalServices: ['Sales Funnels', 'CRM-Optimierung', 'Vertriebsschulungen'],
  },
  systems: {
    name: 'Systems',
    description: 'IT-Systeme & Infrastruktur',
    typicalServices: ['IT-Beratung', 'Systemintegration', 'Support'],
  },
  hosting: {
    name: 'Business Hosting',
    description: 'Server & Cloud-Lösungen',
    typicalServices: ['Cloud-Migration', 'Managed Hosting', 'Backup-Lösungen'],
  },
  realestate: {
    name: 'Real Estate',
    description: 'Immobilien & Standortsuche',
    typicalServices: ['Bürosuche', 'Mietverhandlungen', 'Standortanalyse'],
  },
  copywriting: {
    name: 'Copywriting',
    description: 'Texte & Content-Erstellung',
    typicalServices: ['Werbetexte', 'SEO-Content', 'Übersetzungen'],
  },
};

// Tool: Get Business Areas with Partners from DB
export const getBusinessAreasTool = createTool({
  id: 'get-business-areas',
  description: 'Holt Informationen zu allen 12 Geschäftsbereichen der 360° Business Plattform mit den verfügbaren Partnern',
  inputSchema: z.object({
    businessAreaKey: z.string().optional().describe('Optional: Schlüssel eines bestimmten Bereichs (z.B. "energy", "marketing")'),
  }),
  outputSchema: z.array(z.object({
    key: z.string(),
    name: z.string(),
    description: z.string(),
    typicalServices: z.array(z.string()),
    partner: z.object({
      id: z.string(),
      name: z.string(),
      role: z.string().nullable(),
      email: z.string(),
    }).nullable(),
  })),
  execute: async ({ context }) => {
    // Get all partners grouped by business area
    const partners = await db.partnerProfile.findMany({
      where: context.businessAreaKey ? { businessArea: context.businessAreaKey } : undefined,
      include: {
        user: {
          select: {
            name: true,
            email: true,
          },
        },
      },
    });

    // Build response with metadata
    const areasToReturn = context.businessAreaKey
      ? [context.businessAreaKey]
      : Object.keys(BUSINESS_AREAS_META);

    return areasToReturn.map(key => {
      const meta = BUSINESS_AREAS_META[key];
      const partner = partners.find(p => p.businessArea === key);

      return {
        key,
        name: meta?.name ?? key,
        description: meta?.description ?? '',
        typicalServices: meta?.typicalServices ?? [],
        partner: partner ? {
          id: partner.id,
          name: partner.user.name ?? 'Unbekannt',
          role: partner.role,
          email: partner.user.email,
        } : null,
      };
    });
  },
});

// Tool: Get Customer Projects from DB
export const getCustomerProjectsTool = createTool({
  id: 'get-customer-projects',
  description: 'Holt alle Projekte eines Kunden. Kann nach Geschäftsbereich oder Status gefiltert werden.',
  inputSchema: z.object({
    businessArea: z.string().optional().describe('Optional: Filtern nach Geschäftsbereich (z.B. "energy")'),
    status: z.enum(['pending', 'active', 'completed']).optional().describe('Optional: Filtern nach Status'),
  }),
  outputSchema: z.array(z.object({
    id: z.string(),
    title: z.string(),
    description: z.string().nullable(),
    businessArea: z.string(),
    status: z.string(),
    progress: z.number(),
    partnerName: z.string(),
    partnerRole: z.string().nullable(),
  })),
  execute: async ({ context, runtimeContext }) => {
    const userId = runtimeContext?.get('resourceId') as string | undefined;

    if (!userId) {
      return [];
    }

    // Find customer profile
    const customerProfile = await db.customerProfile.findUnique({
      where: { userId },
    });

    if (!customerProfile) {
      return [];
    }

    // Build query filters
    const whereClause: {
      customerId: string;
      status?: string;
      partner?: { businessArea: string };
    } = {
      customerId: customerProfile.id,
    };

    if (context.status) {
      whereClause.status = context.status;
    }

    if (context.businessArea) {
      whereClause.partner = { businessArea: context.businessArea };
    }

    const projects = await db.project.findMany({
      where: whereClause,
      include: {
        partner: {
          include: {
            user: {
              select: { name: true },
            },
          },
        },
      },
    });

    return projects.map(project => ({
      id: project.id,
      title: project.title,
      description: project.description,
      businessArea: project.partner.businessArea,
      status: project.status,
      progress: project.progress,
      partnerName: project.partner.user.name ?? 'Unbekannt',
      partnerRole: project.partner.role,
    }));
  },
});

// Tool: Get Customer's Assigned Partner for Business Area
export const getCustomerPartnerTool = createTool({
  id: 'get-customer-partner',
  description: 'Holt den zugewiesenen Partner/Experten für einen bestimmten Geschäftsbereich des Kunden',
  inputSchema: z.object({
    businessArea: z.string().describe('Geschäftsbereich (z.B. "webdesign", "energy")'),
  }),
  outputSchema: z.object({
    businessArea: z.string(),
    businessAreaName: z.string(),
    hasPartner: z.boolean(),
    partner: z.object({
      id: z.string(),
      name: z.string(),
      role: z.string().nullable(),
      email: z.string(),
    }).nullable(),
  }),
  execute: async ({ context, runtimeContext }) => {
    const userId = runtimeContext?.get('resourceId') as string | undefined;
    const meta = BUSINESS_AREAS_META[context.businessArea];

    if (!userId) {
      return {
        businessArea: context.businessArea,
        businessAreaName: meta?.name ?? context.businessArea,
        hasPartner: false,
        partner: null,
      };
    }

    // Find customer profile
    const customerProfile = await db.customerProfile.findUnique({
      where: { userId },
    });

    if (!customerProfile) {
      return {
        businessArea: context.businessArea,
        businessAreaName: meta?.name ?? context.businessArea,
        hasPartner: false,
        partner: null,
      };
    }

    // Find assigned partner for this business area
    const assignment = await db.customerPartner.findFirst({
      where: {
        customerId: customerProfile.id,
        partner: {
          businessArea: context.businessArea,
        },
      },
      include: {
        partner: {
          include: {
            user: {
              select: {
                name: true,
                email: true,
              },
            },
          },
        },
      },
    });

    if (!assignment) {
      return {
        businessArea: context.businessArea,
        businessAreaName: meta?.name ?? context.businessArea,
        hasPartner: false,
        partner: null,
      };
    }

    return {
      businessArea: context.businessArea,
      businessAreaName: meta?.name ?? context.businessArea,
      hasPartner: true,
      partner: {
        id: assignment.partner.id,
        name: assignment.partner.user.name ?? 'Unbekannt',
        role: assignment.partner.role,
        email: assignment.partner.user.email,
      },
    };
  },
});

// Tool: Get Customer Offers (Mock - no Offer model in DB yet)
export const getCustomerOffersTool = createTool({
  id: 'get-customer-offers',
  description: 'Holt offene Angebote eines Kunden zum Vergleich (Demo-Daten)',
  inputSchema: z.object({
    status: z.enum(['PENDING', 'ACCEPTED', 'REJECTED', 'EXPIRED']).optional().describe('Optional: Filtern nach Status'),
  }),
  outputSchema: z.array(z.object({
    id: z.string(),
    title: z.string(),
    description: z.string().nullable(),
    price: z.number().nullable(),
    status: z.string(),
    projectTitle: z.string(),
    partnerName: z.string(),
  })),
  execute: async ({ context }) => {
    // Mock data - Offer model doesn't exist in DB yet
    const mockOffers = [
      {
        id: 'offer1',
        title: 'Stromvertrag Vattenfall Business',
        description: '24 Monate Laufzeit, Preisgarantie',
        price: 12500,
        status: 'PENDING',
        projectTitle: 'Stromtarif-Optimierung',
        partnerName: 'Michael Braun',
      },
      {
        id: 'offer2',
        title: 'Stromvertrag E.ON Gewerbe',
        description: '12 Monate Laufzeit, flexible Kündigung',
        price: 13200,
        status: 'PENDING',
        projectTitle: 'Stromtarif-Optimierung',
        partnerName: 'Michael Braun',
      },
    ];

    if (context.status) {
      return mockOffers.filter(o => o.status === context.status);
    }

    return mockOffers;
  },
});

// Tool: Get Available Partner for a Business Area (from DB)
export const getAvailablePartnerForAreaTool = createTool({
  id: 'get-available-partner-for-area',
  description: 'Findet den verfügbaren Partner/Experten für einen bestimmten Geschäftsbereich aus der Datenbank. Nutze dieses Tool wenn der Kunde nach einem Partner für einen Bereich fragt, BEVOR du einen Partner zuweist.',
  inputSchema: z.object({
    businessArea: z.string().describe('Geschäftsbereich (z.B. "realestate", "consulting", "finance")'),
  }),
  outputSchema: z.object({
    businessArea: z.string(),
    businessAreaName: z.string(),
    businessAreaDescription: z.string(),
    typicalServices: z.array(z.string()),
    hasAvailablePartner: z.boolean(),
    partner: z.object({
      id: z.string(),
      name: z.string(),
      role: z.string().nullable(),
      email: z.string(),
      phone: z.string().nullable(),
    }).nullable(),
    isAlreadyAssignedToCustomer: z.boolean(),
  }),
  execute: async ({ context, runtimeContext }) => {
    const userId = runtimeContext?.get('resourceId') as string | undefined;
    const meta = BUSINESS_AREAS_META[context.businessArea];

    if (!meta) {
      return {
        businessArea: context.businessArea,
        businessAreaName: context.businessArea,
        businessAreaDescription: '',
        typicalServices: [],
        hasAvailablePartner: false,
        partner: null,
        isAlreadyAssignedToCustomer: false,
      };
    }

    // Find partner for this business area from DB
    const partner = await db.partnerProfile.findFirst({
      where: {
        businessArea: context.businessArea,
      },
      include: {
        user: {
          select: {
            name: true,
            email: true,
          },
        },
      },
    });

    // Check if customer already has this partner assigned
    let isAlreadyAssigned = false;
    if (userId && partner) {
      const customerProfile = await db.customerProfile.findUnique({
        where: { userId },
      });

      if (customerProfile) {
        const existingAssignment = await db.customerPartner.findFirst({
          where: {
            customerId: customerProfile.id,
            partnerId: partner.id,
          },
        });
        isAlreadyAssigned = !!existingAssignment;
      }
    }

    return {
      businessArea: context.businessArea,
      businessAreaName: meta.name,
      businessAreaDescription: meta.description,
      typicalServices: meta.typicalServices,
      hasAvailablePartner: !!partner,
      partner: partner ? {
        id: partner.id,
        name: partner.user.name ?? 'Unbekannt',
        role: partner.role,
        email: partner.user.email,
        phone: partner.phone,
      } : null,
      isAlreadyAssignedToCustomer: isAlreadyAssigned,
    };
  },
});

// Tool: Recommend Business Area (keyword matching)
export const recommendBusinessAreaTool = createTool({
  id: 'recommend-business-area',
  description: 'Empfiehlt den passenden Geschäftsbereich basierend auf der Kundenanfrage. Nutze dieses Tool wenn der Kunde eine Aufgabe beschreibt aber nicht weiß welcher Bereich zuständig ist.',
  inputSchema: z.object({
    customerRequest: z.string().describe('Die Anfrage oder das Problem des Kunden'),
  }),
  outputSchema: z.object({
    recommendedArea: z.object({
      key: z.string(),
      name: z.string(),
      description: z.string(),
    }),
    reason: z.string(),
    alternativeAreas: z.array(z.object({
      key: z.string(),
      name: z.string(),
    })),
  }),
  execute: async ({ context }) => {
    const request = context.customerRequest.toLowerCase();

    // Simple keyword matching for recommendation
    const keywords: Record<string, string[]> = {
      webdesign: ['website', 'webseite', 'homepage', 'online-shop', 'e-commerce', 'app', 'web'],
      marketing: ['marketing', 'werbung', 'social media', 'kampagne', 'linkedin', 'instagram', 'seo'],
      energy: ['strom', 'energie', 'gas', 'tarif', 'nachhaltig'],
      finance: ['buchhaltung', 'finanzen', 'controlling', 'liquidität', 'zahlen'],
      insurance: ['versicherung', 'haftpflicht', 'cyber', 'absicherung'],
      consulting: ['beratung', 'strategie', 'prozess', 'optimierung', 'change'],
      design: ['logo', 'branding', 'corporate design', 'grafik', 'print'],
      sales: ['vertrieb', 'leads', 'crm', 'verkauf', 'kunden'],
      systems: ['it', 'system', 'infrastruktur', 'software', 'support'],
      hosting: ['server', 'cloud', 'hosting', 'backup', 'migration'],
      realestate: ['immobilie', 'büro', 'standort', 'miete', 'gewerbe'],
      copywriting: ['text', 'content', 'übersetzung', 'werbetexte', 'artikel'],
    };

    let bestMatch = 'consulting';
    let maxMatches = 0;
    const alternatives: string[] = [];

    for (const [area, words] of Object.entries(keywords)) {
      const matches = words.filter(word => request.includes(word)).length;
      if (matches > maxMatches) {
        if (maxMatches > 0) alternatives.push(bestMatch);
        maxMatches = matches;
        bestMatch = area;
      } else if (matches > 0) {
        alternatives.push(area);
      }
    }

    const recommendedMeta = BUSINESS_AREAS_META[bestMatch]!;
    const altAreas = alternatives.slice(0, 2).map(key => ({
      key,
      name: BUSINESS_AREAS_META[key]?.name ?? key,
    }));

    return {
      recommendedArea: {
        key: bestMatch,
        name: recommendedMeta.name,
        description: recommendedMeta.description,
      },
      reason: `Basierend auf Ihrer Anfrage empfehle ich den Bereich ${recommendedMeta.name}.`,
      alternativeAreas: altAreas,
    };
  },
});

// Tool: Assign Partner to Customer
export const assignPartnerToCustomerTool = createTool({
  id: 'assign-partner-to-customer',
  description: 'Weist dem Kunden einen Partner für einen bestimmten Geschäftsbereich zu. Prüft vorher ob bereits ein Partner für den Bereich zugewiesen ist.',
  inputSchema: z.object({
    businessArea: z.string().describe('Geschäftsbereich (z.B. "consulting", "marketing", "energy")'),
  }),
  outputSchema: z.object({
    success: z.boolean(),
    message: z.string(),
    alreadyAssigned: z.boolean(),
    partner: z.object({
      id: z.string(),
      name: z.string(),
      role: z.string().nullable(),
      email: z.string(),
      businessArea: z.string(),
    }).nullable(),
  }),
  execute: async ({ context, runtimeContext }) => {
    const userId = runtimeContext?.get('resourceId') as string | undefined;
    const meta = BUSINESS_AREAS_META[context.businessArea];

    if (!userId) {
      return {
        success: false,
        message: 'Kein Benutzer authentifiziert. Bitte melden Sie sich an.',
        alreadyAssigned: false,
        partner: null,
      };
    }

    if (!meta) {
      return {
        success: false,
        message: `Der Bereich "${context.businessArea}" existiert nicht. Verfügbare Bereiche: ${Object.keys(BUSINESS_AREAS_META).join(', ')}`,
        alreadyAssigned: false,
        partner: null,
      };
    }

    // Find customer profile
    const customerProfile = await db.customerProfile.findUnique({
      where: { userId },
    });

    if (!customerProfile) {
      return {
        success: false,
        message: 'Kein Kundenprofil gefunden. Bitte kontaktieren Sie den Support.',
        alreadyAssigned: false,
        partner: null,
      };
    }

    // Check if already has a partner for this area
    const existingAssignment = await db.customerPartner.findFirst({
      where: {
        customerId: customerProfile.id,
        partner: {
          businessArea: context.businessArea,
        },
      },
      include: {
        partner: {
          include: {
            user: {
              select: {
                name: true,
                email: true,
              },
            },
          },
        },
      },
    });

    if (existingAssignment) {
      return {
        success: false,
        message: `Sie haben bereits einen Partner für den Bereich ${meta.name}: ${existingAssignment.partner.user.name ?? 'Unbekannt'}. Wenn Sie Unterstützung benötigen, können Sie diesen Partner direkt kontaktieren.`,
        alreadyAssigned: true,
        partner: {
          id: existingAssignment.partner.id,
          name: existingAssignment.partner.user.name ?? 'Unbekannt',
          role: existingAssignment.partner.role,
          email: existingAssignment.partner.user.email,
          businessArea: context.businessArea,
        },
      };
    }

    // Find available partner for this business area
    const availablePartner = await db.partnerProfile.findFirst({
      where: {
        businessArea: context.businessArea,
      },
      include: {
        user: {
          select: {
            name: true,
            email: true,
          },
        },
      },
    });

    if (!availablePartner) {
      return {
        success: false,
        message: `Leider ist derzeit kein Partner für den Bereich ${meta.name} verfügbar. Wir arbeiten daran, Ihnen bald einen Experten zur Verfügung zu stellen.`,
        alreadyAssigned: false,
        partner: null,
      };
    }

    // Create the assignment
    await db.customerPartner.create({
      data: {
        customerId: customerProfile.id,
        partnerId: availablePartner.id,
      },
    });

    return {
      success: true,
      message: `Ich habe Ihnen ${availablePartner.user.name ?? 'einen Partner'} als Experten für den Bereich ${meta.name} zugewiesen. ${availablePartner.user.name ?? 'Der Partner'} wird sich in Kürze bei Ihnen melden.`,
      alreadyAssigned: false,
      partner: {
        id: availablePartner.id,
        name: availablePartner.user.name ?? 'Unbekannt',
        role: availablePartner.role,
        email: availablePartner.user.email,
        businessArea: context.businessArea,
      },
    };
  },
});

export const omniaTools = {
  getBusinessAreasTool,
  getCustomerProjectsTool,
  getCustomerPartnerTool,
  getCustomerOffersTool,
  getAvailablePartnerForAreaTool,
  recommendBusinessAreaTool,
  assignPartnerToCustomerTool,
};
