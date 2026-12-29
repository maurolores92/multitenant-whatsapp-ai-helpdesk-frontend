import {
  CollectionDebtorDetail,
  CollectionDebtorsList,
  CollectionsSyncSettings,
  CollectionsSyncSnapshot
} from 'src/views/apps/collections/types'

// Deudores de ejemplo para la demo de Cobranzas (datos inventados)
const DAY = 86_400_000

const daysAgo = (days: number) => new Date(Date.now() - days * DAY).toISOString()

const SYNCED_AT = daysAgo(0.4)

const DETAILS: CollectionDebtorDetail[] = [
  {
    clientCode: 'C0101',
    businessName: 'Distribuidora del Sur SRL',
    cuit: '30-00000001-1',
    address: 'AV. COLÓN 2450, MAR DEL PLATA (CP 7600)',
    totalBalance: 482300,
    companies: [
      {
        company: 'HC',
        businessName: 'Distribuidora del Sur SRL',
        tradeName: 'Del Sur',
        phone: null,
        email: null,
        balance: 362300,
        pendingTotal: 362300,
        daysOverdue: 42,
        syncedAt: SYNCED_AT,
        invoices: [
          {
            voucherType: 'FAC',
            voucherNumber: 'A0003-00012345',
            issuedAt: daysAgo(57),
            dueAt: daysAgo(42),
            amount: 250000,
            paidAmount: 50000,
            pendingAmount: 200000,
            status: '***',
            items: [
              {
                code: 'ALQ-MF',
                description: 'Alquiler multifunción mensual',
                quantity: 1,
                unitPrice: 180000,
                discountPercent: 0,
                netAmount: 180000
              },
              {
                code: 'EXC-BN',
                description: 'Copias excedentes B/N',
                quantity: 3500,
                unitPrice: 20,
                discountPercent: 0,
                netAmount: 70000
              }
            ]
          },
          {
            voucherType: 'FAC',
            voucherNumber: 'A0003-00012999',
            issuedAt: daysAgo(27),
            dueAt: daysAgo(12),
            amount: 162300,
            paidAmount: 0,
            pendingAmount: 162300,
            status: 'PEN',
            items: [
              {
                code: 'ALQ-MF',
                description: 'Alquiler multifunción mensual',
                quantity: 1,
                unitPrice: 162300,
                discountPercent: 0,
                netAmount: 162300
              }
            ]
          }
        ]
      },
      {
        company: 'BK',
        businessName: 'Distribuidora del Sur SRL',
        tradeName: null,
        phone: null,
        email: null,
        balance: 120000,
        pendingTotal: 120000,
        daysOverdue: 95,
        syncedAt: SYNCED_AT,
        invoices: [
          {
            voucherType: 'FAC',
            voucherNumber: 'B0001-00000456',
            issuedAt: daysAgo(110),
            dueAt: daysAgo(95),
            amount: 120000,
            paidAmount: 0,
            pendingAmount: 120000,
            status: 'PEN',
            items: [
              {
                code: 'TON-N',
                description: 'Tóner negro',
                quantity: 2,
                unitPrice: 60000,
                discountPercent: 0,
                netAmount: 120000
              }
            ]
          }
        ]
      }
    ]
  },
  {
    clientCode: 'C0207',
    businessName: 'Estudio Contable Norte',
    cuit: null,
    totalBalance: 95400,
    companies: [
      {
        company: 'HC',
        businessName: 'Estudio Contable Norte',
        tradeName: null,
        phone: null,
        email: null,
        balance: 95400,
        pendingTotal: 95400,
        daysOverdue: 8,
        syncedAt: SYNCED_AT,
        invoices: [
          {
            voucherType: 'FAC',
            voucherNumber: 'A0003-00013010',
            issuedAt: daysAgo(23),
            dueAt: daysAgo(8),
            amount: 95400,
            paidAmount: 0,
            pendingAmount: 95400,
            status: 'PEN',
            items: [
              {
                code: 'SERV-TEC',
                description: 'Servicio técnico',
                quantity: 1,
                unitPrice: 95400,
                discountPercent: 0,
                netAmount: 95400
              }
            ]
          }
        ]
      }
    ]
  }
]

const companyDebt = (detail: CollectionDebtorDetail, company: 'HC' | 'BK') => {
  const found = detail.companies.find(item => item.company === company)

  return found
    ? {
        balance: found.balance,
        invoicesCount: found.invoices.length,
        oldestDueAt: found.invoices[0]?.dueAt ?? null
      }
    : null
}

export const getDemoCollectionDebtors = (): CollectionDebtorsList => {
  const items = DETAILS.map(detail => ({
    clientCode: detail.clientCode,
    businessName: detail.businessName,
    cuit: detail.cuit,
    hc: companyDebt(detail, 'HC'),
    bk: companyDebt(detail, 'BK'),
    totalBalance: detail.totalBalance,
    invoicesCount: detail.companies.reduce((sum, company) => sum + company.invoices.length, 0),
    daysOverdue: Math.max(...detail.companies.map(company => company.daysOverdue))
  }))
  const sumOf = (company: 'HC' | 'BK') =>
    items.reduce((sum, item) => sum + (item[company === 'HC' ? 'hc' : 'bk']?.balance ?? 0), 0)
  const hc = sumOf('HC')
  const bk = sumOf('BK')

  return {
    items,
    total: items.length,
    totals: { hc, bk, total: hc + bk },
    syncedAt: { hc: SYNCED_AT, bk: SYNCED_AT }
  }
}

export const findDemoCollectionDebtor = (clientCode: string) =>
  DETAILS.find(item => item.clientCode === clientCode) ?? null

export const getDemoCollectionsPortfolio = () => {
  const list = getDemoCollectionDebtors()

  return {
    hcBalance: list.totals.hc,
    bkBalance: list.totals.bk,
    totalBalance: list.totals.total,
    debtorsCount: list.total,
    syncedAt: list.syncedAt
  }
}

let demoSyncSettings: CollectionsSyncSettings = { autoSyncEnabled: true, syncTime: '00:30' }

/** En la demo, la configuración automática se guarda en memoria. */
export const updateDemoCollectionsSyncSettings = (changes: Partial<CollectionsSyncSettings>) => {
  demoSyncSettings = { ...demoSyncSettings, ...changes }

  return demoSyncSettings
}

export const getDemoCollectionsSync = (): CollectionsSyncSnapshot => ({
  running: false,
  settings: demoSyncSettings,
  companies: (['HC', 'BK'] as const).map(company => ({
    company,
    lastAttemptAt: SYNCED_AT,
    lastSuccessAt: SYNCED_AT,
    lastError: null,
    accountsCount: DETAILS.filter(detail => detail.companies.some(item => item.company === company)).length
  }))
})
