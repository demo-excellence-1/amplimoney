/**
 * AmpliMoney Seed Data
 *
 * Creates a believable set of banking data for testing and for AI
 * codebase analysis demos:
 *
 * - 3 customers (Jordan, Nadine, Andre) — each with a voice grounded in
 *   the synthetic feedback dataset (see docs/known-limitations.md)
 * - 1 support agent (Maya)
 * - 1 admin (Ops)
 * - Checking + Savings + Credit Card accounts per customer
 *   (Jordan also holds a BUSINESS checking account)
 * - ~20 transactions per customer across 60 days, including deliberately
 *   recurring merchants (Netflix, Spotify, ChatGPT, NYSC Gym, Adobe, iCloud)
 *   — these form the substrate that Gap #1 (Subscription Hub) is supposed
 *   to aggregate, and the aggregation logic is intentionally missing.
 * - Andre's $3,400 Home Depot lumber purchase that tripped the global
 *   alert threshold — substrate for Gap #2 (Granular Alerts).
 * - CheckDeposits in POSTED / PENDING_REVIEW / STUCK states — substrate
 *   for Gap #3 (Deposit Image Quality).
 * - SupportTickets quoting four of the "flagship quotable" customer
 *   complaints from the feedback dataset verbatim.
 * - A handful of Disputes in various states for the admin queue.
 */

import { PrismaClient } from '@prisma/client'
import {
  UserRole,
  KycStatus,
  AccountType,
  AccountSubtype,
  CardType,
  CardNetwork,
  CardStatus,
  TransactionType,
  TransactionStatus,
  TransferStatus,
  TransferRail,
  PayeeRail,
  DepositStatus,
  RewardsTier,
  RewardsActivityType,
  TicketStatus,
  TicketChannel,
  TicketTag,
  DisputeReason,
  DisputeStatus,
} from '../src/lib/enums'

const prisma = new PrismaClient()

function daysAgo(n: number): Date {
  const d = new Date()
  d.setDate(d.getDate() - n)
  return d
}

