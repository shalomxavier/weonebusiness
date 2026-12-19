import { Document, Font, Image, Page, Path, Rect, StyleSheet, Svg, Text, View } from '@react-pdf/renderer'
import googleSansRegular from '@fontsource/google-sans/files/google-sans-latin-400-normal.woff?url'
import googleSansBold from '@fontsource/google-sans/files/google-sans-latin-700-normal.woff?url'
import { DEFAULT_INCLUDED_SERVICES, INCLUDED_SERVICE_DETAILS, MovingFromDetails, MovingToDetails, RemovalsQuotationRecord, REMOVALS_QUOTATION_COMPANY_DETAILS, CustomNote } from './NewDocumentModal'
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
  section: { marginTop: 16 },
  heading: { fontFamily: 'Google Sans', fontWeight: 700, fontSize: 9.5, letterSpacing: 0.6, color: NAVY, paddingBottom: 3, marginBottom: 7, borderBottom: `1 solid ${NAVY}` },
  // Headings sit directly on the page (not inside a section View) so minPresenceAhead can move them with their content
  sectionHeading: { fontFamily: 'Google Sans', fontWeight: 700, fontSize: 9.5, letterSpacing: 0.6, color: NAVY, paddingBottom: 3, marginBottom: 7, borderBottom: `1 solid ${NAVY}`, marginTop: 16 },
  // Generic label/value field
  field: { flexDirection: 'row', marginBottom: 2.5 },
  fieldLabel: { width: 96, color: MUTED, fontSize: 8 },
  fieldValue: { flex: 1, fontSize: 8.5 },
  // Two-column container
  cols: { flexDirection: 'row', gap: 14 },
  col: { flex: 1 },
  // Card used for property / address blocks
  card: { flex: 1, borderRadius: 4, border: `0.6 solid ${BORDER}`, overflow: 'hidden' },
  cardHead: { backgroundColor: NAVY, color: '#FFFFFF', paddingVertical: 4, paddingHorizontal: 9, fontFamily: 'Google Sans', fontWeight: 700, fontSize: 8 },
  cardBody: { padding: 9 },
  addressLine: { fontSize: 8.5, marginBottom: 1 },
  descriptor: { fontSize: 8, color: MUTED, marginTop: 2 },
  // Feature / notes rows inside a property card
  groupLabel: { fontFamily: 'Google Sans', fontWeight: 700, fontSize: 8, marginTop: 7, marginBottom: 2 },
  featureRow: { flexDirection: 'row', marginBottom: 2 },
  featureName: { width: 110, fontSize: 8 },
  featureNotes: { flex: 1, fontSize: 8, color: MUTED },
  customTitle: { fontFamily: 'Google Sans', fontWeight: 700, fontSize: 8 },
  customNote: { fontSize: 8, color: MUTED, marginBottom: 3 },
  // Services
  servicesWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  serviceCard: { width: '31.8%', flexDirection: 'row', padding: 8, borderRadius: 4, border: `0.6 solid ${BORDER}`, backgroundColor: '#F7F9FC' },
  serviceText: { flex: 1, marginLeft: 7 },
  serviceLabel: { fontFamily: 'Google Sans', fontWeight: 700, fontSize: 7.5 },
  serviceDesc: { fontSize: 7, color: MUTED, marginTop: 1, lineHeight: 1.35 },
  // Packing / additional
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

// ---------- helpers ----------
const has = (s?: string) => !!s && s.trim().length > 0
const clean = (s?: string) => (s ? s.trim() : '')
const cleanList = (arr?: string[]) => (arr || []).map((x) => clean(x)).filter(Boolean)
const cleanCustom = (arr?: CustomNote[]) =>
  (arr || []).map((c) => ({ title: clean(c?.title), note: clean(c?.note) })).filter((c) => c.title || c.note)
const isYes = (v?: string) => v === 'yes'
const showFeature = (value?: string, notes?: string) => isYes(value) || has(notes)
const amount = (input?: string) =>
  has(input) && Number.isFinite(Number(input))
    ? Number(input).toLocaleString('en-GB', { style: 'currency', currency: 'GBP' })
    : ''
const dateFmt = (input?: string) => {
  if (!has(input)) return ''
  const parsed = new Date(`${input!.split('T')[0]}T00:00:00`)
  return isNaN(parsed.getTime()) ? input! : parsed.toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' })
}

