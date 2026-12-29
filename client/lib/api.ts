import { API_BASE_URL } from "./config";

export { API_BASE_URL, apiUrl } from "./config";

export interface ItineraryDay {
  day: string;
  title: string;
  details: string;
}

export interface Trip {
  id: number;
  slug: string;
  title: string;
  shortDescription: string;
  description: string;
  destination: string;
  duration: string;
  startDate: string;
  endDate: string;
  price: number;
  totalSeats: number;
  availableSeats: number;
  category: string;
  highlights: string[];
  itinerary: ItineraryDay[];
  inclusions: string[];
  images: string[];
  status: "published" | "draft";
  featured: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface BookingRequest {
  tripId: number;
  fullName: string;
  email: string;
  phone: string;
  collegeId?: string;
  travelers: number;
  specialRequests?: string;
}

export interface BookingConfirmation {
  booking: {
    id: number;
    bookingRef: string;
    tripId: number;
    tripTitle?: string;
    tripDestination?: string;
    fullName: string;
    email: string;
    phone: string;
    collegeId: string;
    travelers: number;
    totalAmount: number;
    status: string;
    createdAt: string;
  };
  updatedAvailableSeats: number;
}

export interface EventScheduleItem {
  time: string;
  title: string;
  details: string;
}

export interface CampusEvent {
  id: number;
  slug: string;
  title: string;
  shortDescription: string;
  description: string;
  venue: string;
  eventDate: string;
  eventTime: string;
  dressCode: string;
  price: number;
  totalSpots: number;
  availableSpots: number;
  category: string;
  highlights: string[];
  schedule: EventScheduleItem[];
  perks: string[];
  images: string[];
  status: "published" | "draft";
  featured: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface EventRegistrationRequest {
  eventId: number;
  fullName: string;
  email: string;
  phone: string;
  collegeId?: string;
  department?: string;
  yearOfStudy?: string;
  tickets: number;
  specialRequests?: string;
}

export interface EventRegistrationConfirmation {
  registration: {
    id: number;
    registrationRef: string;
    eventId: number;
    eventTitle?: string;
    eventVenue?: string;
    eventDate?: string;
    fullName: string;
    email: string;
    phone: string;
    collegeId: string;
    department: string;
    yearOfStudy: string;
    tickets: number;
    totalAmount: number;
    status: string;
    createdAt: string;
  };
  updatedAvailableSpots: number;
}

export interface Internship {
  id: number;
  slug: string;
  title: string;
  companyName: string;
  shortDescription: string;
  description: string;
  opportunityType: string;
  workMode: string;
  location: string;
  stipend: string;
  duration: string;
  applyDeadline: string;
  totalOpenings: number;
  availableOpenings: number;
  skills: string[];
  perks: string[];
  images: string[];
  status: "published" | "draft";
  featured: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface InternshipApplicationRequest {
  internshipId: number;
  userId?: number | null;
  fullName: string;
  email: string;
  phone: string;
  collegeId?: string;
  courseYear?: string;
  portfolioUrl?: string;
  resumeUrl?: string;
  coverNote?: string;
}

export interface InternshipApplicationConfirmation {
  application: {
    id: number;
    applicationRef: string;
    internshipId: number;
    internshipTitle?: string;
    companyName?: string;
    fullName: string;
    email: string;
    phone: string;
    status: string;
    createdAt: string;
  };
  updatedAvailableOpenings: number;
}

export interface AuthUser {
  id: number;
  fullName: string;
  email: string;
  phone: string;
  collegeId: string;
  role: string;
  createdAt: string;
}

export interface AuthResponse {
  user: AuthUser;
  token: string;
}

export interface SiteAd {
  id: number;
  title: string;
  subtitle: string;
  advertiserName: string;
  adType: "festive" | "company" | "announcement";
  placement: string;
  imageUrl: string;
  ctaLabel: string;
  targetUrl: string;
  revenueAmount: number;
  startDate: string;
  endDate: string;
  clicks: number;
  impressions: number;
  status: "published" | "draft";
  featured: boolean;
}

export interface SiteSettings {
  id: number;
  founderName: string;
  founderTitle: string;
  founderBio: string;
  founderImage: string;
  coFounderName: string;
  coFounderTitle: string;
  coFounderImage: string;
  instagramUrl: string;
  whatsappChannelUrl: string;
  whatsappGroupUrl: string;
  contactEmail: string;
}

export interface Promotion {
  id: number;
  slug: string;
  title: string;
  shortDescription: string;
  description: string;
  channel: string;
  placement: string;
  duration: string;
  estimatedReach: string;
  price: number;
  totalSlots: number;
  availableSlots: number;
  deliverables: string[];
  guidelines: string[];
  images: string[];
  status: "published" | "draft";
  featured: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PromotionPartner {
  id: number;
  brandName: string;
  category: string;
  campaignUrl: string;
  creativeUrl: string;
  adCopy: string;
  promotionTitle: string;
  channel: string;
}

export interface PromotionBookingRequest {
  promotionId?: number;
  promotionType: string;
  promotionDescription: string;
  budget?: string;
  brandName: string;
  contactName: string;
  email: string;
  phone: string;
  category?: string;
  campaignUrl?: string;
  preferredDate?: string;
  creativeUrl?: string;
  adCopy?: string;
  slotsBooked?: number;
  specialRequests?: string;
}

export interface PromotionBookingConfirmation {
  promotionBooking: {
    id: number;
    bookingRef: string;
    promotionId: number | null;
    promotionType: string;
    promotionDescription: string;
    budget: string;
    promotionTitle?: string;
    promotionChannel?: string;
    promotionPlacement?: string;
    brandName: string;
    contactName: string;
    email: string;
    phone: string;
    category: string;
    campaignUrl: string;
    preferredDate: string;
    creativeUrl: string;
    adCopy: string;
    slotsBooked: number;
    totalAmount: number;
    status: string;
    createdAt: string;
  };
  updatedAvailableSlots: number;
}

export type UpdatePriority = "normal" | "important" | "urgent";

export interface CollegeUpdate {
  id: number;
  slug: string;
  title: string;
  summary: string;
  content: string;
  category: string;
  priority: UpdatePriority;
  department: string;
  issuedBy: string;
  noticeDate: string;
  expiryDate: string;
  attachmentUrl: string;
  attachmentLabel: string;
  images: string[];
  pinned: boolean;
  featured: boolean;
  status: "published" | "draft";
  views: number;
  createdAt: string;
  updatedAt: string;
}

export function resolveImageUrl(url: string): string {
  if (!url) return "";
  if (url.startsWith("http://") || url.startsWith("https://") || url.startsWith("data:")) {
    return url;
  }
  if (url.startsWith("/uploads/")) {
    return `${API_BASE_URL}${url}`;
  }
  return url;
}

function formatSingleDate(val: string): string {
  const parsed = new Date(`${val}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return val;
  return parsed.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function formatDateRange(startDate?: string, endDate?: string): string {
  if (!startDate && !endDate) return "";
  if (startDate && endDate) return `${formatSingleDate(startDate)} – ${formatSingleDate(endDate)}`;
  return formatSingleDate(startDate || endDate || "");
}

export function formatEventDate(eventDate?: string): string {
  if (!eventDate) return "";
  return formatSingleDate(eventDate);
}

async function apiRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    cache: "no-store",
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers || {}),
    },
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed with status ${res.status}`);
  }
  return data as T;
}

export async function fetchPublishedTrips(params?: {
  search?: string;
  category?: string;
  featured?: boolean;
}): Promise<Trip[]> {
  const qs = new URLSearchParams({ status: "published" });
  if (params?.search) qs.set("search", params.search);
  if (params?.category && params.category !== "All") {
    qs.set("category", params.category);
  }
  if (params?.featured) qs.set("featured", "true");
  const data = await apiRequest<{ trips: Trip[] }>(`/api/trips?${qs.toString()}`);
  return data.trips;
}

export async function fetchTripBySlugOrId(idOrSlug: string): Promise<Trip> {
  const data = await apiRequest<{ trip: Trip }>(
    `/api/trips/${encodeURIComponent(idOrSlug)}`
  );
  return data.trip;
}

export async function createBooking(
  payload: BookingRequest
): Promise<BookingConfirmation> {
  return apiRequest<BookingConfirmation>("/api/bookings", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function fetchPublishedEvents(params?: {
  search?: string;
  category?: string;
  featured?: boolean;
}): Promise<CampusEvent[]> {
  const qs = new URLSearchParams({ status: "published" });
  if (params?.search) qs.set("search", params.search);
  if (params?.category && params.category !== "All") {
    qs.set("category", params.category);
  }
  if (params?.featured) qs.set("featured", "true");
  const data = await apiRequest<{ events: CampusEvent[] }>(
    `/api/events?${qs.toString()}`
  );
  return data.events;
}

export async function fetchEventBySlugOrId(
  idOrSlug: string
): Promise<CampusEvent> {
  const data = await apiRequest<{ event: CampusEvent }>(
    `/api/events/${encodeURIComponent(idOrSlug)}`
  );
  return data.event;
}

export async function createEventRegistration(
  payload: EventRegistrationRequest
): Promise<EventRegistrationConfirmation> {
  return apiRequest<EventRegistrationConfirmation>("/api/registrations", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function fetchPublishedInternships(params?: {
  search?: string;
  opportunityType?: string;
  workMode?: string;
  featured?: boolean;
}): Promise<Internship[]> {
  const qs = new URLSearchParams({ status: "published" });
  if (params?.search) qs.set("search", params.search);
  if (params?.opportunityType && params.opportunityType !== "All") {
    qs.set("opportunityType", params.opportunityType);
  }
  if (params?.workMode && params.workMode !== "All") {
    qs.set("workMode", params.workMode);
  }
  if (params?.featured) qs.set("featured", "true");
  const data = await apiRequest<{ internships: Internship[] }>(
    `/api/internships?${qs.toString()}`
  );
  return data.internships;
}

export async function fetchInternshipBySlugOrId(
  idOrSlug: string
): Promise<Internship> {
  const data = await apiRequest<{ internship: Internship }>(
    `/api/internships/${encodeURIComponent(idOrSlug)}`
  );
  return data.internship;
}

async function uploadAssetFile(file: File, errorLabel: string): Promise<string> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error(errorLabel));
    reader.readAsDataURL(file);
  });

  const data = await apiRequest<{ url: string }>("/api/uploads", {
    method: "POST",
    body: JSON.stringify({
      filename: file.name,
      dataUrl,
    }),
  });

  return data.url;
}

export async function uploadResumeFile(file: File): Promise<string> {
  return uploadAssetFile(file, "Failed to read selected resume file.");
}

export async function createInternshipApplication(
  payload: InternshipApplicationRequest
): Promise<InternshipApplicationConfirmation> {
  return apiRequest<InternshipApplicationConfirmation>(
    "/api/internship-applications",
    {
      method: "POST",
      body: JSON.stringify(payload),
    }
  );
}

const AUTH_STORAGE_KEY = "xi_auth_session";

export function getStoredAuth(): AuthResponse | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AuthResponse;
    return parsed?.token && parsed?.user ? parsed : null;
  } catch {
    return null;
  }
}

export function setStoredAuth(auth: AuthResponse): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(auth));
    window.dispatchEvent(new Event("xi-auth-changed"));
  } catch {
    // ignore storage errors
  }
}

