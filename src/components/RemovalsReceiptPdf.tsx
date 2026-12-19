import { Document, Font, Image, Page, StyleSheet, Text, View } from '@react-pdf/renderer'
import googleSansRegular from '@fontsource/google-sans/files/google-sans-latin-400-normal.woff?url'
import googleSansBold from '@fontsource/google-sans/files/google-sans-latin-700-normal.woff?url'
import { Timestamp } from 'firebase/firestore'
import { REMOVALS_QUOTATION_COMPANY_DETAILS } from './NewDocumentModal'
import logo from '../assets/we-one-logo-since2016-navy.png'

Font.register({
  family: 'Google Sans',
  fonts: [
    { src: googleSansRegular, fontWeight: 400 },
    { src: googleSansBold, fontWeight: 700 },
  ],
})

const NAVY = '#12355B'
const BORDER = '#C6D0DC'
const TINT = '#EEF2F7'
const MUTED = '#5D7088'

const styles = StyleSheet.create({
  page: { paddingVertical: 28, paddingHorizontal: 30, fontFamily: 'Google Sans', fontWeight: 400, fontSize: 8.5, color: NAVY },
  // Header
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderBottom: `1 solid ${NAVY}`, paddingBottom: 8 },
  brand: { fontFamily: 'Google Sans', fontWeight: 700, fontSize: 30, lineHeight: 1.2, minHeight: 38, flexShrink: 0, letterSpacing: -0.8 },
  brandSub: { fontFamily: 'Google Sans', fontWeight: 700, fontSize: 10, lineHeight: 1.4, marginTop: 4 },
  brandTag: { color: MUTED, fontSize: 8, lineHeight: 1.4, marginTop: 3 },
  logo: { width: 104, height: 64, objectFit: 'contain' },
  // Title + metadata
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginTop: 14 },
  title: { fontFamily: 'Google Sans', fontWeight: 700, fontSize: 19, lineHeight: 1.2, minHeight: 26, flexShrink: 0 },
  titleTag: { color: MUTED, fontSize: 8.5, lineHeight: 1.4, marginTop: 5 },
  metadata: { width: 200, borderRadius: 4, overflow: 'hidden', border: `0.6 solid ${BORDER}` },
  metaRow: { flexDirection: 'row', borderBottom: `0.5 solid ${BORDER}` },
  metaRowLast: { flexDirection: 'row' },
  metaLabel: { width: 82, paddingVertical: 4, paddingHorizontal: 7, fontSize: 7, fontFamily: 'Google Sans', fontWeight: 700, backgroundColor: TINT },
  metaValue: { flex: 1, paddingVertical: 4, paddingHorizontal: 7, fontSize: 8 },
  // Sections
  sectionHeading: { fontFamily: 'Google Sans', fontWeight: 700, fontSize: 9.5, letterSpacing: 0.6, color: NAVY, paddingBottom: 3, marginBottom: 7, borderBottom: `1 solid ${NAVY}`, marginTop: 16 },
  // Two-column container
  cols: { flexDirection: 'row', gap: 14 },
  // Card used for address / detail blocks
  card: { flex: 1, borderRadius: 4, border: `0.6 solid ${BORDER}`, overflow: 'hidden' },
  cardHead: { backgroundColor: NAVY, color: '#FFFFFF', paddingVertical: 4, paddingHorizontal: 9, fontFamily: 'Google Sans', fontWeight: 700, fontSize: 8 },
  // Info rows
  infoRow: { flexDirection: 'row', marginBottom: 3 },
  infoLabel: { width: 110, color: MUTED, fontSize: 8 },
  infoValue: { flex: 1, fontSize: 8.5 },
  // Totals
  totals: { marginTop: 16, backgroundColor: NAVY, color: '#FFFFFF', borderRadius: 5, paddingHorizontal: 14, paddingVertical: 6 },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 3, fontSize: 9 },
  grandTotal: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTop: '0.7 solid #FFFFFF', paddingTop: 6, paddingBottom: 2, marginTop: 3, fontFamily: 'Google Sans', fontWeight: 700, fontSize: 11 },
  grandAmount: { fontSize: 16 },
  // Closing
  thanks: { marginTop: 16, textAlign: 'center', lineHeight: 1.4, fontSize: 7.5 },
  closingHeading: { fontFamily: 'Google Sans', fontWeight: 700, fontSize: 8.5, marginBottom: 3 },
  footer: { flexDirection: 'row', borderTop: `0.7 solid ${BORDER}`, marginTop: 12, paddingTop: 7, fontSize: 6.8, lineHeight: 1.4 },
  legal: { width: '50%', paddingRight: 12 },
  contacts: { width: '50%', paddingLeft: 12, textAlign: 'right' },
  bold: { fontFamily: 'Google Sans', fontWeight: 700 },
})

