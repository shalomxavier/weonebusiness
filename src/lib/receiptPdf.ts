import { createElement, ReactElement } from 'react'
import { DocumentProps, pdf } from '@react-pdf/renderer'
import { RemovalsReceiptPdfDocument, RemovalsReceiptRecord } from '../components/RemovalsReceiptPdf'

export async function createRemovalsReceiptPdfBlob(receipt: RemovalsReceiptRecord) {
  return pdf(createElement(RemovalsReceiptPdfDocument, { receipt }) as ReactElement<DocumentProps>).toBlob()
}

export async function downloadRemovalsReceiptPdf(receipt: RemovalsReceiptRecord) {
  const blob = await createRemovalsReceiptPdfBlob(receipt)
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  const number = (receipt.receiptNumber || receipt.invoiceNumber)?.trim().replace(/[^a-zA-Z0-9_-]+/g, '-')
  anchor.download = `Receipt-${number || 'Draft'}.pdf`
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  URL.revokeObjectURL(url)
}
