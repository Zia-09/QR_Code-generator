import { Zap, Palette, Shield, Globe, Wifi, Smartphone, Download, Clock } from 'lucide-react';

const features = [
  {
    icon: Zap,
    title: 'Instant Generation',
    description: 'Create QR codes in real-time with instant preview as you type. No waiting, no delays.',
  },
  {
    icon: Palette,
    title: 'Full Customization',
    description: 'Choose colors, add gradients, adjust sizes, and add your logo for branded QR codes.',
  },
  {
    icon: Shield,
    title: '100% Free & Private',
    description: 'No sign-up required, no data collection. Your QR codes are generated locally.',
  },
  {
    icon: Globe,
    title: 'Multiple Content Types',
    description: 'Generate QR codes for URLs, text, emails, phone numbers, and WiFi networks.',
  },
  {
    icon: Download,
    title: 'High-Quality Downloads',
    description: 'Download in PNG for digital use or SVG for print. Always crisp at any size.',
  },
  {
    icon: Clock,
    title: 'History & Favorites',
    description: 'Your generated QR codes are saved automatically. Access and re-download anytime.',
  },
];

export function Features() {
  return (
    <section className="py-16 md:py-24 bg-gradient-to-b from-gray-50 to-white" id="features">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12 md:mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Powerful Features for Professional QR Codes
          </h2>
          <p className="text-gray-500 text-lg max-w-2xl mx-auto">
            Everything you need to create stunning, scannable QR codes for any purpose
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {features.map((feature, index) => (
            <div
              key={index}
              className="bg-white rounded-2xl p-6 md:p-8 shadow-lg shadow-gray-100 border border-gray-100 hover:shadow-xl hover:shadow-emerald-50 hover:border-emerald-100 transition-all duration-300 group"
            >
              <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center mb-5 group-hover:scale-110 transition-transform duration-300">
                <feature.icon className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-gray-800 mb-3">{feature.title}</h3>
              <p className="text-gray-500 leading-relaxed">{feature.description}</p>
            </div>
          ))}
        </div>

        <div className="mt-12 md:mt-20 text-center">
          <div className="inline-flex items-center justify-center gap-8 md:gap-16 text-gray-400">
            <div className="flex items-center gap-2">
              <Wifi className="w-5 h-5" />
              <span className="text-sm">WiFi QR Codes</span>
            </div>
            <div className="flex items-center gap-2">
              <Smartphone className="w-5 h-5" />
              <span className="text-sm">vCard Contact</span>
            </div>
            <div className="flex items-center gap-2">
              <Globe className="w-5 h-5" />
              <span className="text-sm">URL Shortener</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