export interface RemovalsReceiptRecord {
  id: string
  docType: string
  status?: string
  invoiceNumber?: string
  receiptNumber?: string
  customerName?: string
  email?: string
  phone?: string
  postcode?: string
  address?: string
  notes?: string
  removalDate?: string
  totalPrice?: string
  price?: string
  advance?: string
  advanceDate?: string
  paymentMethod?: 'card' | 'cash' | 'both' | string
  cardAmount?: string
  cashAmount?: string
  orderId?: string
  createdAt?: Timestamp | null
}

// ---------- helpers ----------
const has = (s?: string) => !!s && s.trim().length > 0
const clean = (s?: string) => (s ? s.trim() : '')
const amount = (input?: string) =>
  has(input) && Number.isFinite(Number(input))
    ? Number(input).toLocaleString('en-GB', { style: 'currency', currency: 'GBP' })
    : ''
const dateFmt = (input?: string) => {
  if (!has(input)) return ''
  const parsed = new Date(`${input!.split('T')[0]}T00:00:00`)
  return isNaN(parsed.getTime()) ? input! : parsed.toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' })
}
const paymentLabel = (method?: string) =>
  method === 'card' ? 'Card' : method === 'cash' ? 'Cash' : method === 'both' ? 'Card and Cash' : ''

const COMPANY = REMOVALS_QUOTATION_COMPANY_DETAILS

function DetailRows({ rows }: { rows: { label: string; value: string }[] }) {
  return (
    <>
      {rows.map((row, index) => (
        <View key={row.label} style={index === rows.length - 1 ? styles.metaRowLast : styles.metaRow} wrap={false}>
          <Text style={{ ...styles.metaLabel, width: '40%', paddingVertical: 6, paddingHorizontal: 9 }}>{row.label.toUpperCase()}</Text>
          <Text style={{ ...styles.metaValue, paddingVertical: 6, paddingHorizontal: 9 }}>{row.value}</Text>
        </View>
      ))}
    </>
  )
}