type Details = Partial<MovingFromDetails & MovingToDetails>

const propertyDescriptor = (d?: Details): string => {
  if (!d) return ''
  const parts: string[] = []
  if (d.propertyType === 'house') parts.push('House')
  else if (d.propertyType === 'flat') parts.push('Flat')
  if (has(d.bedrooms)) parts.push(`${clean(d.bedrooms)} bedroom${clean(d.bedrooms) === '1' ? '' : 's'}`)
  if (d.propertyType === 'house' && has(d.storeys)) parts.push(`${clean(d.storeys)} storey${clean(d.storeys) === '1' ? '' : 's'}`)
  if (d.propertyType === 'flat' && has(d.floor)) parts.push(`Floor ${clean(d.floor)}`)
  if (d.propertyType === 'flat') parts.push(`Lift: ${isYes(d.lift) ? 'Yes' : 'No'}`)
  return parts.join('  ·  ')
}

// Build the list of feature rows applicable to a property side
type Feature = { label: string; value?: string; notes?: string }
const fromFeatures = (d?: Partial<MovingFromDetails>): Feature[] => [
  { label: 'Kitchen', value: d?.kitchen, notes: d?.kitchenNotes },
  { label: 'Utility room', value: d?.utilityRoom, notes: d?.utilityRoomNotes },
  { label: 'Conservatory', value: d?.conservatory, notes: d?.conservatoryNotes },
  { label: 'Downstairs hallway', value: d?.downstairsHallway, notes: d?.downstairsHallwayNotes },
  { label: 'Upstairs hallway', value: d?.upstairsHallway, notes: d?.upstairsHallwayNotes },
  { label: 'Garage', value: d?.garage, notes: d?.garageNotes },
  { label: 'Garden shed', value: d?.gardenShed, notes: d?.gardenShedNotes },
  { label: 'Garden furniture', value: d?.gardenFurniture, notes: d?.gardenFurnitureNotes },
  { label: 'Dismantling required', value: d?.dismantlingRequired, notes: d?.dismantlingNotes },
]
const toFeatures = (d?: Partial<MovingToDetails>): Feature[] => [
  { label: 'Garage', value: d?.garage, notes: d?.garageNotes },
  { label: 'Garden shed', value: d?.gardenShed, notes: d?.gardenShedNotes },
  { label: 'Garden furniture', value: d?.gardenFurniture, notes: d?.gardenFurnitureNotes },
  { label: 'Assembly required', value: d?.assemblyRequired, notes: d?.assemblyNotes },
]

// ---------- small components ----------
function DetailRows({ rows }: { rows: { label: string; value: string }[] }) {
  return (
    <>
      {rows.map((row, index) => (
        <View key={`${index}-${row.label}`} style={index === rows.length - 1 ? styles.metaRowLast : styles.metaRow} wrap={false}>
          <Text style={{ ...styles.metaLabel, width: '40%', paddingVertical: 6, paddingHorizontal: 9 }}>{row.label.toUpperCase()}</Text>
          <Text style={{ ...styles.metaValue, paddingVertical: 6, paddingHorizontal: 9 }}>{row.value}</Text>
        </View>
      ))}
    </>
  )
}

function FeatureList({ features }: { features: Feature[] }) {
  const visible = features.filter((f) => showFeature(f.value, f.notes))
  if (!visible.length) return null
  return (
    <DetailRows rows={visible.map((f) => ({ label: f.label, value: has(f.notes) ? clean(f.notes) : 'Yes' }))} />
  )
}

function roomRows(groups: { label: string; notes?: string[] }[]): Feature[] {
  return groups.flatMap((g) => {
    const list = cleanList(g.notes)
    return list.map((note, i) => ({
      label: list.length > 1 ? `${g.label} ${i + 1}` : g.label,
      notes: note,
    }))
  })
}