export function clearStoredAuth(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(AUTH_STORAGE_KEY);
    window.dispatchEvent(new Event("xi-auth-changed"));
  } catch {
    // ignore storage errors
  }
}

export async function registerUser(payload: {
  fullName: string;
  email: string;
  phone?: string;
  collegeId?: string;
  password: string;
}): Promise<AuthResponse> {
  const res = await apiRequest<AuthResponse>("/api/auth/register", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  setStoredAuth(res);
  return res;
}

export async function loginUser(payload: {
  email: string;
  password: string;
}): Promise<AuthResponse> {
  const res = await apiRequest<AuthResponse>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  setStoredAuth(res);
  return res;
}

export async function fetchPublishedAds(placement?: string): Promise<SiteAd[]> {
  const qs = new URLSearchParams({ status: "published" });
  if (placement) qs.set("placement", placement);
  const data = await apiRequest<{ ads: SiteAd[] }>(`/api/ads?${qs.toString()}`);
  return data.ads;
}

export async function trackAdClick(id: number): Promise<void> {
  fetch(`${API_BASE_URL}/api/ads/${id}/click`, {
    method: "POST",
    keepalive: true,
  }).catch(() => {});
}

export async function fetchSiteSettings(): Promise<SiteSettings> {
  const data = await apiRequest<{ settings: SiteSettings }>("/api/settings");
  return data.settings;
}

export async function fetchPublishedPromotions(params?: {
  search?: string;
  channel?: string;
  featured?: boolean;
  availableOnly?: boolean;
}): Promise<Promotion[]> {
  const qs = new URLSearchParams({ status: "published" });
  if (params?.search) qs.set("search", params.search);
  if (params?.channel && params.channel !== "All") {
    qs.set("channel", params.channel);
  }
  if (params?.featured) qs.set("featured", "true");
  if (params?.availableOnly) qs.set("availableOnly", "true");
  const data = await apiRequest<{ promotions: Promotion[] }>(
    `/api/promotions?${qs.toString()}`
  );
  return data.promotions;
}

export async function fetchPromotionBySlugOrId(
  idOrSlug: string
): Promise<Promotion> {
  const data = await apiRequest<{ promotion: Promotion }>(
    `/api/promotions/${encodeURIComponent(idOrSlug)}`
  );
  return data.promotion;
}

export async function fetchConfirmedPromotionPartners(): Promise<PromotionPartner[]> {
  const data = await apiRequest<{ partners: PromotionPartner[] }>(
    "/api/promotion-partners"
  );
  return data.partners;
}

export async function uploadPromotionCreative(file: File): Promise<string> {
  return uploadAssetFile(file, "Failed to read selected creative file.");
}

export async function createPromotionBooking(
  payload: PromotionBookingRequest
): Promise<PromotionBookingConfirmation> {
  return apiRequest<PromotionBookingConfirmation>("/api/promotion-bookings", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function fetchPublishedUpdates(params?: {
  search?: string;
  category?: string;
  priority?: string;
  featured?: boolean;
  pinned?: boolean;
  limit?: number;
}): Promise<CollegeUpdate[]> {
  const qs = new URLSearchParams({ status: "published" });
  if (params?.search) qs.set("search", params.search);
  if (params?.category && params.category !== "All") {
    qs.set("category", params.category);
  }
  if (params?.priority && params.priority !== "All") {
    qs.set("priority", params.priority);
  }
  if (params?.featured) qs.set("featured", "true");
  if (params?.pinned) qs.set("pinned", "true");
  if (params?.limit) qs.set("limit", String(params.limit));
  const data = await apiRequest<{ updates: CollegeUpdate[] }>(
    `/api/updates?${qs.toString()}`
  );
  return data.updates;
}

export async function fetchUpdateBySlugOrId(
  idOrSlug: string
): Promise<CollegeUpdate> {
  const data = await apiRequest<{ update: CollegeUpdate }>(
    `/api/updates/${encodeURIComponent(idOrSlug)}`
  );
  return data.update;
}

export async function trackUpdateView(idOrSlug: string): Promise<number> {
  const data = await apiRequest<{ views: number }>(
    `/api/updates/${encodeURIComponent(idOrSlug)}/view`,
    { method: "POST" }
  );
  return data.views;
}

export function trackPageVisit(payload: {
  path: string;
  pageTitle?: string;
  visitorId: string;
  sessionId: string;
  referrer?: string;
}): void {
  const body = JSON.stringify(payload);
  const url = `${API_BASE_URL}/api/analytics/visit`;

  fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
    keepalive: true,
  }).catch(() => {
    // Analytics tracking must never disrupt browsing UX
  });
}