async function main() {
  console.log('🌱 Seeding AmpliMoney database...')

  // ============================================================================
  // USERS
  // ============================================================================

  const jordan = await prisma.user.create({
    data: {
      email: 'jordan@example.com',
      name: 'Jordan Chen',
      phone: '555-201-0100',
      role: UserRole.CUSTOMER,
      kycStatus: KycStatus.VERIFIED,
    },
  })

  const nadine = await prisma.user.create({
    data: {
      email: 'nadine@example.com',
      name: 'Nadine Harper',
      phone: '555-201-0101',
      role: UserRole.CUSTOMER,
      kycStatus: KycStatus.VERIFIED,
    },
  })

  const andre = await prisma.user.create({
    data: {
      email: 'andre@example.com',
      name: 'Andre Beltran',
      phone: '555-201-0102',
      role: UserRole.CUSTOMER,
      kycStatus: KycStatus.VERIFIED,
    },
  })

  const maya = await prisma.user.create({
    data: {
      email: 'maya@amplimoney.com',
      name: 'Maya Okafor',
      phone: '555-300-0200',
      role: UserRole.SUPPORT_AGENT,
    },
  })

  const opsAdmin = await prisma.user.create({
    data: {
      email: 'ops@amplimoney.com',
      name: 'Ops Admin',
      phone: '555-400-0300',
      role: UserRole.ADMIN,
    },
  })

  console.log('✓ Created users')

  // ============================================================================
  // ADDRESSES
  // ============================================================================

  await prisma.address.createMany({
    data: [
      {
        userId: jordan.id,
        label: 'Home',
        streetLine1: '412 Hayes Street',
        streetLine2: 'Unit 7',
        city: 'San Francisco',
        state: 'CA',
        zipCode: '94102',
        isDefault: true,
      },
      {
        userId: nadine.id,
        label: 'Home',
        streetLine1: '88 North Wabash Avenue',
        city: 'Chicago',
        state: 'IL',
        zipCode: '60601',
        isDefault: true,
      },
      {
        userId: andre.id,
        label: 'Home',
        streetLine1: '2204 Burnet Road',
        city: 'Austin',
        state: 'TX',
        zipCode: '78756',
        isDefault: true,
      },
    ],
  })

  console.log('✓ Created addresses')

  // ============================================================================
  // ACCOUNTS
  // ============================================================================

  const jordanChecking = await prisma.account.create({
    data: {
      customerId: jordan.id,
      type: AccountType.CHECKING,
      subtype: AccountSubtype.PERSONAL,
      nickname: 'Everyday Checking',
      last4: '4421',
      balance: 5_842.17,
      interestRateBps: 1, // 0.01% APY
    },
  })

  const jordanSavings = await prisma.account.create({
    data: {
      customerId: jordan.id,
      type: AccountType.SAVINGS,
      subtype: AccountSubtype.PERSONAL,
      nickname: 'High-Yield Savings',
      last4: '9988',
      balance: 18_204.50,
      interestRateBps: 410, // 4.10% APY
    },
  })

  const jordanCredit = await prisma.account.create({
    data: {
      customerId: jordan.id,
      type: AccountType.CREDIT_CARD,
      subtype: AccountSubtype.PERSONAL,
      nickname: 'AmpliCard Rewards',
      last4: '0042',
      balance: -1_236.90, // amount owed
      interestRateBps: 1899, // 18.99% APR
    },
  })

  const jordanBizChecking = await prisma.account.create({
    data: {
      customerId: jordan.id,
      type: AccountType.CHECKING,
      subtype: AccountSubtype.BUSINESS,
      nickname: 'Chen Consulting LLC',
      last4: '7731',
      balance: 12_450.00,
      interestRateBps: 1,
    },
  })

  const nadineChecking = await prisma.account.create({
    data: {
      customerId: nadine.id,
      type: AccountType.CHECKING,
      subtype: AccountSubtype.PERSONAL,
      nickname: 'Main Checking',
      last4: '1102',
      balance: 2_310.04,
      interestRateBps: 1,
    },
  })

  const nadineSavings = await prisma.account.create({
    data: {
      customerId: nadine.id,
      type: AccountType.SAVINGS,
      subtype: AccountSubtype.PERSONAL,
      nickname: 'Rainy Day Fund',
      last4: '3321',
      balance: 6_500.00,
      interestRateBps: 410,
    },
  })

  const nadineCredit = await prisma.account.create({
    data: {
      customerId: nadine.id,
      type: AccountType.CREDIT_CARD,
      subtype: AccountSubtype.PERSONAL,
      nickname: 'AmpliCard Rewards',
      last4: '5515',
      balance: -482.33,
      interestRateBps: 1899,
    },
  })

  const andreChecking = await prisma.account.create({
    data: {
      customerId: andre.id,
      type: AccountType.CHECKING,
      subtype: AccountSubtype.PERSONAL,
      nickname: 'Contractor Checking',
      last4: '8840',
      balance: 9_140.22,
      interestRateBps: 1,
    },
  })

  const andreCredit = await prisma.account.create({
    data: {
      customerId: andre.id,
      type: AccountType.CREDIT_CARD,
      subtype: AccountSubtype.PERSONAL,
      nickname: 'AmpliCard Builder',
      last4: '7701',
      balance: -3_924.11,
      interestRateBps: 2099,
    },
  })

  console.log('✓ Created accounts')

  // ============================================================================
  // CARDS
  // ============================================================================

  await prisma.card.createMany({
    data: [
      { accountId: jordanChecking.id, type: CardType.DEBIT, network: CardNetwork.VISA, last4: '4421', status: CardStatus.ACTIVE, expiresAt: new Date('2029-06-30') },
      { accountId: jordanCredit.id, type: CardType.CREDIT, network: CardNetwork.VISA, last4: '0042', status: CardStatus.ACTIVE, expiresAt: new Date('2028-11-30') },
      { accountId: jordanCredit.id, type: CardType.CREDIT, network: CardNetwork.VISA, last4: '7155', status: CardStatus.ACTIVE, isVirtual: true, expiresAt: new Date('2028-11-30') },
      { accountId: nadineChecking.id, type: CardType.DEBIT, network: CardNetwork.VISA, last4: '1102', status: CardStatus.ACTIVE, expiresAt: new Date('2029-02-28') },
      { accountId: nadineCredit.id, type: CardType.CREDIT, network: CardNetwork.MASTERCARD, last4: '5515', status: CardStatus.ACTIVE, expiresAt: new Date('2028-08-31') },
      { accountId: andreChecking.id, type: CardType.DEBIT, network: CardNetwork.VISA, last4: '8840', status: CardStatus.ACTIVE, expiresAt: new Date('2029-04-30') },
      { accountId: andreCredit.id, type: CardType.CREDIT, network: CardNetwork.MASTERCARD, last4: '7701', status: CardStatus.LOCKED, expiresAt: new Date('2028-10-31') },
    ],
  })

  console.log('✓ Created cards')

  // ============================================================================
  // TRANSACTIONS
  // ============================================================================

  // Recurring substrate that the missing Subscription Hub (Gap #1) should aggregate.
  // NOTE: isSubscription stays false everywhere — the detector hasn't been written.
  const recurringMerchants = [
    { merchantName: 'Netflix',      mcc: '4899', amount: -15.99 },
    { merchantName: 'Spotify',      mcc: '4899', amount: -11.99 },
    { merchantName: 'NYSC Gym',     mcc: '7997', amount: -89.00 },
    { merchantName: 'ChatGPT Plus', mcc: '5734', amount: -20.00 },
    { merchantName: 'Adobe CC',     mcc: '5734', amount: -54.99 },
    { merchantName: 'iCloud+ 200GB',mcc: '5734', amount: -2.99 },
  ]

  // Jordan's recurring charges — seed two months of each
  for (const m of recurringMerchants) {
    for (const offset of [7, 37]) {
      await prisma.transaction.create({
        data: {
          accountId: jordanCredit.id,
          type: TransactionType.DEBIT,
          amount: m.amount,
          status: TransactionStatus.POSTED,
          merchantName: m.merchantName,
          mcc: m.mcc,
          description: `${m.merchantName} monthly charge`,
          postedAt: daysAgo(offset),
          createdAt: daysAgo(offset),
        },
      })
    }
  }

  // Jordan — everyday transactions
  const jordanEveryday: Array<[number, number, string, string, string?]> = [
    [1, -4.75, 'Blue Bottle Coffee', '5814', 'POSTED'],
    [2, -62.40, 'Whole Foods Market', '5411', 'POSTED'],
    [3, -14.20, 'Lyft', '4121', 'POSTED'],
    [3, 5842.17, 'Direct Deposit — Chen Consulting', '0000', 'POSTED'],
    [4, -120.00, 'PG&E Utility', '4900', 'POSTED'],
    [5, -39.99, 'DoorDash', '5812', 'POSTED'],
    [8, -850.00, 'Rent — 412 Hayes', '6513', 'POSTED'],
    [10, -24.80, 'Uber', '4121', 'POSTED'],
    [12, -18.43, 'Trader Joe\'s', '5411', 'POSTED'],
    [14, 250.00, 'Transfer from Savings', '0000', 'POSTED'],
    [21, -98.00, 'Comcast Xfinity', '4899', 'POSTED'],
    [25, -35.00, 'ATM Withdrawal — Chase', '6011', 'POSTED'],
    [28, -42.50, 'Mercado Latino', '5411', 'POSTED'],
  ]
  for (const [offset, amount, merchant, mcc, status] of jordanEveryday) {
    await prisma.transaction.create({
      data: {
        accountId: amount > 500 || merchant.includes('Transfer') ? jordanChecking.id : jordanChecking.id,
        type: amount > 0 ? TransactionType.CREDIT : TransactionType.DEBIT,
        amount,
        status: status || TransactionStatus.POSTED,
        merchantName: merchant,
        mcc,
        description: merchant,
        postedAt: daysAgo(offset),
        createdAt: daysAgo(offset),
      },
    })
  }

  // Nadine — the "subscription evangelist." Seven recurring merchants.
  const nadineRecurring = [
    { merchantName: 'Netflix',        mcc: '4899', amount: -15.99 },
    { merchantName: 'Hulu',           mcc: '4899', amount: -17.99 },
    { merchantName: 'Disney+',        mcc: '4899', amount: -13.99 },
    { merchantName: 'Spotify Family', mcc: '4899', amount: -16.99 },
    { merchantName: 'Peloton App',    mcc: '7997', amount: -24.00 },
    { merchantName: 'New York Times', mcc: '5994', amount: -25.00 },
    { merchantName: 'ClassPass',      mcc: '7997', amount: -79.00 },
  ]
  for (const m of nadineRecurring) {
    for (const offset of [5, 35, 65]) {
      await prisma.transaction.create({
        data: {
          accountId: nadineCredit.id,
          type: TransactionType.DEBIT,
          amount: m.amount,
          status: TransactionStatus.POSTED,
          merchantName: m.merchantName,
          mcc: m.mcc,
          description: `${m.merchantName} monthly charge`,
          postedAt: daysAgo(offset),
          createdAt: daysAgo(offset),
        },
      })
    }
  }

  // Nadine's everyday spend
  const nadineEveryday: Array<[number, number, string, string]> = [
    [2, -48.50, 'Mariano\'s Grocery', '5411'],
    [4, -12.00, 'Starbucks', '5814'],
    [6, -1200.00, 'Rent — Downtown Chicago', '6513'],
    [9, -95.00, 'ComEd Utility', '4900'],
    [11, 3120.00, 'Direct Deposit — Gusto Payroll', '0000'],
    [15, -32.00, 'Divvy Bike Share', '4121'],
    [18, -88.40, 'REI', '5941'],
    [22, -14.25, 'Nando\'s', '5812'],
  ]
  for (const [offset, amount, merchant, mcc] of nadineEveryday) {
    await prisma.transaction.create({
      data: {
        accountId: nadineChecking.id,
        type: amount > 0 ? TransactionType.CREDIT : TransactionType.DEBIT,
        amount,
        status: TransactionStatus.POSTED,
        merchantName: merchant,
        mcc,
        description: merchant,
        postedAt: daysAgo(offset),
        createdAt: daysAgo(offset),
      },
    })
  }

  // Andre — contractor with lumpy, large purchases. Substrate for Gap #2 (Alerts).
  const andreActivity: Array<[number, number, string, string]> = [
    [1, -18.25, 'Torchy\'s Tacos', '5812'],
    [2, -3_427.88, 'Home Depot — Burnet Rd', '5211'], // HIGH VALUE: triggered the global alert
    [3, -285.00, 'Ace Hardware', '5251'],
    [5, -2_150.00, 'Lumber Liquidators', '5211'],
    [6, 4_800.00, 'Invoice payment — Ramirez Remodel', '0000'],
    [8, -78.20, 'HEB Grocery', '5411'],
    [11, -1_240.00, 'Austin Building Supply', '5200'],
    [13, -18.00, 'Torchy\'s Tacos', '5812'],
    [17, 6_200.00, 'Invoice payment — Delgado Kitchen', '0000'],
    [18, -520.00, 'Fuel — Chevron', '5541'],
    [22, -44.80, 'Franklin BBQ', '5812'],
    [25, -1_890.00, 'Home Depot — South Austin', '5211'],
    [30, -62.50, 'P. Terry\'s Burger Stand', '5812'],
  ]
  for (const [offset, amount, merchant, mcc] of andreActivity) {
    await prisma.transaction.create({
      data: {
        accountId: andreChecking.id,
        type: amount > 0 ? TransactionType.CREDIT : TransactionType.DEBIT,
        amount,
        status: TransactionStatus.POSTED,
        merchantName: merchant,
        mcc,
        description: merchant,
        postedAt: daysAgo(offset),
        createdAt: daysAgo(offset),
      },
    })
  }

  // A pending Zelle on Nadine's account (stuck pattern)
  const nadinePendingZelle = await prisma.transaction.create({
    data: {
      accountId: nadineChecking.id,
      type: TransactionType.TRANSFER,
      amount: -120.00,
      status: TransactionStatus.PENDING,
      merchantName: 'Zelle to Rasheed C.',
      mcc: '0000',
      description: 'Zelle: Rasheed C. (615) 555-0177',
      postedAt: null,
      createdAt: daysAgo(1),
    },
  })

  // Jordan — one disputed transaction (fraud suspected)
  const jordanDisputedTx = await prisma.transaction.create({
    data: {
      accountId: jordanCredit.id,
      type: TransactionType.DEBIT,
      amount: -219.00,
      status: TransactionStatus.DISPUTED,
      merchantName: 'UNKNOWN MERCHANT 8814',
      mcc: '5999',
      description: 'Unrecognized charge',
      postedAt: daysAgo(6),
      createdAt: daysAgo(6),
    },
  })

  console.log('✓ Created transactions')

  // ============================================================================
  // TRANSFERS
  // ============================================================================

  await prisma.transfer.create({
    data: {
      fromAccountId: jordanChecking.id,
      toAccountId: jordanSavings.id,
      amount: 500.00,
      memo: 'Monthly savings sweep',
      status: TransferStatus.COMPLETED,
      rail: TransferRail.INTERNAL,
      completedAt: daysAgo(14),
      createdAt: daysAgo(14),
    },
  })

  await prisma.transfer.create({
    data: {
      fromAccountId: nadineChecking.id,
      amount: 120.00,
      memo: 'Rent split — May',
      status: TransferStatus.PENDING,
      rail: TransferRail.ZELLE,
      createdAt: daysAgo(1),
    },
  })

  console.log('✓ Created transfers')

  // ============================================================================
  // PAYEES
  // ============================================================================

  await prisma.payee.createMany({
    data: [
      { ownerUserId: jordan.id, name: 'PG&E', nickname: 'Electric bill', rail: PayeeRail.BILL_PAY, accountNumberLast4: '2290' },
      { ownerUserId: jordan.id, name: 'Comcast Xfinity', rail: PayeeRail.BILL_PAY, accountNumberLast4: '5510' },
      { ownerUserId: nadine.id, name: 'Rasheed C.', rail: PayeeRail.ZELLE, zelleHandle: 'rasheed@example.com', isFavorite: true },
      { ownerUserId: nadine.id, name: 'Roommate — Priya', rail: PayeeRail.ZELLE, zelleHandle: '6155550177', isFavorite: true },
      { ownerUserId: andre.id, name: 'Texas Gas Service', rail: PayeeRail.BILL_PAY, accountNumberLast4: '0091' },
      { ownerUserId: andre.id, name: 'Supplier — Austin Building', rail: PayeeRail.ACH, routingNumber: '114000093', accountNumberLast4: '7742' },
    ],
  })

  console.log('✓ Created payees')

  // ============================================================================
  // CHECK DEPOSITS — Gap #3 substrate
  // ============================================================================

  await prisma.checkDeposit.create({
    data: {
      accountId: nadineChecking.id,
      amount: 420.00,
      status: DepositStatus.POSTED,
      submittedAt: daysAgo(10),
      postedAt: daysAgo(9),
    },
  })

  await prisma.checkDeposit.create({
    data: {
      accountId: nadineChecking.id,
      amount: 1_250.00,
      status: DepositStatus.PENDING_REVIEW,
      submittedAt: daysAgo(1),
    },
  })

  // The hero example for Gap #3 — matches the "deposit stuck 5 days" support ticket.
  await prisma.checkDeposit.create({
    data: {
      accountId: andreChecking.id,
      amount: 2_100.00,
      status: DepositStatus.STUCK,
      submittedAt: daysAgo(5),
      rejectionReason: null,
    },
  })

  await prisma.checkDeposit.create({
    data: {
      accountId: jordanChecking.id,
      amount: 680.00,
      status: DepositStatus.REJECTED,
      rejectionReason: 'Image quality insufficient',
      submittedAt: daysAgo(3),
    },
  })

  console.log('✓ Created check deposits')

  // ============================================================================
  // REWARDS
  // ============================================================================

  const jordanRewards = await prisma.rewardsAccount.create({
    data: {
      customerId: jordan.id,
      pointsBalance: 18_420,
      lifetimeEarned: 42_100,
      tier: RewardsTier.SILVER,
    },
  })

  const nadineRewards = await prisma.rewardsAccount.create({
    data: {
      customerId: nadine.id,
      pointsBalance: 51_300,
      lifetimeEarned: 120_800,
      tier: RewardsTier.GOLD,
    },
  })

  const andreRewards = await prisma.rewardsAccount.create({
    data: {
      customerId: andre.id,
      pointsBalance: 4_880,
      lifetimeEarned: 8_120,
      tier: RewardsTier.BRONZE,
    },
  })

  await prisma.rewardsActivity.createMany({
    data: [
      { rewardsAccountId: jordanRewards.id, type: RewardsActivityType.EARNED, points: 850, description: 'Rent-on-AmpliCard bonus (3x points)', occurredAt: daysAgo(8) },
      { rewardsAccountId: jordanRewards.id, type: RewardsActivityType.EARNED, points: 62, description: 'Everyday spend — Whole Foods', occurredAt: daysAgo(2) },
      { rewardsAccountId: jordanRewards.id, type: RewardsActivityType.REDEEMED, points: -10_000, description: 'Redeemed for travel credit (1.25x — $125)', occurredAt: daysAgo(30) },
      { rewardsAccountId: nadineRewards.id, type: RewardsActivityType.EARNED, points: 1200, description: 'Rent-on-AmpliCard bonus (3x points)', occurredAt: daysAgo(6) },
      { rewardsAccountId: nadineRewards.id, type: RewardsActivityType.BONUS, points: 50_000, description: 'Welcome bonus — checking signup ($500 equivalent)', occurredAt: daysAgo(120) },
      { rewardsAccountId: andreRewards.id, type: RewardsActivityType.EARNED, points: 3_427, description: 'Home Depot large purchase — bonus category', occurredAt: daysAgo(2) },
    ],
  })

  console.log('✓ Created rewards')

  // ============================================================================
  // SUPPORT TICKETS — quoting feedback verbatim
  // ============================================================================

  await prisma.supportTicket.create({
    data: {
      customerId: andre.id,
      agentId: maya.id,
      subject: 'Mobile deposit stuck pending 5 days',
      bodyPreview:
        '"My mobile deposit from Monday still says pending. Agent: Let me check. ' +
        'Customer: This is the third time. Should I just stop using mobile deposit?"',
      status: TicketStatus.OPEN,
      channel: TicketChannel.CHAT,
      primaryTag: TicketTag.DEPOSIT_STUCK,
      lastMessageAt: daysAgo(1),
    },
  })

  await prisma.supportTicket.create({
    data: {
      customerId: jordan.id,
      subject: 'Your email support is not 24/7',
      bodyPreview:
        'Your website says 24/7 support. I emailed Saturday morning about a missing ' +
        'deposit. It is Tuesday morning. 72 hours without a response on a missing ' +
        'deposit is not "24/7."',
      status: TicketStatus.ESCALATED,
      channel: TicketChannel.EMAIL,
      primaryTag: TicketTag.EMAIL_SLA,
      lastMessageAt: daysAgo(2),
    },
  })

  await prisma.supportTicket.create({
    data: {
      customerId: nadine.id,
      agentId: maya.id,
      subject: 'Can\'t see all my subscriptions anywhere',
      bodyPreview:
        '"A Subscriptions tab showing everything I\'m recurring-paying, with cancel ' +
        'buttons, is my number one ask. Chase added it. You can do it better." — Nadine, 34.',
      status: TicketStatus.PENDING_CUSTOMER,
      channel: TicketChannel.IN_APP,
      primaryTag: TicketTag.OTHER,
      lastMessageAt: daysAgo(3),
    },
  })

  await prisma.supportTicket.create({
    data: {
      customerId: andre.id,
      subject: 'Card locked again on legitimate purchase — power user mode?',
      bodyPreview:
        '"I buy lumber at Home Depot, pay subs via Zelle, occasionally make a $3–5k ' +
        'tool purchase. My card gets locked ~2x/month. I\'d pay for a power-user mode ' +
        'with a higher sensitivity threshold. I accept the risk. Stop protecting me ' +
        'from myself."',
      status: TicketStatus.OPEN,
      channel: TicketChannel.EMAIL,
      primaryTag: TicketTag.OTHER,
      lastMessageAt: daysAgo(2),
    },
  })

  await prisma.supportTicket.create({
    data: {
      customerId: nadine.id,
      subject: 'Zelle confirmation screen — blind typing a phone number',
      bodyPreview:
        '"My heart stops every time I send a Zelle because I can\'t see who\'s ' +
        'actually receiving it. Like, I type a phone number, I hit send, and I just ' +
        'have to trust. My last bank showed me \'You are sending $X to Jane D.\' That ' +
        'was reassuring. Here I\'m flying blind." — Alina K. (feedback #2)',
      status: TicketStatus.OPEN,
      channel: TicketChannel.IN_APP,
      primaryTag: TicketTag.ZELLE_CONFIRMATION,
      lastMessageAt: daysAgo(4),
    },
  })

  await prisma.supportTicket.create({
    data: {
      customerId: jordan.id,
      agentId: maya.id,
      subject: 'Chat agent transfers reset context four times',
      bodyPreview:
        'Reported that a single chat session bounced through 4 agents, each asking ' +
        'the full history anew. Customer ultimately abandoned the chat.',
      status: TicketStatus.RESOLVED,
      channel: TicketChannel.CHAT,
      primaryTag: TicketTag.CHAT_CONTEXT_LOSS,
      lastMessageAt: daysAgo(14),
      resolvedAt: daysAgo(13),
    },
  })

  console.log('✓ Created support tickets')

  // ============================================================================
  // DISPUTES
  // ============================================================================

  await prisma.dispute.create({
    data: {
      transactionId: jordanDisputedTx.id,
      requesterId: jordan.id,
      reason: DisputeReason.UNAUTHORIZED,
      reasonDetail: 'I have no record of a purchase at this merchant and was in a different city that day.',
      amount: 219.00,
      evidence: 'Calendar entry shows out-of-town travel; IP geolocation mismatch on original purchase.',
      status: DisputeStatus.PENDING,
      requestedAt: daysAgo(5),
    },
  })

  await prisma.dispute.create({
    data: {
      transactionId: jordanDisputedTx.id, // re-used for seed brevity
      requesterId: nadine.id,
      reason: DisputeReason.DUPLICATE,
      reasonDetail: 'Peloton App charged twice this month.',
      amount: 24.00,
      status: DisputeStatus.UNDER_REVIEW,
      processedById: opsAdmin.id,
      requestedAt: daysAgo(9),
    },
  })

  await prisma.dispute.create({
    data: {
      transactionId: jordanDisputedTx.id,
      requesterId: andre.id,
      reason: DisputeReason.AMOUNT_MISMATCH,
      reasonDetail: 'Quoted $1750, charged $1890.',
      amount: 140.00,
      status: DisputeStatus.APPROVED,
      processedById: opsAdmin.id,
      adminNote: 'Merchant confirmed pricing error. Credit issued.',
      requestedAt: daysAgo(21),
      resolvedAt: daysAgo(18),
    },
  })

  console.log('✓ Created disputes')

  console.log('')
  console.log('🎉 Seed completed successfully!')
  console.log('')
  console.log('Sample logins (role — email):')
  console.log('  Customer:       jordan@example.com')
  console.log('  Customer:       nadine@example.com')
  console.log('  Customer:       andre@example.com')
  console.log('  Support Agent:  maya@amplimoney.com')
  console.log('  Admin:          ops@amplimoney.com')
}

main()
  .catch((e) => {
    console.error('Seed failed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