function CustomNotesList({ items }: { items?: CustomNote[] }) {
  const list = cleanCustom(items)
  if (!list.length) return null
  return (
    <>
      <Text style={{ ...styles.groupLabel, marginTop: 0, marginBottom: 0, paddingVertical: 6, paddingHorizontal: 9, borderBottom: `0.5 solid ${BORDER}` }} minPresenceAhead={24}>Additional details</Text>
      {list.map((c, index) => (
        <View key={index} style={index === list.length - 1 ? styles.metaRowLast : styles.metaRow} wrap={false}>
          <Text style={{ ...styles.metaLabel, width: '40%', paddingVertical: 6, paddingHorizontal: 9 }}>{c.title.toUpperCase()}</Text>
          <View style={{ flex: 1 }}>
            {c.note.split(/\r\n|\r|\n/).map((line, lineIndex, lines) => (
              <View key={lineIndex} style={lineIndex === lines.length - 1 ? styles.metaRowLast : styles.metaRow}>
                <Text style={{ ...styles.metaValue, paddingVertical: 6, paddingHorizontal: 9 }}>{line || ' '}</Text>
              </View>
            ))}
          </View>
        </View>
      ))}
    </>
  )
}

function ServiceIcon({ service }: { service: keyof typeof INCLUDED_SERVICE_DETAILS }) {
  return (
    <Svg width={26} height={26} viewBox="0 0 32 32">
      {service === 'safeTransportation' ? <>
        <Path d="M2 7H20V23H2Z M20 13H26L30 19V23H20 M22 15H25L28 19H22Z" stroke={NAVY} strokeWidth={1.5} fill="none" />
        <Path d="M7 21A3 3 0 1 0 7 27A3 3 0 1 0 7 21 M25 21A3 3 0 1 0 25 27A3 3 0 1 0 25 21" fill="#FFFFFF" stroke={NAVY} strokeWidth={1.5} />
      </> : service === 'loadingUnloading' ? <>
        <Path d="M3 4H7L11 25H28 M10 21H25V9H9 M16 9V14H20V9 M15 27A2 2 0 1 0 15 31A2 2 0 1 0 15 27 M25 27A2 2 0 1 0 25 31A2 2 0 1 0 25 27" stroke={NAVY} strokeWidth={1.5} fill="none" />
      </> : service === 'equippedVans' ? <>
        <Path d="M8 6H28V22H12V12H8Z M8 12H5L2 18V23H12 M5 14H8V18H3 M9 20H10 M12 23H28 M26 8V20" stroke={NAVY} strokeWidth={1.5} fill="none" />
        <Path d="M7 21A2.5 2.5 0 1 0 7 26A2.5 2.5 0 1 0 7 21 M22 21A2.5 2.5 0 1 0 22 26A2.5 2.5 0 1 0 22 21" stroke={NAVY} strokeWidth={1.5} fill="#F7F9FC" />
        <Path d="M28 20V27H31 M25 24L28 27 M27 29H31" stroke={NAVY} strokeWidth={1.5} fill="none" />
      </> : service === 'professionalCrew' ? <>
        <Path d="M16 3A4 4 0 1 0 16 11A4 4 0 1 0 16 3 M6 7A3 3 0 1 0 6 13A3 3 0 1 0 6 7 M26 7A3 3 0 1 0 26 13A3 3 0 1 0 26 7 M9 29V21C9 12 23 12 23 21V29Z M2 27V21C2 17 5 15 9 17 M30 27V21C30 17 27 15 23 17 M13 16L16 20L19 16 M16 20V28" stroke={NAVY} strokeWidth={1.5} fill="none" />
      </> : service === 'removalBlankets' ? <>
        <Rect x={5} y={4} width={22} height={24} rx={2} stroke={NAVY} strokeWidth={1.5} fill="none" />
        <Path d="M5 22H27 M8 4L27 23 M5 10L23 28 M5 18L15 28 M16 4L27 15 M24 4L5 23 M27 10L9 28 M27 18L17 28 M16 4L5 15" stroke={NAVY} strokeWidth={1} fill="none" />
      </> : service === 'protectiveCovers' ? <>
        <Path d="M6 17V10C6 6 26 6 26 10V17 M6 15C2 15 2 18 3 20V26H29V20C30 18 30 15 26 15 M7 26V29 M25 26V29 M7 21H25 M11 9L9 24 M21 9L23 24 M10 4C15 2 21 3 25 5" stroke={NAVY} strokeWidth={1.5} fill="none" />
      </> : service === 'shrinkWrapping' ? <>
        <Path d="M6 5C6 2 16 2 16 5V25C16 28 6 28 6 25Z M6 5C6 8 16 8 16 5 M6 23C6 20 16 20 16 23 M11 1V3 M11 28V31 M16 9L28 12V28L16 25 M19 13L25 15 M19 18L25 20 M19 23L25 25" stroke={NAVY} strokeWidth={1.5} fill="none" />
      </> : service === 'floorProtection' ? <>
        <Path d="M3 19L15 12L29 20L17 28Z M3 23L17 31L29 23 M10 15L23 23 M10 24L23 16 M5 17V9C5 5 15 5 15 9V12 M5 9C5 12 15 12 15 9" stroke={NAVY} strokeWidth={1.5} fill="none" />
      </> : null}
    </Svg>
  )
}

