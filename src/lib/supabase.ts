import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface QRCodeRecord {
  id: string;
  type: 'text' | 'url' | 'email' | 'phone' | 'wifi' | 'vcard';
  content: string;
  qr_value: string;
  fg_color: string;
  bg_color: string;
  size: number;
  logo_url?: string;
  gradient_enabled: boolean;
  gradient_start?: string;
  gradient_end?: string;
  created_at: string;
  updated_at: string;
  scan_count: number;
  is_favorite: boolean;
}

export const qrCodeService = {
  async getAll(): Promise<QRCodeRecord[]> {
    const { data, error } = await supabase
      .from('qr_codes')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(50);
    if (error) throw error;
    return data || [];
  },

  async create(record: Omit<QRCodeRecord, 'id' | 'created_at' | 'updated_at' | 'scan_count' | 'is_favorite'>): Promise<QRCodeRecord> {
    const { data, error } = await supabase
      .from('qr_codes')
      .insert([record])
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async update(id: string, updates: Partial<QRCodeRecord>): Promise<QRCodeRecord> {
    const { data, error } = await supabase
      .from('qr_codes')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('qr_codes')
      .delete()
      .eq('id', id);
    if (error) throw error;
  },

  async toggleFavorite(id: string, isFavorite: boolean): Promise<QRCodeRecord> {
    return this.update(id, { is_favorite: isFavorite });
  }
};
