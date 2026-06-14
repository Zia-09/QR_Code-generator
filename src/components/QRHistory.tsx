import { useState, useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Trash2, Star, Clock, RefreshCw, X, Download } from 'lucide-react';
import { qrCodeService, QRCodeRecord } from '../lib/supabase';

interface QRHistoryProps {
  onSelect: (record: QRCodeRecord) => void;
  refreshTrigger: number;
}

export function QRHistory({ onSelect, refreshTrigger }: QRHistoryProps) {
  const [history, setHistory] = useState<QRCodeRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedItem, setSelectedItem] = useState<QRCodeRecord | null>(null);

  useEffect(() => {
    loadHistory();
  }, [refreshTrigger]);

  const loadHistory = async () => {
    try {
      setLoading(true);
      const data = await qrCodeService.getAll();
      setHistory(data);
      setError(null);
    } catch (err) {
      setError('Failed to load history');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await qrCodeService.delete(id);
      setHistory(history.filter((item) => item.id !== id));
    } catch (err) {
      console.error('Failed to delete:', err);
    }
  };

  const handleToggleFavorite = async (item: QRCodeRecord, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const updated = await qrCodeService.toggleFavorite(item.id, !item.is_favorite);
      setHistory(history.map((h) => (h.id === item.id ? updated : h)));
    } catch (err) {
      console.error('Failed to update favorite:', err);
    }
  };

  const handleSelect = (item: QRCodeRecord) => {
    setSelectedItem(item);
    onSelect(item);
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  const getTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      text: 'Text',
      url: 'URL',
      email: 'Email',
      phone: 'Phone',
      wifi: 'WiFi',
      vcard: 'vCard',
    };
    return labels[type] || type;
  };

  const downloadQR = (item: QRCodeRecord, format: 'png' | 'svg') => {
    const svg = document.querySelector(`#qr-history-${item.id}`);
    if (format === 'svg' && svg) {
      const svgData = new XMLSerializer().serializeToString(svg);
      const blob = new Blob([svgData], { type: 'image/svg+xml' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `qrcode-${item.type}.svg`;
      a.click();
      URL.revokeObjectURL(url);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <RefreshCw className="w-6 h-6 text-emerald-500 animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12 text-red-500">
        <p>{error}</p>
        <button onClick={loadHistory} className="mt-4 px-4 py-2 bg-emerald-500 text-white rounded-lg">
          Retry
        </button>
      </div>
    );
  }

  if (history.length === 0) {
    return (
      <div className="text-center py-12">
        <Clock className="w-12 h-12 text-gray-300 mx-auto mb-4" />
        <p className="text-gray-400">No QR codes generated yet</p>
        <p className="text-gray-300 text-sm mt-1">Your history will appear here</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-gray-800">Recent QR Codes</h3>
        <span className="text-sm text-gray-400">{history.length} saved</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {history.map((item) => (
          <div
            key={item.id}
            onClick={() => handleSelect(item)}
            className="group relative bg-gray-50 rounded-xl p-4 cursor-pointer hover:bg-gray-100 transition-all border border-gray-200 hover:border-emerald-200 hover:shadow-lg"
          >
            <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <button
                onClick={(e) => handleToggleFavorite(item, e)}
                className="p-1.5 bg-white rounded-lg shadow-sm hover:bg-yellow-50 transition-colors"
              >
                <Star
                  className={`w-4 h-4 ${item.is_favorite ? 'fill-yellow-400 text-yellow-400' : 'text-gray-400'}`}
                />
              </button>
              <button
                onClick={(e) => handleDelete(item.id, e)}
                className="p-1.5 bg-white rounded-lg shadow-sm hover:bg-red-50 transition-colors"
              >
                <Trash2 className="w-4 h-4 text-gray-400 hover:text-red-500" />
              </button>
            </div>

            <div
              className="flex justify-center py-3"
              style={{ backgroundColor: item.bg_color, borderRadius: '0.5rem' }}
            >
              <QRCodeSVG
                id={`qr-history-${item.id}`}
                value={item.qr_value}
                size={100}
                fgColor={item.fg_color}
                bgColor={item.bg_color}
                level="H"
              />
            </div>

            <div className="mt-3 text-center">
              <span className="inline-block px-2 py-0.5 bg-emerald-100 text-emerald-700 text-xs font-medium rounded-full mb-1">
                {getTypeLabel(item.type)}
              </span>
              <p className="text-gray-600 text-sm truncate">{item.content}</p>
              <p className="text-gray-400 text-xs mt-1">{formatDate(item.created_at)}</p>
            </div>
          </div>
        ))}
      </div>

      {selectedItem && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-800">QR Code Details</h3>
              <button onClick={() => setSelectedItem(null)} className="p-1 hover:bg-gray-100 rounded-lg">
                <X className="w-5 h-5 text-gray-400" />
              </button>
            </div>

            <div
              className="flex justify-center py-6 rounded-xl mb-4"
              style={{ backgroundColor: selectedItem.bg_color }}
            >
              <QRCodeSVG
                value={selectedItem.qr_value}
                size={200}
                fgColor={selectedItem.fg_color}
                bgColor={selectedItem.bg_color}
                level="H"
              />
            </div>

            <div className="space-y-2 mb-4">
              <div className="flex justify-between">
                <span className="text-gray-500">Type:</span>
                <span className="font-medium text-gray-800">{getTypeLabel(selectedItem.type)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Content:</span>
                <span className="font-medium text-gray-800 truncate max-w-[200px]">{selectedItem.content}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Created:</span>
                <span className="font-medium text-gray-800">{formatDate(selectedItem.created_at)}</span>
              </div>
            </div>

            <button
              onClick={() => downloadQR(selectedItem, 'svg')}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-xl font-medium hover:from-emerald-600 hover:to-teal-600 transition-all"
            >
              <Download className="w-4 h-4" />
              Download SVG
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