// Returns true if a property side has any renderable content beyond the address card header
function propertyHasContent(features: Feature[], groups: string[][], customs: CustomNote[]): boolean {
  if (features.some((f) => showFeature(f.value, f.notes))) return true
  if (groups.some((g) => cleanList(g).length > 0)) return true
  if (cleanCustom(customs).length > 0) return true
  return false
}

// Repeats on every page a card spans; continuation pages get a "(continued)" suffix.
// Pagination first calls render without totalPages, then once per final page in page order.
function CardHeader({ title }: { title: string }) {
  let startPage: number | undefined
  return (
    <Text
      style={styles.cardHead}
      fixed
      render={({ pageNumber, totalPages }) => {
        if (!totalPages) return title
        startPage ??= pageNumber
        return pageNumber > startPage ? `${title} (continued)` : title
      }}
    />
  )
}

function AddressCard({ title, details }: { title: string; details?: Details }) {
  const desc = propertyDescriptor(details)
  const hasAny = has(details?.address) || has(details?.postcode) || !!desc
  return (
    <View style={styles.card}>
      <CardHeader title={title} />
      <DetailRows rows={hasAny ? [
        { label: 'Address', value: clean(details?.address) },
        { label: 'Postcode', value: clean(details?.postcode) },
        { label: 'Property', value: desc },
      ].filter((row) => has(row.value)) : [{ label: 'Address', value: 'Not provided' }]} />
    </View>
  )
}

function PropertyCard({
  title,
  details,
  features,
  bedroomBathroomGroups,
  half,
}: {
  title: string
  details?: Details
  features: Feature[]
  bedroomBathroomGroups: { label: string; notes?: string[] }[]
  half?: boolean
}) {
  const groupArrays = bedroomBathroomGroups.map((g) => g.notes || [])
  const visibleFeatures = [...features, ...roomRows(bedroomBathroomGroups)].filter((f) => showFeature(f.value, f.notes))
  if (!propertyHasContent(features, groupArrays, details?.customNotes || [])) return null
  // A fixed half width keeps the column size on pages where the other card has already ended
  const { flex: _flex, ...cardWithoutFlex } = styles.card
  return (
    <View style={half ? { ...cardWithoutFlex, width: '48.69%' } : styles.card}>
      <CardHeader title={title} />
      <FeatureList features={visibleFeatures} />
      {!!cleanCustom(details?.customNotes).length && (
        <View style={visibleFeatures.length ? { borderTop: `0.5 solid ${BORDER}` } : {}}>
          <CustomNotesList items={details?.customNotes} />
        </View>
      )}
    </View>
  )
}

