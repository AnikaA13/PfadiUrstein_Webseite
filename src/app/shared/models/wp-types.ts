export interface WpPostBase {
  id: number;
  slug: string;
  title: { rendered: string };
  content: { rendered: string };
  link: string;
  date: string;
  image: string | null;
}

export interface WpEvent extends WpPostBase {
  meta: { start_time: string; end_time: string; place: string; finish_place: string; bring: string; description: string; [key: string]: string };
}
export interface WpCamp extends WpPostBase {
  meta: { start_date: string; end_date: string; place: string; description: string; [key: string]: string };
  signup_sheet: string | null;
  last_info: string | null;
}
export type WpNews = WpPostBase;
export interface WpDownload extends WpPostBase { download_url: string | null }
export interface WpPlace extends WpPostBase { mapUrl: string }
export interface WpGroup {
  id: number;
  title: string;
  page_id: number;
  has_event: boolean;
  image_url: string | null;
  color: string | null;
  album: number | null;
}
export interface WpLeiter {
  id: number;
  groupId: number;
  name: string;
  pfadiname: string;
  funktion: string;
  stufe: string;
  imageUrl: string;
  email: string;
  telefon: string;
  beruf: string;
  seitLeiter: string;
  seitPfadi: string;
}
export interface Product {
  id: number;
  name: string;
  description: string;
  imageUrl: string;
  cents: number;
  sizes: string[];
}