export function RemovalsReceiptPdfDocument({ receipt }: { receipt: RemovalsReceiptRecord }) {
  const company = COMPANY

  // Metadata rows (hide blanks)
  const metaRows = [
    ['RECEIPT NO.', clean(receipt.receiptNumber || receipt.invoiceNumber)],
    ['RECEIPT DATE', dateFmt(receipt.removalDate)],
    ['STATUS', receipt.status ? receipt.status.toUpperCase() : ''],
  ].filter(([, v]) => has(v))

  // Customer fields (hide blanks)
  const customerFields = [
    { label: 'Name', value: receipt.customerName },
    { label: 'Phone', value: receipt.phone },
    { label: 'Email', value: receipt.email },
  ].filter((f) => has(f.value))

  const hasAddress = has(receipt.address) || has(receipt.postcode)

  // Payment rows
  const paymentRows = [
    { label: 'Payment method', value: paymentLabel(receipt.paymentMethod) },
    ...(receipt.paymentMethod === 'both'
      ? [
          { label: 'Card amount', value: amount(receipt.cardAmount) },
          { label: 'Cash amount', value: amount(receipt.cashAmount) },
        ]
      : []),
    { label: 'Advance received', value: amount(receipt.advance) },
    { label: 'Advance date', value: dateFmt(receipt.advanceDate) },
  ].filter((f) => has(f.value))

  // Totals
  const total = Number(receipt.totalPrice ?? receipt.price)
  const hasTotal = has(receipt.totalPrice ?? receipt.price) && Number.isFinite(total)
  const placeholder = 'To be confirmed'

  return (
    <Document title={`Removals Receipt ${receipt.receiptNumber || receipt.invoiceNumber || ''}`} author={company.companyName}>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header} wrap={false}>
          <View>
            <Text style={styles.brand}>WEONE</Text>
            <Text style={styles.brandSub}>REMOVALS &amp; CLEARANCES LTD</Text>
            <Text style={styles.brandTag}>Nationwide Services on House Moves &amp; House Clearances</Text>
          </View>
          <Image src={logo} style={styles.logo} />
        </View>

        {/* Title + metadata */}
        <View style={styles.titleRow} wrap={false}>
          <View style={{ width: 315, flexShrink: 0 }}>
            <Text style={styles.title}>REMOVAL RECEIPT</Text>
            <Text style={styles.titleTag}>Payment received for removal services</Text>
          </View>
          {!!metaRows.length && (
            <View style={styles.metadata}>
              {metaRows.map(([label, text], i) => (
                <View key={label} style={i === metaRows.length - 1 ? styles.metaRowLast : styles.metaRow}>
                  <Text style={styles.metaLabel}>{label}</Text>
                  <Text style={styles.metaValue}>{text}</Text>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* Customer + service address */}
        {(!!customerFields.length || hasAddress) && (
          <>
            <Text style={styles.sectionHeading} minPresenceAhead={45}>CUSTOMER DETAILS</Text>
            <View style={styles.cols}>
              {!!customerFields.length && (
                <View style={{ flex: 1, borderRadius: 4, overflow: 'hidden', border: `0.6 solid ${BORDER}`, alignSelf: 'flex-start' }}>
                  {customerFields.map((f, index) => (
                    <View key={f.label} style={index === customerFields.length - 1 ? styles.metaRowLast : styles.metaRow} wrap={false}>
                      <Text style={{ ...styles.metaLabel, width: '35%', paddingVertical: 6, paddingHorizontal: 9 }}>{f.label.toUpperCase()}</Text>
                      <Text style={{ ...styles.metaValue, paddingVertical: 6, paddingHorizontal: 9 }}>{clean(f.value)}</Text>
                    </View>
                  ))}
                </View>
              )}
              {hasAddress && (
                <View style={{ ...styles.card, alignSelf: 'flex-start' }}>
                  <Text style={styles.cardHead}>SERVICE ADDRESS</Text>
                  <DetailRows
                    rows={[
                      { label: 'Address', value: clean(receipt.address) },
                      { label: 'Postcode', value: clean(receipt.postcode) },
                    ].filter((row) => has(row.value))}
                  />
                </View>
              )}
            </View>
          </>
        )}

        {/* Payment details */}
        {(!!paymentRows.length || has(receipt.notes)) && (
          <>
            <Text style={styles.sectionHeading} minPresenceAhead={30}>PAYMENT DETAILS</Text>
            {paymentRows.map((row) => (
              <View key={row.label} style={styles.infoRow} wrap={false}>
                <Text style={styles.infoLabel}>{row.label}</Text>
                <Text style={styles.infoValue}>{row.value}</Text>
              </View>
            ))}
            {has(receipt.notes) && (
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Notes</Text>
                <Text style={styles.infoValue}>{clean(receipt.notes)}</Text>
              </View>
            )}
          </>
        )}

        {/* Totals */}
        <View style={styles.totals} wrap={false}>
          <View style={{ ...styles.grandTotal, borderTop: 'none', paddingTop: 3, marginTop: 0 }}>
            <Text>TOTAL AMOUNT</Text>
            <Text style={styles.grandAmount}>{hasTotal ? amount(String(total)) : placeholder}</Text>
          </View>
        </View>

        {/* Closing */}
        <View style={styles.thanks} wrap={false}>
          <Text style={styles.closingHeading}>THANK YOU FOR CHOOSING WE ONE</Text>
          <Text>{company.thankYou}</Text>
        </View>
        <View style={styles.footer} wrap={false}>
          <View style={styles.legal}>
            <Text style={styles.bold}>WE ONE REMOVALS &amp; CLEARANCES LTD</Text>
            <Text>Company No. {company.companyNumber}</Text>
            <Text>Waste Carrier No. {company.wasteCarrierNumber}</Text>
          </View>
          <View style={styles.contacts}>
            <Text>{company.phone.split('/')[0].trim()}</Text>
            <Text>{company.email}</Text>
            <Text>{company.website}</Text>
          </View>
        </View>
      </Page>
    </Document>
  )
}
