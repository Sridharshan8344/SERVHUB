import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Page, Text, View, Document, StyleSheet, PDFDownloadLink } from '@react-pdf/renderer';
import { ArrowLeft, Download, RefreshCw } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import api from '../api/client';

const styles = StyleSheet.create({
  page: { fontFamily: 'Helvetica', fontSize: 10, color: '#1e293b', padding: 40, backgroundColor: '#ffffff' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 30, paddingBottom: 20, borderBottomWidth: 2, borderBottomColor: '#0B2545' },
  brandBlock: { flexDirection: 'column', gap: 4 },
  brandName: { fontSize: 26, fontFamily: 'Helvetica-Bold', color: '#0066FF' },
  brandGreen: { color: '#00C853' },
  tagline: { fontSize: 9, color: '#64748b', letterSpacing: 1 },
  invoiceTitle: { fontSize: 20, fontFamily: 'Helvetica-Bold', color: '#0B2545', textAlign: 'right' },
  invoiceNum: { fontSize: 10, color: '#64748b', textAlign: 'right', marginTop: 4 },
  section: { marginBottom: 16 },
  sectionTitle: { fontSize: 9, fontFamily: 'Helvetica-Bold', color: '#0B2545', textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 8, paddingBottom: 4, borderBottomWidth: 1, borderBottomColor: '#e2e8f0' },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  label: { color: '#64748b', fontSize: 9 },
  value: { fontFamily: 'Helvetica-Bold', color: '#0f172a', fontSize: 9 },
  table: { marginTop: 8 },
  tableHeader: { flexDirection: 'row', backgroundColor: '#0B2545', padding: '8 12', borderRadius: 4, marginBottom: 4 },
  tableHeaderText: { color: '#ffffff', fontSize: 9, fontFamily: 'Helvetica-Bold', flex: 1 },
  tableRow: { flexDirection: 'row', padding: '8 12', backgroundColor: '#f8fafc', marginBottom: 2, borderRadius: 4 },
  tableCell: { fontSize: 9, color: '#0f172a', flex: 1 },
  totalBox: { backgroundColor: '#0B2545', padding: '12 16', borderRadius: 8, marginTop: 12 },
  totalLabel: { color: '#93c5fd', fontSize: 9, marginBottom: 2 },
  totalValue: { color: '#00C853', fontSize: 22, fontFamily: 'Helvetica-Bold' },
  footer: { marginTop: 40, paddingTop: 16, borderTopWidth: 1, borderTopColor: '#e2e8f0', flexDirection: 'row', justifyContent: 'space-between' },
  footerText: { color: '#94a3b8', fontSize: 8 },
  stamp: { backgroundColor: '#00C853', padding: '6 16', borderRadius: 20, alignSelf: 'flex-end' },
  stampText: { color: '#fff', fontSize: 9, fontFamily: 'Helvetica-Bold' },
  twoCol: { flexDirection: 'row', gap: 20, marginBottom: 16 },
  col: { flex: 1, backgroundColor: '#f8fafc', padding: 12, borderRadius: 8 },
});

interface InvoiceData {
  id: number; invoice_number: string; created_at: string; total_amount: number;
  customer_name: string; customer_email: string; customer_phone: string; customer_location: string;
  company_name: string; provider_email: string; provider_location: string; category_name: string;
  notes: string | null;
}

const TAX_RATE = 0.09; // 9% CGST + 9% SGST

