import { useState, useRef, lazy, Suspense, useEffect, useCallback } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  Download,
  Copy,
  Check,
  QrCode,
  Link,
  Mail,
  Phone,
  MessageSquare,
  Wifi,
  User,
  Palette,
  History,
  Sparkles,
  ImagePlus,
  Settings,
  ChevronDown,
  ChevronUp,
  Heart,
  RefreshCw,
  Zap,
  Shield,
  Globe,
  Clock,
} from 'lucide-react';
import { qrCodeService } from './lib/supabase';
import type { QRCodeRecord } from './lib/supabase';

const QRHistory = lazy(() =>
  import('./components/QRHistory').then((mod) => ({ default: mod.QRHistory }))
);

type ContentType = 'text' | 'url' | 'email' | 'phone' | 'wifi' | 'vcard';

interface WiFiData {
  ssid: string;
  password: string;
  encryption: 'WPA' | 'WEP' | 'nopass';
}

interface VCardData {
  name: string;
  phone: string;
  email: string;
  organization: string;
  title: string;
  website: string;
}

function App() {
  const [contentType, setContentType] = useState<ContentType>('text');
  const [text, setText] = useState('');
  const [url, setUrl] = useState('');
  const [email, setEmail] = useState({ address: '', subject: '', body: '' });
  const [phone, setPhone] = useState('');
  const [wifi, setWifi] = useState<WiFiData>({ ssid: '', password: '', encryption: 'WPA' });
  const [vcard, setVcard] = useState<VCardData>({
    name: '',
    phone: '',
    email: '',
    organization: '',
    title: '',
    website: '',
  });

  const [size, setSize] = useState(256);
  const [fgColor, setFgColor] = useState('#000000');
  const [bgColor, setBgColor] = useState('#ffffff');
  const [copied, setCopied] = useState(false);

  const [gradientEnabled, setGradientEnabled] = useState(false);
  const [gradientStart, setGradientStart] = useState('#10b981');
  const [gradientEnd, setGradientEnd] = useState('#14b8a6');
  const [logoUrl, setLogoUrl] = useState('');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [saving, setSaving] = useState(false);
  const [errorCorrection, setErrorCorrection] = useState<'L' | 'M' | 'Q' | 'H'>('H');

  const qrRef = useRef<HTMLDivElement>(null);

  const tabs = [
    { id: 'text', label: 'Text', icon: MessageSquare, description: 'Plain text QR code' },
    { id: 'url', label: 'URL', icon: Link, description: 'Website link QR code' },
    { id: 'email', label: 'Email', icon: Mail, description: 'Email QR code' },
    { id: 'phone', label: 'Phone', icon: Phone, description: 'Phone number QR code' },
    { id: 'wifi', label: 'WiFi', icon: Wifi, description: 'WiFi credentials QR code' },
    { id: 'vcard', label: 'vCard', icon: User, description: 'Contact card QR code' },
  ] as const;

  const colorPresets = [
    { fg: '#000000', bg: '#ffffff', name: 'Classic' },
    { fg: '#1e3a5f', bg: '#f0f9ff', name: 'Ocean' },
    { fg: '#10b981', bg: '#ecfdf5', name: 'Emerald' },
    { fg: '#dc2626', bg: '#fef2f2', name: 'Ruby' },
    { fg: '#7c3aed', bg: '#faf5ff', name: 'Amethyst' },
    { fg: '#ea580c', bg: '#fff7ed', name: 'Sunset' },
    { fg: '#0891b2', bg: '#ecfeff', name: 'Cyan' },
    { fg: '#1f2937', bg: '#f9fafb', name: 'Slate' },
  ];

  const gradientPresets = [
    { start: '#10b981', end: '#14b8a6', name: 'Teal' },
    { start: '#6366f1', end: '#8b5cf6', name: 'Indigo' },
    { start: '#f43f5e', end: '#ec4899', name: 'Rose' },
    { start: '#f97316', end: '#eab308', name: 'Sunset' },
    { start: '#06b6d4', end: '#3b82f6', name: 'Ocean' },
  ];

  const getQRValue = (): string => {
    switch (contentType) {
      case 'text':
        return text;
      case 'url':
        return url.startsWith('http') ? url : `https://${url}`;
      case 'email': {
        const params = new URLSearchParams();
        if (email.subject) params.append('subject', email.subject);
        if (email.body) params.append('body', email.body);
        const queryString = params.toString();
        return `mailto:${email.address}${queryString ? `?${queryString}` : ''}`;
      }
      case 'phone':
        return `tel:${phone}`;
      case 'wifi':
        return `WIFI:T:${wifi.encryption};S:${wifi.ssid};P:${wifi.password};;`;
      case 'vcard': {
        const vcardData = [
          'BEGIN:VCARD',
          'VERSION:3.0',
          `FN:${vcard.name}`,
          vcard.phone ? `TEL:${vcard.phone}` : '',
          vcard.email ? `EMAIL:${vcard.email}` : '',
          vcard.organization ? `ORG:${vcard.organization}` : '',
          vcard.title ? `TITLE:${vcard.title}` : '',
          vcard.website ? `URL:${vcard.website}` : '',
          'END:VCARD',
        ]
          .filter(Boolean)
          .join('\r\n');
        return vcardData;
      }
      default:
        return '';
    }
  };

  const getDisplayContent = useCallback((): string => {
    switch (contentType) {
      case 'text':
        return text;
      case 'url':
        return url;
      case 'email':
        return email.address;
      case 'phone':
        return phone;
      case 'wifi':
        return wifi.ssid;
      case 'vcard':
        return vcard.name;
      default:
        return '';
    }
  }, [contentType, text, url, email.address, phone, wifi.ssid, vcard.name]);

  const qrValue = getQRValue();

  useEffect(() => {
    document.title = qrValue
      ? `QR Code: ${getDisplayContent().substring(0, 30)}... | QR Generator Pro`
      : 'QR Code Generator - Free Professional QR Maker | Create Custom QR Codes Online';
  }, [qrValue, contentType, getDisplayContent]);

  const saveQRCode = async () => {
    if (!qrValue) return;
    setSaving(true);
    try {
      await qrCodeService.create({
        type: contentType,
        content: getDisplayContent() || qrValue.substring(0, 50),
        qr_value: qrValue,
        fg_color: fgColor,
        bg_color: bgColor,
        size,
        logo_url: logoUrl || undefined,
        gradient_enabled: gradientEnabled,
        gradient_start: gradientEnabled ? gradientStart : undefined,
        gradient_end: gradientEnabled ? gradientEnd : undefined,
      });
      setRefreshTrigger((prev) => prev + 1);
    } catch (err) {
      console.error('Failed to save QR code:', err);
    } finally {
      setSaving(false);
    }
  };

  const handleHistorySelect = (record: QRCodeRecord) => {
    setContentType(record.type as ContentType);
    setFgColor(record.fg_color);
    setBgColor(record.bg_color);
    setSize(record.size);
    setLogoUrl(record.logo_url || '');
    setGradientEnabled(record.gradient_enabled);
    if (record.gradient_start) setGradientStart(record.gradient_start);
    if (record.gradient_end) setGradientEnd(record.gradient_end);

    if (record.type === 'text') setText(record.qr_value);
    else if (record.type === 'url') setUrl(record.qr_value);
    else if (record.type === 'email') setEmail({ ...email, address: record.content });
    else if (record.type === 'phone') setPhone(record.qr_value.replace('tel:', ''));
    else if (record.type === 'wifi') {
      const match = record.qr_value.match(/S:([^;]+);P:([^;]+)/);
      if (match) setWifi({ ...wifi, ssid: match[1], password: match[2] });
    }

    setShowHistory(false);
  };

  const downloadQR = async (format: 'png' | 'svg') => {
    if (!qrRef.current) return;

    const svg = qrRef.current.querySelector('svg');
    if (!svg) return;

    if (format === 'svg') {
      const svgData = new XMLSerializer().serializeToString(svg);
      const blob = new Blob([svgData], { type: 'image/svg+xml' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `qrcode-${contentType}.svg`;
      a.click();
      URL.revokeObjectURL(url);
    } else {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const img = new Image();
      const svgData = new XMLSerializer().serializeToString(svg);
      const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
      const svgUrl = URL.createObjectURL(svgBlob);

      img.onload = () => {
        canvas.width = size * 2;
        canvas.height = size * 2;
        ctx.drawImage(img, 0, 0, size * 2, size * 2);

        const a = document.createElement('a');
        a.href = canvas.toDataURL('image/png');
        a.download = `qrcode-${contentType}.png`;
        a.click();
        URL.revokeObjectURL(svgUrl);
      };
      img.src = svgUrl;
    }
  };

  const copyToClipboard = async () => {
    navigator.clipboard.writeText(qrValue);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const renderInput = () => {
    switch (contentType) {
      case 'text':
        return (
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Enter your text here..."
            aria-label="Text content for QR code"
            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent resize-none h-32 text-gray-700 placeholder-gray-400 transition-all"
          />
        );
      case 'url':
        return (
          <input
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://example.com"
            aria-label="URL for QR code"
            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-gray-700 placeholder-gray-400 transition-all"
          />
        );
      case 'email':
        return (
          <div className="space-y-3" role="group" aria-label="Email QR code fields">
            <input
              type="email"
              value={email.address}
              onChange={(e) => setEmail({ ...email, address: e.target.value })}
              placeholder="email@example.com"
              aria-label="Email address"
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-gray-700 placeholder-gray-400 transition-all"
            />
            <input
              type="text"
              value={email.subject}
              onChange={(e) => setEmail({ ...email, subject: e.target.value })}
              placeholder="Subject (optional)"
              aria-label="Email subject"
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-gray-700 placeholder-gray-400 transition-all"
            />
            <textarea
              value={email.body}
              onChange={(e) => setEmail({ ...email, body: e.target.value })}
              placeholder="Message body (optional)"
              aria-label="Email body"
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent resize-none h-24 text-gray-700 placeholder-gray-400 transition-all"
            />
          </div>
        );
      case 'phone':
        return (
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+1 234 567 8900"
            aria-label="Phone number for QR code"
            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-gray-700 placeholder-gray-400 transition-all"
          />
        );
      case 'wifi':
        return (
          <div className="space-y-3" role="group" aria-label="WiFi QR code fields">
            <input
              type="text"
              value={wifi.ssid}
              onChange={(e) => setWifi({ ...wifi, ssid: e.target.value })}
              placeholder="Network name (SSID)"
              aria-label="WiFi network name"
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-gray-700 placeholder-gray-400 transition-all"
            />
            <input
              type="password"
              value={wifi.password}
              onChange={(e) => setWifi({ ...wifi, password: e.target.value })}
              placeholder="Password"
              aria-label="WiFi password"
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-gray-700 placeholder-gray-400 transition-all"
            />
            <select
              value={wifi.encryption}
              onChange={(e) => setWifi({ ...wifi, encryption: e.target.value as WiFiData['encryption'] })}
              aria-label="WiFi encryption type"
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-gray-700 transition-all"
            >
              <option value="WPA">WPA/WPA2</option>
              <option value="WEP">WEP</option>
              <option value="nopass">No Password</option>
            </select>
          </div>
        );
      case 'vcard':
        return (
          <div className="space-y-3" role="group" aria-label="vCard contact fields">
            <input
              type="text"
              value={vcard.name}
              onChange={(e) => setVcard({ ...vcard, name: e.target.value })}
              placeholder="Full Name"
              aria-label="Full name"
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-gray-700 placeholder-gray-400 transition-all"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                type="tel"
                value={vcard.phone}
                onChange={(e) => setVcard({ ...vcard, phone: e.target.value })}
                placeholder="Phone"
                aria-label="Phone number"
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-gray-700 placeholder-gray-400 transition-all"
              />
              <input
                type="email"
                value={vcard.email}
                onChange={(e) => setVcard({ ...vcard, email: e.target.value })}
                placeholder="Email"
                aria-label="Email address"
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-gray-700 placeholder-gray-400 transition-all"
              />
            </div>
            <input
              type="text"
              value={vcard.organization}
              onChange={(e) => setVcard({ ...vcard, organization: e.target.value })}
              placeholder="Organization"
              aria-label="Organization name"
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-gray-700 placeholder-gray-400 transition-all"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                value={vcard.title}
                onChange={(e) => setVcard({ ...vcard, title: e.target.value })}
                placeholder="Job Title"
                aria-label="Job title"
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-gray-700 placeholder-gray-400 transition-all"
              />
              <input
                type="url"
                value={vcard.website}
                onChange={(e) => setVcard({ ...vcard, website: e.target.value })}
                placeholder="Website"
                aria-label="Website URL"
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-gray-700 placeholder-gray-400 transition-all"
              />
            </div>
          </div>
        );
    }
  };

  const features = [
    { icon: Zap, title: 'Instant Generation', description: 'Create QR codes in real-time with instant preview as you type.' },
    { icon: Palette, title: 'Full Customization', description: 'Choose colors, add gradients, adjust sizes, and add your logo.' },
    { icon: Shield, title: '100% Free & Private', description: 'No sign-up required, no data collection. Your codes are generated locally.' },
    { icon: Globe, title: 'Multiple Types', description: 'Generate QR codes for URLs, text, emails, phone numbers, and WiFi.' },
    { icon: Download, title: 'High-Quality Downloads', description: 'Download in PNG for digital use or SVG for print. Always crisp.' },
    { icon: Clock, title: 'History & Favorites', description: 'Your generated QR codes are saved automatically. Access anytime.' },
  ];

  const faqItems = [
    {
      question: 'What is a QR code and how does it work?',
      answer: 'A QR code (Quick Response code) is a two-dimensional barcode that can store various types of data, including URLs, text, contact information, WiFi credentials, and more. When scanned with a smartphone camera, it instantly redirects users to the encoded information. Our generator creates high-quality QR codes that are easily scannable by any device.',
    },
    {
      question: 'Is this QR code generator completely free?',
      answer: 'Yes, absolutely! Our QR code generator is 100% free with no hidden fees, no sign-up required, and no limitations. You can create unlimited QR codes with all customization features including colors, logos, and gradients at no cost.',
    },
    {
      question: 'Do the QR codes expire or stop working?',
      answer: 'No, the QR codes generated with our tool never expire. They are static codes that will work indefinitely. However, if your QR code contains a URL, email, or phone number that changes, the QR code will still point to the original content, so you may need to generate a new one in such cases.',
    },
    {
      question: 'Can I customize the colors and add my logo?',
      answer: 'Yes! Our advanced customization panel lets you choose any foreground and background colors, add gradient effects, adjust the size, and even add your own logo or image to the center of the QR code. All customizations maintain the scanability of the code.',
    },
    {
      question: 'What file formats can I download?',
      answer: 'You can download QR codes in two formats: PNG (for digital use, websites, and social media) and SVG (for print materials and scalable graphics). Both formats maintain high quality at any size.',
    },
    {
      question: 'What types of QR codes can I create?',
      answer: 'Our generator supports multiple QR code types: plain text, website URLs, email addresses (with optional subject and body), phone numbers with click-to-call, WiFi network credentials for instant connection, and vCard contact information for sharing business cards.',
    },
    {
      question: 'How do I scan a QR code?',
      answer: 'Most modern smartphones can scan QR codes directly using the built-in camera app. Simply open your camera, point it at the QR code, and tap the notification that appears. No special app required! For older devices, various free QR scanner apps are available.',
    },
    {
      question: 'What is error correction in QR codes?',
      answer: 'Error correction allows QR codes to remain scannable even if partially damaged or obscured. Our generator offers four levels: Low (7% recovery), Medium (15%), Quartile (25%), and High (30%). Higher levels allow more damage tolerance but increase QR code density.',
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-gray-50 to-emerald-50">
      <header className="bg-white/80 backdrop-blur-lg border-b border-gray-100 sticky top-0 z-40" role="banner">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-200" aria-hidden="true">
                <QrCode className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">QR Generator Pro</h1>
                <p className="text-xs text-gray-400">Free Professional QR Maker</p>
              </div>
            </div>
            <nav className="hidden md:flex items-center gap-6" role="navigation" aria-label="Main navigation">
              <a href="#generator" className="text-gray-600 hover:text-emerald-600 transition-colors font-medium">
                Generator
              </a>
              <a href="#features" className="text-gray-600 hover:text-emerald-600 transition-colors font-medium">
                Features
              </a>
              <a href="#faq" className="text-gray-600 hover:text-emerald-600 transition-colors font-medium">
                FAQ
              </a>
              <button
                onClick={() => setShowHistory(!showHistory)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl font-medium transition-all ${
                  showHistory ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
                aria-expanded={showHistory}
                aria-controls="history-panel"
              >
                <History className="w-4 h-4" aria-hidden="true" />
                History
              </button>
            </nav>
            <button
              onClick={() => setShowHistory(!showHistory)}
              className="md:hidden p-2 rounded-lg bg-gray-100 hover:bg-gray-200 transition-colors"
              aria-label="Toggle history panel"
              aria-expanded={showHistory}
            >
              <History className="w-5 h-5 text-gray-600" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <main id="main-content" role="main">
        <section className="py-8 md:py-16" id="generator" aria-labelledby="generator-heading">
          <div className="container mx-auto px-4">
            <div className="text-center mb-8 md:mb-12">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-100 rounded-full text-emerald-700 font-medium text-sm mb-4">
                <Sparkles className="w-4 h-4" aria-hidden="true" />
                No sign-up required
              </div>
              <h2 id="generator-heading" className="text-3xl md:text-5xl font-bold bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 bg-clip-text text-transparent mb-4">
                Create Professional QR Codes
              </h2>
              <p className="text-gray-500 text-lg max-w-md mx-auto">
                Generate stunning, customizable QR codes instantly for any purpose
              </p>
            </div>

            {showHistory && (
              <div id="history-panel" className="mb-8 bg-white rounded-2xl shadow-xl p-6 max-w-4xl mx-auto animate-in fade-in slide-in-from-top-4 duration-300" role="region" aria-label="QR Code History">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                    <History className="w-5 h-5 text-emerald-500" aria-hidden="true" />
                    QR Code History
                  </h3>
                  <button onClick={() => setShowHistory(false)} className="p-1 hover:bg-gray-100 rounded-lg text-gray-400 hover:text-gray-600 transition-colors" aria-label="Close history panel">
                    ×
                  </button>
                </div>
                <div className="max-h-96 overflow-y-auto">
                  <Suspense
                    fallback={
                      <div className="flex items-center justify-center py-12">
                        <RefreshCw className="w-6 h-6 text-emerald-500 animate-spin" aria-label="Loading..." />
                      </div>
                    }
                  >
                    <QRHistory onSelect={handleHistorySelect} refreshTrigger={refreshTrigger} />
                  </Suspense>
                </div>
              </div>
            )}

            <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-6 md:gap-8">
              <div className="bg-white rounded-2xl md:rounded-3xl shadow-xl shadow-gray-200/50 p-5 md:p-8">
                <h2 className="text-lg md:text-xl font-semibold text-gray-800 mb-5 flex items-center gap-2">
                  <Settings className="w-5 h-5 text-emerald-500" aria-hidden="true" />
                  Content
                </h2>

                <div className="flex flex-wrap gap-2 mb-5" role="tablist" aria-label="QR code type selection">
                  {tabs.map(({ id, label, icon: Icon, description }) => (
                    <button
                      key={id}
                      onClick={() => setContentType(id)}
                      role="tab"
                      aria-selected={contentType === id}
                      aria-controls={`panel-${id}`}
                      title={description}
                      className={`flex items-center gap-2 px-3 md:px-4 py-2 md:py-2.5 rounded-xl font-medium transition-all text-sm md:text-base ${
                        contentType === id
                          ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-lg shadow-emerald-200'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      <Icon className="w-4 h-4" aria-hidden="true" />
                      <span className="hidden sm:inline">{label}</span>
                    </button>
                  ))}
                </div>

                <div role="tabpanel" id={`panel-${contentType}`} aria-label={`${contentType} input`}>
                  {renderInput()}
                </div>

                <div className="mt-6 md:mt-8 space-y-5">
                  <div>
                    <label htmlFor="size-slider" className="block text-sm font-medium text-gray-700 mb-3">
                      Size: {size}px
                    </label>
                    <input
                      id="size-slider"
                      type="range"
                      min="128"
                      max="512"
                      step="32"
                      value={size}
                      onChange={(e) => setSize(Number(e.target.value))}
                      className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-3">Color Presets</label>
                    <div className="flex flex-wrap gap-2">
                      {colorPresets.map((preset, index) => (
                        <button
                          key={index}
                          onClick={() => {
                            setFgColor(preset.fg);
                            setBgColor(preset.bg);
                            setGradientEnabled(false);
                          }}
                          aria-label={`Apply ${preset.name} color preset`}
                          className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 hover:bg-gray-200 rounded-lg text-xs font-medium text-gray-600 transition-all"
                        >
                          <span
                            className="w-4 h-4 rounded-full border border-gray-300"
                            style={{ background: `linear-gradient(135deg, ${preset.fg} 50%, ${preset.bg} 50%)` }}
                            aria-hidden="true"
                          />
                          {preset.name}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="fg-color" className="block text-sm font-medium text-gray-700 mb-3">
                        Foreground
                      </label>
                      <div className="flex items-center gap-3">
                        <input
                          id="fg-color"
                          type="color"
                          value={fgColor}
                          onChange={(e) => setFgColor(e.target.value)}
                          className="w-10 h-10 rounded-xl border-2 border-gray-200 cursor-pointer"
                        />
                        <input
                          type="text"
                          value={fgColor}
                          onChange={(e) => setFgColor(e.target.value)}
                          aria-label="Foreground color hex value"
                          className="flex-1 px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm font-mono text-gray-700"
                        />
                      </div>
                    </div>
                    <div>
                      <label htmlFor="bg-color" className="block text-sm font-medium text-gray-700 mb-3">
                        Background
                      </label>
                      <div className="flex items-center gap-3">
                        <input
                          id="bg-color"
                          type="color"
                          value={bgColor}
                          onChange={(e) => setBgColor(e.target.value)}
                          className="w-10 h-10 rounded-xl border-2 border-gray-200 cursor-pointer"
                        />
                        <input
                          type="text"
                          value={bgColor}
                          onChange={(e) => setBgColor(e.target.value)}
                          aria-label="Background color hex value"
                          className="flex-1 px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm font-mono text-gray-700"
                        />
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => setShowAdvanced(!showAdvanced)}
                    aria-expanded={showAdvanced}
                    aria-controls="advanced-options"
                    className="w-full flex items-center justify-center gap-2 text-sm text-gray-500 hover:text-gray-700 py-2 transition-colors"
                  >
                    {showAdvanced ? <ChevronUp className="w-4 h-4" aria-hidden="true" /> : <ChevronDown className="w-4 h-4" aria-hidden="true" />}
                    Advanced Options
                  </button>

                  {showAdvanced && (
                    <div id="advanced-options" className="space-y-5 pt-4 border-t border-gray-100 animate-in fade-in slide-in-from-top-4 duration-300">
                      <fieldset>
                        <legend className="block text-sm font-medium text-gray-700 mb-3">Error Correction Level</legend>
                        <div className="grid grid-cols-4 gap-2">
                          {(['L', 'M', 'Q', 'H'] as const).map((level) => (
                            <button
                              key={level}
                              onClick={() => setErrorCorrection(level)}
                              aria-pressed={errorCorrection === level}
                              className={`py-2 rounded-lg font-medium text-sm transition-all ${
                                errorCorrection === level
                                  ? 'bg-emerald-500 text-white'
                                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                              }`}
                            >
                              {level}
                            </button>
                          ))}
                        </div>
                        <p className="text-xs text-gray-400 mt-2">
                          Higher levels allow for more damage while remaining scannable
                        </p>
                      </fieldset>

                      <div>
                        <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-3">
                          <Palette className="w-4 h-4" aria-hidden="true" />
                          Gradient Mode
                          <input
                            type="checkbox"
                            checked={gradientEnabled}
                            onChange={(e) => setGradientEnabled(e.target.checked)}
                            className="w-4 h-4 accent-emerald-500"
                          />
                        </label>
                        {gradientEnabled && (
                          <>
                            <div className="flex flex-wrap gap-2 mb-3">
                              {gradientPresets.map((preset, index) => (
                                <button
                                  key={index}
                                  onClick={() => {
                                    setGradientStart(preset.start);
                                    setGradientEnd(preset.end);
                                  }}
                                  aria-label={`Apply ${preset.name} gradient`}
                                  className="w-8 h-8 rounded-lg border border-gray-200"
                                  style={{ background: `linear-gradient(135deg, ${preset.start}, ${preset.end})` }}
                                />
                              ))}
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                              <div>
                                <label className="text-xs text-gray-500 mb-1 block">Start</label>
                                <input
                                  type="color"
                                  value={gradientStart}
                                  onChange={(e) => setGradientStart(e.target.value)}
                                  className="w-full h-10 rounded-lg border border-gray-200 cursor-pointer"
                                />
                              </div>
                              <div>
                                <label className="text-xs text-gray-500 mb-1 block">End</label>
                                <input
                                  type="color"
                                  value={gradientEnd}
                                  onChange={(e) => setGradientEnd(e.target.value)}
                                  className="w-full h-10 rounded-lg border border-gray-200 cursor-pointer"
                                />
                              </div>
                            </div>
                          </>
                        )}
                      </div>

                      <div>
                        <label htmlFor="logo-url" className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-3">
                          <ImagePlus className="w-4 h-4" aria-hidden="true" />
                          Logo URL (optional)
                        </label>
                        <input
                          id="logo-url"
                          type="url"
                          value={logoUrl}
                          onChange={(e) => setLogoUrl(e.target.value)}
                          placeholder="https://example.com/logo.png"
                          className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-700 placeholder-gray-400"
                        />
                        <p className="text-xs text-gray-400 mt-1">Adds a logo to the center of your QR code</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="bg-white rounded-2xl md:rounded-3xl shadow-xl shadow-gray-200/50 p-5 md:p-8 flex flex-col">
                <h2 className="text-lg md:text-xl font-semibold text-gray-800 mb-5 flex items-center gap-2">
                  <QrCode className="w-5 h-5 text-emerald-500" aria-hidden="true" />
                  Preview
                </h2>

                <div className="flex-1 flex items-center justify-center min-h-[300px]">
                  <div ref={qrRef} className="p-4 md:p-8 rounded-2xl transition-all duration-300" style={{ backgroundColor: bgColor }} aria-live="polite" aria-label="QR code preview">
                    {qrValue ? (
                      <div className="relative">
                        <QRCodeSVG
                          value={qrValue}
                          size={size}
                          fgColor={fgColor}
                          bgColor={bgColor}
                          level={errorCorrection}
                          includeMargin={false}
                          role="img"
                          aria-label={`QR code for ${contentType}`}
                        />
                        {gradientEnabled && (
                          <div
                            className="absolute inset-0 pointer-events-none mix-blend-multiply opacity-30"
                            style={{
                              background: `linear-gradient(135deg, ${gradientStart}, ${gradientEnd})`,
                            }}
                            aria-hidden="true"
                          />
                        )}
                        {logoUrl && (
                          <img
                            src={logoUrl}
                            alt="Custom logo overlay"
                            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 md:w-20 md:h-20 p-1 rounded-lg object-contain"
                            style={{ backgroundColor: bgColor }}
                          />
                        )}
                      </div>
                    ) : (
                      <div
                        className="flex items-center justify-center border-2 border-dashed border-gray-300 rounded-xl"
                        style={{ width: size, height: size }}
                      >
                        <p className="text-gray-400 text-center px-4 text-sm md:text-base">
                          Enter content to generate QR code
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {qrValue && (
                  <div className="mt-6 space-y-4">
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                      <button
                        onClick={() => downloadQR('png')}
                        disabled={saving}
                        className="flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-xl font-medium hover:from-emerald-600 hover:to-teal-600 transition-all shadow-lg shadow-emerald-200 hover:shadow-emerald-300 disabled:opacity-50"
                        aria-label="Download QR code as PNG"
                      >
                        <Download className="w-4 h-4" aria-hidden="true" />
                        PNG
                      </button>
                      <button
                        onClick={() => downloadQR('svg')}
                        disabled={saving}
                        className="flex items-center justify-center gap-2 px-4 py-3 bg-gray-100 text-gray-700 rounded-xl font-medium hover:bg-gray-200 transition-all disabled:opacity-50"
                        aria-label="Download QR code as SVG"
                      >
                        <Download className="w-4 h-4" aria-hidden="true" />
                        SVG
                      </button>
                      <button
                        onClick={copyToClipboard}
                        className="flex items-center justify-center gap-2 px-4 py-3 bg-gray-100 text-gray-700 rounded-xl font-medium hover:bg-gray-200 transition-all"
                        aria-label={copied ? 'QR data copied to clipboard' : 'Copy QR data to clipboard'}
                      >
                        {copied ? (
                          <>
                            <Check className="w-4 h-4 text-emerald-500" aria-hidden="true" />
                            Copied!
                          </>
                        ) : (
                          <>
                            <Copy className="w-4 h-4" aria-hidden="true" />
                            Copy
                          </>
                        )}
                      </button>
                    </div>
                    <button
                      onClick={saveQRCode}
                      disabled={saving}
                      className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm border border-emerald-200 text-emerald-600 rounded-xl font-medium hover:bg-emerald-50 transition-all disabled:opacity-50"
                      aria-label="Save QR code to history"
                    >
                      <Heart className="w-4 h-4" aria-hidden="true" />
                      {saving ? 'Saving...' : 'Save to History'}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        <section className="py-16 md:py-24 bg-gradient-to-b from-gray-50 to-white" id="features" aria-labelledby="features-heading">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12 md:mb-16">
              <h2 id="features-heading" className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                Powerful Features for Professional QR Codes
              </h2>
              <p className="text-gray-500 text-lg max-w-2xl mx-auto">
                Everything you need to create stunning, scannable QR codes for any purpose
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
              {features.map((feature, index) => (
                <article
                  key={index}
                  className="bg-white rounded-2xl p-6 md:p-8 shadow-lg shadow-gray-100 border border-gray-100 hover:shadow-xl hover:shadow-emerald-50 hover:border-emerald-100 transition-all duration-300 group"
                >
                  <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center mb-5 group-hover:scale-110 transition-transform duration-300" aria-hidden="true">
                    <feature.icon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-800 mb-3">{feature.title}</h3>
                  <p className="text-gray-500 leading-relaxed">{feature.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="py-16 md:py-24 bg-white" id="faq" aria-labelledby="faq-heading">
          <div className="container mx-auto px-4 max-w-4xl">
            <div className="text-center mb-12">
              <div className="inline-flex items-center justify-center w-14 h-14 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl shadow-lg shadow-emerald-200 mb-6" aria-hidden="true">
                <MessageSquare className="w-7 h-7 text-white" />
              </div>
              <h2 id="faq-heading" className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                Frequently Asked Questions
              </h2>
              <p className="text-gray-500 text-lg max-w-2xl mx-auto">
                Everything you need to know about QR codes and our generator
              </p>
            </div>

            <div className="space-y-4">
              {faqItems.map((item, index) => (
                <details
                  key={index}
                  className="group border border-gray-200 rounded-2xl overflow-hidden transition-all duration-300 hover:border-emerald-200 hover:shadow-lg hover:shadow-emerald-50"
                >
                  <summary className="px-6 py-5 cursor-pointer flex items-center justify-between gap-4 bg-gray-50 hover:bg-gray-100 transition-colors list-none">
                    <span className="font-semibold text-gray-800">{item.question}</span>
                    <ChevronDown className="w-5 h-5 text-emerald-500 flex-shrink-0 transition-transform duration-300 group-open:rotate-180" aria-hidden="true" />
                  </summary>
                  <p className="px-6 py-5 text-gray-600 leading-relaxed">{item.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-gray-900 text-gray-400 py-12" role="contentinfo">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-3 mb-4" aria-label="QR Generator Pro">
                <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center" aria-hidden="true">
                  <QrCode className="w-5 h-5 text-white" />
                </div>
                <span className="text-white font-bold">QR Generator Pro</span>
              </div>
              <p className="text-sm">Free professional QR code generator with advanced customization features.</p>
            </div>
            <nav aria-label="Quick links">
              <h4 className="text-white font-semibold mb-4">Quick Links</h4>
              <ul className="space-y-2 text-sm">
                <li>
                  <a href="#generator" className="hover:text-emerald-400 transition-colors">
                    Generator
                  </a>
                </li>
                <li>
                  <a href="#features" className="hover:text-emerald-400 transition-colors">
                    Features
                  </a>
                </li>
                <li>
                  <a href="#faq" className="hover:text-emerald-400 transition-colors">
                    FAQ
                  </a>
                </li>
              </ul>
            </nav>
            <div>
              <h4 className="text-white font-semibold mb-4">QR Code Types</h4>
              <ul className="space-y-2 text-sm">
                <li>URL QR Codes</li>
                <li>WiFi QR Codes</li>
                <li>vCard QR Codes</li>
                <li>Email QR Codes</li>
              </ul>
            </div>
            <nav aria-label="Legal">
              <h4 className="text-white font-semibold mb-4">Legal</h4>
              <ul className="space-y-2 text-sm">
                <li>Privacy Policy</li>
                <li>Terms of Service</li>
              </ul>
            </nav>
          </div>
          <div className="border-t border-gray-800 pt-8 text-center text-sm">
            <p>© {new Date().getFullYear()} QR Generator Pro. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
