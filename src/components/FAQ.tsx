import { useState } from 'react';
import { ChevronDown, HelpCircle } from 'lucide-react';

interface FAQItem {
  question: string;
  answer: string;
}

const faqItems: FAQItem[] = [
  {
    question: 'What is a QR code and how does it work?',
    answer: 'A QR code (Quick Response code) is a two-dimensional barcode that can store various types of data, including URLs, text, contact information, WiFi credentials, and more. When scanned with a smartphone camera, it instantly redirects users to the encoded information. Our generator creates high-quality QR codes that are easily scannable by any device.'
  },
  {
    question: 'Is this QR code generator completely free?',
    answer: 'Yes, absolutely! Our QR code generator is 100% free with no hidden fees, no sign-up required, and no limitations. You can create unlimited QR codes with all customization features including colors, logos, and gradients at no cost.'
  },
  {
    question: 'Do the QR codes expire or stop working?',
    answer: 'No, the QR codes generated with our tool never expire. They are static codes that will work indefinitely. However, if your QR code contains a URL, email, or phone number that changes, the QR code will still point to the original content, so you may need to generate a new one in such cases.'
  },
  {
    question: 'Can I customize the colors and add my logo?',
    answer: 'Yes! Our advanced customization panel lets you choose any foreground and background colors, add gradient effects, adjust the size, and even add your own logo or image to the center of the QR code. All customizations maintain the scanability of the code.'
  },
  {
    question: 'What file formats can I download?',
    answer: 'You can download QR codes in two formats: PNG (for digital use, websites, and social media) and SVG (for print materials and scalable graphics). Both formats maintain high quality at any size.'
  },
  {
    question: 'What types of QR codes can I create?',
    answer: 'Our generator supports multiple QR code types: plain text, website URLs, email addresses (with optional subject and body), phone numbers, WiFi credentials (allowing instant network connection), vCards for contact information, and social media links.'
  },
  {
    question: 'How do I scan a QR code?',
    answer: 'Most modern smartphones can scan QR codes directly using the built-in camera app. Simply open your camera, point it at the QR code, and tap the notification that appears. No special app required! For older devices, various free QR scanner apps are available.'
  },
  {
    question: 'Can I track how many people scan my QR code?',
    answer: 'Static QR codes (like those generated here) cannot be tracked. If you need analytics and tracking capabilities, you would need a dynamic QR code service. However, our free generator is perfect for permanent, untracked use cases.'
  }
];

export function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <section className="py-16 md:py-24 bg-white" id="faq">
      <div className="container mx-auto px-4 max-w-4xl">
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl shadow-lg shadow-emerald-200 mb-6">
            <HelpCircle className="w-7 h-7 text-white" />
          </div>
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Frequently Asked Questions
          </h2>
          <p className="text-gray-500 text-lg max-w-2xl mx-auto">
            Everything you need to know about QR codes and our generator
          </p>
        </div>

        <div className="space-y-4">
          {faqItems.map((item, index) => (
            <div
              key={index}
              className="border border-gray-200 rounded-2xl overflow-hidden transition-all duration-300 hover:border-emerald-200 hover:shadow-lg hover:shadow-emerald-50"
            >
              <button
                onClick={() => setOpenIndex(openIndex === index ? null : index)}
                className="w-full px-6 py-5 text-left flex items-center justify-between gap-4 bg-gray-50 hover:bg-gray-100 transition-colors"
              >
                <span className="font-semibold text-gray-800">{item.question}</span>
                <ChevronDown
                  className={`w-5 h-5 text-emerald-500 flex-shrink-0 transition-transform duration-300 ${
                    openIndex === index ? 'rotate-180' : ''
                  }`}
                />
              </button>
              <div
                className={`overflow-hidden transition-all duration-300 ${
                  openIndex === index ? 'max-h-96' : 'max-h-0'
                }`}
              >
                <p className="px-6 py-5 text-gray-600 leading-relaxed">{item.answer}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