const InvoicePDF: React.FC<{ data: InvoiceData }> = ({ data }) => {
  const baseAmount = data.total_amount / (1 + TAX_RATE * 2);
  const cgst = baseAmount * TAX_RATE;
  const sgst = baseAmount * TAX_RATE;

  return (
    <Document title={`ServHub Invoice ${data.invoice_number}`} author="ServHub" subject="Tax Invoice">
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.brandBlock}>
            <Text style={styles.brandName}>
              <Text style={{ color: '#0066FF' }}>Serv</Text>
              <Text style={{ color: '#00C853' }}>Hub</Text>
            </Text>
            <Text style={styles.tagline}>FIND. BOOK. FIX.</Text>
            <Text style={[styles.label, { marginTop: 6 }]}>servhub.in  |  support@servhub.in</Text>
          </View>
          <View>
            <Text style={styles.invoiceTitle}>TAX INVOICE</Text>
            <Text style={styles.invoiceNum}>{data.invoice_number}</Text>
            <Text style={[styles.label, { textAlign: 'right', marginTop: 4 }]}>
              Date: {new Date(data.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
            </Text>
            <View style={[styles.stamp, { marginTop: 8 }]}>
              <Text style={styles.stampText}>✓ PAID</Text>
            </View>
          </View>
        </View>

        {/* Parties */}
        <View style={styles.twoCol}>
          <View style={styles.col}>
            <Text style={styles.sectionTitle}>Bill To (Customer)</Text>
            <Text style={[styles.value, { fontSize: 11, marginBottom: 4 }]}>{data.customer_name}</Text>
            <Text style={styles.label}>{data.customer_email}</Text>
            <Text style={styles.label}>{data.customer_phone}</Text>
            <Text style={styles.label}>📍 {data.customer_location}</Text>
          </View>
          <View style={styles.col}>
            <Text style={styles.sectionTitle}>Service Provider</Text>
            <Text style={[styles.value, { fontSize: 11, marginBottom: 4 }]}>{data.company_name}</Text>
            <Text style={styles.label}>{data.provider_email}</Text>
            <Text style={styles.label}>📍 {data.provider_location}</Text>
            <Text style={styles.label}>Category: {data.category_name}</Text>
          </View>
        </View>

        {/* Services Table */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Services Rendered</Text>
          <View style={styles.table}>
            <View style={styles.tableHeader}>
              <Text style={[styles.tableHeaderText, { flex: 3 }]}>Description</Text>
              <Text style={[styles.tableHeaderText, { flex: 1 }]}>HSN</Text>
              <Text style={[styles.tableHeaderText, { flex: 1, textAlign: 'right' }]}>Amount</Text>
            </View>
            <View style={styles.tableRow}>
              <Text style={[styles.tableCell, { flex: 3 }]}>
                {data.category_name} — Home Service Visit{data.notes ? `\n"${data.notes}"` : ''}
              </Text>
              <Text style={[styles.tableCell, { flex: 1 }]}>998719</Text>
              <Text style={[styles.tableCell, { flex: 1, textAlign: 'right' }]}>
                ₹{baseAmount.toFixed(2)}
              </Text>
            </View>
          </View>
        </View>

        {/* Tax Summary */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Tax Breakup</Text>
          {[
            { label: 'Subtotal (Base Amount)', value: `₹${baseAmount.toFixed(2)}` },
            { label: 'CGST @ 9%', value: `₹${cgst.toFixed(2)}` },
            { label: 'SGST @ 9%', value: `₹${sgst.toFixed(2)}` },
          ].map(({ label, value }) => (
            <View key={label} style={styles.row}>
              <Text style={styles.label}>{label}</Text>
              <Text style={styles.value}>{value}</Text>
            </View>
          ))}
          <View style={styles.totalBox}>
            <Text style={styles.totalLabel}>Total Amount Payable</Text>
            <Text style={styles.totalValue}>₹{data.total_amount.toFixed(2)}</Text>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            This is a computer-generated invoice. No signature required.{'\n'}
            ServHub — Find. Book. Fix. | www.servhub.in
          </Text>
          <Text style={styles.footerText}>Thank you for choosing ServHub! 🙏</Text>
        </View>
      </Page>
    </Document>
  );
};

const InvoicePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [data, setData] = useState<InvoiceData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    api.get(`/bookings/${id}`).then(r => { setData(r.data); setLoading(false); }).catch(() => setLoading(false));
  }, [id]);

  if (loading) return (
    <div className="min-h-screen bg-white flex flex-col"><Navbar />
      <div className="flex-1 flex items-center justify-center"><RefreshCw size={32} className="animate-spin text-brand-deepblue" /></div>
    </div>
  );

  if (!data) return (
    <div className="min-h-screen bg-white flex flex-col"><Navbar />
      <div className="flex-1 flex items-center justify-center text-slate-700 font-bold">Booking not found</div>
    </div>
  );

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <Navbar />
      <main className="flex-1 max-w-2xl mx-auto w-full px-4 sm:px-6 py-8">
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-slate-500 hover:text-brand-deepblue transition-colors mb-6 text-sm font-semibold">
          <ArrowLeft size={16} /> Back to Booking
        </button>

        <div className="bg-white border border-slate-200 rounded-3xl p-8 shadow-sm">
          <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100">
            <div>
              <h2 className="text-2xl font-black text-slate-900">Tax Invoice</h2>
              <p className="text-slate-400 text-sm font-mono font-bold">{data.invoice_number}</p>
            </div>
            <span className="px-3.5 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full text-xs font-black">✓ COMPLETED</span>
          </div>

          {/* Preview */}
          <div className="space-y-3.5 mb-8">
            {[
              { label: 'Customer', value: data.customer_name },
              { label: 'Provider', value: data.company_name },
              { label: 'Service Category', value: data.category_name },
              { label: 'Invoice Date', value: new Date(data.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) },
            ].map(({ label, value }) => (
              <div key={label} className="flex justify-between py-2 border-b border-slate-100 text-sm">
                <span className="text-slate-500 font-medium">{label}</span>
                <span className="text-slate-900 font-bold">{value}</span>
              </div>
            ))}
            <div className="flex justify-between py-2 border-b border-slate-100 text-sm">
              <span className="text-slate-500 font-medium">CGST (9%)</span>
              <span className="text-slate-800 font-semibold">₹{(data.total_amount / 1.18 * 0.09).toFixed(2)}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-slate-100 text-sm">
              <span className="text-slate-500 font-medium">SGST (9%)</span>
              <span className="text-slate-800 font-semibold">₹{(data.total_amount / 1.18 * 0.09).toFixed(2)}</span>
            </div>
            <div className="flex justify-between py-3 pt-4">
              <span className="text-slate-900 font-black text-lg">Total Amount</span>
              <span className="text-brand-deepblue font-black text-2xl">₹{data.total_amount.toFixed(2)}</span>
            </div>
          </div>

          {React.createElement(PDFDownloadLink as any, {
            document: <InvoicePDF data={data} />,
            fileName: `${data.invoice_number}.pdf`,
            children: ({ loading: pdfLoading }: any) => (
              <button disabled={pdfLoading}
                className="w-full py-4 bg-gradient-to-r from-brand-deepblue to-brand-blue text-white font-bold rounded-2xl flex items-center justify-center gap-2 hover:opacity-95 active:scale-[0.98] transition-all disabled:opacity-50 shadow-md">
                {pdfLoading ? <RefreshCw size={16} className="animate-spin" /> : <><Download size={18} /> Download Official PDF Invoice</>}
              </button>
            )
          })}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default InvoicePage;