export function RemovalsQuotationPdfDocument({ quotation }: { quotation: RemovalsQuotationRecord }) {
  const company = REMOVALS_QUOTATION_COMPANY_DETAILS
  const from = quotation.movingFrom
  const to = quotation.movingTo

  // Metadata rows (hide blanks)
  const metaRows = [
    ['QUOTE NO.', clean(quotation.quoteNumber)],
    ['QUOTE DATE', dateFmt(quotation.quoteDate)],
    ['MOVE DATE', dateFmt(quotation.movingDate)],
  ].filter(([, v]) => has(v))

  // Customer fields (hide blanks)
  const customerFields = [
    { label: 'Name', value: quotation.customerName },
    { label: 'Phone', value: quotation.phone },
    { label: 'Email', value: quotation.email },
  ].filter((f) => has(f.value))

  // Logistics (operational) fields
  const logisticsFields = [
    { label: 'Vans', value: quotation.numberOfVans, note: '(Full-size Luton with Taillift)' },
    { label: 'Crew members', value: quotation.crewMembers },
  ].filter((f) => has(f.value))

  // Addresses / property
  const fromDesc = propertyDescriptor(from)
  const toDesc = propertyDescriptor(to)
  const hasAddresses =
    has(from?.address) || has(from?.postcode) || !!fromDesc || has(to?.address) || has(to?.postcode) || !!toDesc

  const fromFeat = fromFeatures(from)
  const toFeat = toFeatures(to)
  const fromGroups = [
    { label: 'Upstairs bedroom', notes: from?.upstairsBedroomNotes },
    { label: 'Downstairs bedroom', notes: from?.downstairsBedroomNotes },
    { label: 'Upstairs bathroom', notes: from?.upstairsBathroomNotes },
    { label: 'Downstairs bathroom', notes: from?.downstairsBathroomNotes },
  ]
  const fromHasProperty = propertyHasContent(
    fromFeat,
    fromGroups.map((g) => g.notes || []),
    from?.customNotes || []
  )
  const toHasProperty = propertyHasContent(toFeat, [], to?.customNotes || [])
  const hasPropertyDetails = fromHasProperty || toHasProperty

  // Services
  const services = { ...DEFAULT_INCLUDED_SERVICES, ...quotation.includedServices }
  const selectedServices = (Object.keys(INCLUDED_SERVICE_DETAILS) as (keyof typeof INCLUDED_SERVICE_DETAILS)[]).filter(
    (key) => services[key]
  )

  // Packing / additional
  const packing = quotation.packingRequired === 'yes'
  const packingDate = packing
    ? quotation.packingDay === 'different_date'
      ? dateFmt(quotation.packingDate)
      : dateFmt(quotation.movingDate)
    : ''
  const hasAdditionalSection =
    packing || has(quotation.additionalNotes)

  // Totals (always shown)
  const movingPrice = Number(quotation.totalMovingPrice)
  const packingCost = packing ? Number(quotation.totalPackingCost) : 0
  const movingAmount = amount(quotation.totalMovingPrice)
  const hasMoving = has(quotation.totalMovingPrice) && Number.isFinite(movingPrice)
  const grand =
    hasMoving && (!packing || (has(quotation.totalPackingCost) && Number.isFinite(packingCost)))
      ? amount(String(movingPrice + (packing ? packingCost : 0)))
      : ''
  const placeholder = 'To be confirmed'

  return (
    <Document title={`House Move Quote ${quotation.quoteNumber || ''}`} author={company.companyName}>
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
            <Text style={styles.title}>HOUSE MOVE QUOTE</Text>
            <Text style={styles.titleTag}>Professional removal service quotation</Text>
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

        {/* Customer details */}
        {(!!customerFields.length || !!logisticsFields.length) && (
          <>
            <Text style={styles.sectionHeading} minPresenceAhead={45}>CUSTOMER DETAILS</Text>
            <View style={styles.cols}>
              {!!customerFields.length && (
                <View style={{ flex: 1, borderRadius: 4, overflow: 'hidden', border: `0.6 solid ${BORDER}` }}>
                  {customerFields.map((f, index) => (
                    <View key={f.label} style={index === customerFields.length - 1 ? styles.metaRowLast : styles.metaRow} wrap={false}>
                      <Text style={{ ...styles.metaLabel, width: '35%', paddingVertical: 6, paddingHorizontal: 9 }}>{f.label.toUpperCase()}</Text>
                      <Text style={{ ...styles.metaValue, paddingVertical: 6, paddingHorizontal: 9 }}>{clean(f.value)}</Text>
                    </View>
                  ))}
                </View>
              )}
              {!!logisticsFields.length && (
                <View style={{ flex: 1, alignSelf: 'flex-start', borderRadius: 4, overflow: 'hidden', border: `0.6 solid ${BORDER}` }}>
                  {logisticsFields.map((f, index) => (
                    <View key={f.label} style={index === logisticsFields.length - 1 ? styles.metaRowLast : styles.metaRow} wrap={false}>
                      <View style={{ ...styles.metaLabel, width: '70%', paddingVertical: 6, paddingHorizontal: 9 }}>
                        <Text>{f.label.toUpperCase()}</Text>
                        {'note' in f && !!f.note && <Text style={{ ...styles.descriptor, fontSize: 7, fontFamily: 'Google Sans', fontWeight: 400 }}>{f.note}</Text>}
                      </View>
                      <Text style={{ ...styles.metaValue, paddingVertical: 6, paddingHorizontal: 9 }}>{clean(f.value)}</Text>
                    </View>
                  ))}
                </View>
              )}
            </View>
          </>
        )}

        {/* Move details (addresses) */}
        {hasAddresses && (
          <>
            <Text style={styles.sectionHeading} minPresenceAhead={60}>MOVE DETAILS</Text>
            <View style={styles.cols}>
              <AddressCard title="MOVING FROM" details={from} />
              <AddressCard title="MOVING TO" details={to} />
            </View>
          </>
        )}

        {/* Property details */}
        {hasPropertyDetails && (
          <>
            <Text style={styles.sectionHeading} minPresenceAhead={60}>PROPERTY DETAILS</Text>
            <View style={{ ...styles.cols, alignItems: 'flex-start' }}>
              {fromHasProperty && (
                <PropertyCard
                  title="AT COLLECTION (MOVING FROM)"
                  details={from}
                  features={fromFeat}
                  bedroomBathroomGroups={fromGroups}
                  half={toHasProperty}
                />
              )}
              {toHasProperty && (
                <PropertyCard
                  title="AT DELIVERY (MOVING TO)"
                  details={to}
                  features={toFeat}
                  bedroomBathroomGroups={[]}
                  half={fromHasProperty}
                />
              )}
            </View>
          </>
        )}

        {/* What's included */}
        {!!selectedServices.length && (
          <View style={styles.section} wrap={false}>
            <Text style={styles.heading}>WHAT'S INCLUDED</Text>
            <View style={styles.servicesWrap}>
              {selectedServices.map((key) => (
                <View key={key} style={styles.serviceCard}>
                  <ServiceIcon service={key} />
                  <View style={styles.serviceText}>
                    <Text style={styles.serviceLabel}>{INCLUDED_SERVICE_DETAILS[key].label}</Text>
                    <Text style={styles.serviceDesc}>{INCLUDED_SERVICE_DETAILS[key].description}</Text>
                  </View>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Additional services */}
        {hasAdditionalSection && (
          <>
            <Text style={styles.sectionHeading} minPresenceAhead={30}>ADDITIONAL SERVICES</Text>
            {packing && (
              <>
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>Packing service</Text>
                  <Text style={styles.infoValue}>Included</Text>
                </View>
                {!!packingDate && (
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Packing date</Text>
                    <Text style={styles.infoValue}>
                      {quotation.packingDay === 'different_date' ? packingDate : `${packingDate} (same day as move)`}
                    </Text>
                  </View>
                )}
                {has(quotation.packingDescription) && (
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Packing details</Text>
                    <Text style={styles.infoValue}>{clean(quotation.packingDescription)}</Text>
                  </View>
                )}
                {has(quotation.packingNotes) && (
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Packing notes</Text>
                    <Text style={styles.infoValue}>{clean(quotation.packingNotes)}</Text>
                  </View>
                )}
              </>
            )}
            {has(quotation.additionalNotes) && (
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Additional notes</Text>
                <Text style={styles.infoValue}>{clean(quotation.additionalNotes)}</Text>
              </View>
            )}
          </>
        )}

        {/* Totals (always) */}
        <View style={styles.totals} wrap={false}>
          <View style={styles.totalRow}>
            <Text>TOTAL MOVING COST</Text>
            <Text>{movingAmount || placeholder}</Text>
          </View>
          {packing && (
            <View style={styles.totalRow}>
              <Text>TOTAL PACKING COST</Text>
              <Text>{amount(quotation.totalPackingCost) || placeholder}</Text>
            </View>
          )}
          <View style={styles.grandTotal}>
            <Text>TOTAL QUOTE AMOUNT</Text>
            <Text style={styles.grandAmount}>{grand || placeholder}</Text>
          </View>
        </View>

        {/* Closing */}
        <View style={styles.thanks} wrap={false}>
          <Text style={styles.closingHeading}>THANKS FOR CONSIDERING WE ONE</Text>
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
