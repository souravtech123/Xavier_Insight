import { API_BASE_URL, CONSUMER_BASE_URL } from "./config";

export { API_BASE_URL, CONSUMER_BASE_URL, apiUrl } from "./config";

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

export interface TripInput {
  slug?: string;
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
}

export interface Booking {
  id: number;
  bookingRef: string;
  tripId: number;
  tripTitle?: string;
  tripSlug?: string;
  tripDestination?: string;
  fullName: string;
  email: string;
  phone: string;
  collegeId: string;
  travelers: number;
  totalAmount: number;
  specialRequests: string;
  status: "confirmed" | "pending" | "cancelled";
  createdAt: string;
}

export interface AdminStats {
  totalTrips: number;
  publishedTrips: number;
  totalAvailableSeats: number;
  totalBookings: number;
  bookedTravelers: number;
  totalRevenue: number;
  totalEvents: number;
  publishedEvents: number;
  totalAvailableSpots: number;
  totalRegistrations: number;
  registeredAttendees: number;
  totalEventRevenue: number;
  totalInternships: number;
  publishedInternships: number;
  totalAvailableOpenings: number;
  totalInternshipApplications: number;
  pendingInternshipApplications: number;
  shortlistedInternshipApplications: number;
  acceptedInternshipApplications: number;
  totalPromotions: number;
  publishedPromotions: number;
  totalAvailablePromotionSlots: number;
  totalPromotionBookings: number;
  pendingPromotionBookings: number;
  confirmedPromotionBookings: number;
  totalPromotionRevenue: number;
  totalUpdates: number;
  publishedUpdates: number;
  pinnedUpdates: number;
  urgentUpdates: number;
  totalUpdateViews: number;
  totalAds: number;
  publishedAds: number;
  totalAdRevenue: number;
  totalAdClicks: number;
  totalCustomers: number;
  totalPageViews: number;
  todayPageViews: number;
  uniqueVisitorsToday: number;
  totalUniqueVisitors: number;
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

export interface CollegeUpdateInput {
  slug?: string;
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
}

export interface AnalyticsSummary {
  allTimeViews: number;
  allTimeUniqueVisitors: number;
  allTimeSessions: number;
  rangeViews: number;
  rangeUniqueVisitors: number;
  rangeSessions: number;
  activePagesCount: number;
  todayViews: number;
  todayUniqueVisitors: number;
  todaySessions: number;
  yesterdayViews: number;
  yesterdayUniqueVisitors: number;
  weekViews: number;
  weekUniqueVisitors: number;
  monthViews: number;
  monthUniqueVisitors: number;
  avgDailyViews: number;
  viewsGrowthPct: number;
}

export interface DailyVisitPoint {
  date: string;
  views: number;
  uniqueVisitors: number;
  sessions: number;
}

export interface HourlyVisitPoint {
  hour: number;
  label: string;
  views: number;
}

export interface TopPageRow {
  path: string;
  pageTitle: string;
  views: number;
  uniqueVisitors: number;
  sharePct: number;
  lastVisitedAt: string;
}

export interface DeviceBreakdownRow {
  device: string;
  count: number;
  sharePct: number;
}

export interface ReferrerRow {
  source: string;
  count: number;
  sharePct: number;
}

export interface TopUpdateRow {
  id: number;
  slug: string;
  title: string;
  category: string;
  priority: UpdatePriority;
  views: number;
  noticeDate: string;
  status: "published" | "draft";
}

export interface RecentVisitRow {
  id: number;
  path: string;
  pageTitle: string;
  deviceType: string;
  referrer: string;
  visitDate: string;
  createdAt: string;
}

export interface AnalyticsOverview {
  rangeDays: number;
  startDate: string;
  endDate: string;
  summary: AnalyticsSummary;
  daily: DailyVisitPoint[];
  hourlyToday: HourlyVisitPoint[];
  topPages: TopPageRow[];
  devices: DeviceBreakdownRow[];
  referrers: ReferrerRow[];
  topUpdates: TopUpdateRow[];
  recentVisits: RecentVisitRow[];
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

export interface InternshipInput {
  slug?: string;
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
}

export interface InternshipApplication {
  id: number;
  applicationRef: string;
  internshipId: number;
  userId?: number | null;
  internshipTitle?: string;
  internshipSlug?: string;
  companyName?: string;
  opportunityType?: string;
  fullName: string;
  email: string;
  phone: string;
  collegeId: string;
  courseYear: string;
  portfolioUrl: string;
  resumeUrl: string;
  coverNote: string;
  status: "pending" | "shortlisted" | "accepted" | "rejected";
  createdAt: string;
}

export interface CustomerUser {
  id: number;
  fullName: string;
  email: string;
  phone: string;
  collegeId: string;
  role: string;
  createdAt: string;
  updatedAt: string;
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
  createdAt: string;
  updatedAt: string;
}

export interface SiteAdInput {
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
  updatedAt: string;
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

export interface PromotionInput {
  slug?: string;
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
}

export interface PromotionBooking {
  id: number;
  bookingRef: string;
  promotionId: number | null;
  promotionTitle?: string;
  promotionSlug?: string;
  promotionChannel?: string;
  promotionPlacement?: string;
  promotionType: string;
  promotionDescription: string;
  budget: string;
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
  specialRequests: string;
  adminNotes: string;
  status: "pending" | "contacted" | "confirmed" | "cancelled";
  createdAt: string;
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

export interface EventInput {
  slug?: string;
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
}

export interface EventRegistration {
  id: number;
  registrationRef: string;
  eventId: number;
  eventTitle?: string;
  eventSlug?: string;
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
  specialRequests: string;
  status: "confirmed" | "pending" | "cancelled";
  createdAt: string;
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

export async function fetchTrips(params?: {
  status?: string;
  search?: string;
  category?: string;
}): Promise<Trip[]> {
  const qs = new URLSearchParams();
  if (params?.status) qs.set("status", params.status);
  if (params?.search) qs.set("search", params.search);
  if (params?.category) qs.set("category", params.category);
  const query = qs.toString();
  const data = await apiRequest<{ trips: Trip[] }>(
    `/api/trips${query ? `?${query}` : ""}`
  );
  return data.trips;
}

export async function fetchTrip(idOrSlug: string): Promise<Trip> {
  const data = await apiRequest<{ trip: Trip }>(
    `/api/trips/${encodeURIComponent(idOrSlug)}`
  );
  return data.trip;
}

export async function fetchStats(): Promise<AdminStats> {
  const data = await apiRequest<{ stats: AdminStats }>("/api/stats");
  return data.stats;
}

export async function createTrip(payload: TripInput): Promise<Trip> {
  const data = await apiRequest<{ trip: Trip }>("/api/trips", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return data.trip;
}

export async function updateTrip(
  id: number | string,
  payload: Partial<TripInput>
): Promise<Trip> {
  const data = await apiRequest<{ trip: Trip }>(`/api/trips/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
  return data.trip;
}

export async function deleteTrip(id: number | string): Promise<void> {
  await apiRequest(`/api/trips/${id}`, {
    method: "DELETE",
  });
}

export async function uploadImageFile(file: File): Promise<string> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Failed to read selected file."));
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

export async function fetchBookings(params?: {
  tripId?: string;
  status?: string;
}): Promise<Booking[]> {
  const qs = new URLSearchParams();
  if (params?.tripId) qs.set("tripId", params.tripId);
  if (params?.status) qs.set("status", params.status);
  const query = qs.toString();
  const data = await apiRequest<{ bookings: Booking[] }>(
    `/api/bookings${query ? `?${query}` : ""}`
  );
  return data.bookings;
}

export async function updateBookingStatus(
  id: number,
  status: "confirmed" | "pending" | "cancelled"
): Promise<Booking> {
  const data = await apiRequest<{ booking: Booking }>(`/api/bookings/${id}`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
  return data.booking;
}

export async function fetchEvents(params?: {
  status?: string;
  search?: string;
  category?: string;
}): Promise<CampusEvent[]> {
  const qs = new URLSearchParams();
  if (params?.status) qs.set("status", params.status);
  if (params?.search) qs.set("search", params.search);
  if (params?.category) qs.set("category", params.category);
  const query = qs.toString();
  const data = await apiRequest<{ events: CampusEvent[] }>(
    `/api/events${query ? `?${query}` : ""}`
  );
  return data.events;
}

export async function fetchEvent(idOrSlug: string): Promise<CampusEvent> {
  const data = await apiRequest<{ event: CampusEvent }>(
    `/api/events/${encodeURIComponent(idOrSlug)}`
  );
  return data.event;
}

export async function createEvent(payload: EventInput): Promise<CampusEvent> {
  const data = await apiRequest<{ event: CampusEvent }>("/api/events", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return data.event;
}

export async function updateEvent(
  id: number | string,
  payload: Partial<EventInput>
): Promise<CampusEvent> {
  const data = await apiRequest<{ event: CampusEvent }>(`/api/events/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
  return data.event;
}

export async function deleteEvent(id: number | string): Promise<void> {
  await apiRequest(`/api/events/${id}`, {
    method: "DELETE",
  });
}

export async function fetchRegistrations(params?: {
  eventId?: string;
  status?: string;
}): Promise<EventRegistration[]> {
  const qs = new URLSearchParams();
  if (params?.eventId) qs.set("eventId", params.eventId);
  if (params?.status) qs.set("status", params.status);
  const query = qs.toString();
  const data = await apiRequest<{ registrations: EventRegistration[] }>(
    `/api/registrations${query ? `?${query}` : ""}`
  );
  return data.registrations;
}

export async function updateRegistrationStatus(
  id: number,
  status: "confirmed" | "pending" | "cancelled"
): Promise<EventRegistration> {
  const data = await apiRequest<{ registration: EventRegistration }>(
    `/api/registrations/${id}`,
    {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }
  );
  return data.registration;
}

export async function fetchInternships(params?: {
  status?: string;
  search?: string;
  opportunityType?: string;
}): Promise<Internship[]> {
  const qs = new URLSearchParams();
  if (params?.status) qs.set("status", params.status);
  if (params?.search) qs.set("search", params.search);
  if (params?.opportunityType) qs.set("opportunityType", params.opportunityType);
  const query = qs.toString();
  const data = await apiRequest<{ internships: Internship[] }>(
    `/api/internships${query ? `?${query}` : ""}`
  );
  return data.internships;
}

export async function fetchInternship(idOrSlug: string): Promise<Internship> {
  const data = await apiRequest<{ internship: Internship }>(
    `/api/internships/${encodeURIComponent(idOrSlug)}`
  );
  return data.internship;
}

export async function createInternship(
  payload: InternshipInput
): Promise<Internship> {
  const data = await apiRequest<{ internship: Internship }>("/api/internships", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return data.internship;
}

export async function updateInternship(
  id: number | string,
  payload: Partial<InternshipInput>
): Promise<Internship> {
  const data = await apiRequest<{ internship: Internship }>(
    `/api/internships/${id}`,
    {
      method: "PUT",
      body: JSON.stringify(payload),
    }
  );
  return data.internship;
}

export async function deleteInternship(id: number | string): Promise<void> {
  await apiRequest(`/api/internships/${id}`, {
    method: "DELETE",
  });
}

export async function fetchInternshipApplications(params?: {
  internshipId?: string;
  status?: string;
}): Promise<InternshipApplication[]> {
  const qs = new URLSearchParams();
  if (params?.internshipId) qs.set("internshipId", params.internshipId);
  if (params?.status) qs.set("status", params.status);
  const query = qs.toString();
  const data = await apiRequest<{ applications: InternshipApplication[] }>(
    `/api/internship-applications${query ? `?${query}` : ""}`
  );
  return data.applications;
}

export async function updateInternshipApplicationStatus(
  id: number,
  status: "pending" | "shortlisted" | "accepted" | "rejected"
): Promise<InternshipApplication> {
  const data = await apiRequest<{ application: InternshipApplication }>(
    `/api/internship-applications/${id}`,
    {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }
  );
  return data.application;
}

export async function deleteInternshipApplication(id: number): Promise<void> {
  await apiRequest(`/api/internship-applications/${id}`, {
    method: "DELETE",
  });
}

export async function fetchCustomers(search?: string): Promise<CustomerUser[]> {
  const qs = new URLSearchParams();
  if (search) qs.set("search", search);
  const query = qs.toString();
  const data = await apiRequest<{ customers: CustomerUser[] }>(
    `/api/auth/customers${query ? `?${query}` : ""}`
  );
  return data.customers;
}

export async function fetchAds(params?: {
  status?: string;
  adType?: string;
}): Promise<SiteAd[]> {
  const qs = new URLSearchParams();
  if (params?.status) qs.set("status", params.status);
  if (params?.adType) qs.set("adType", params.adType);
  const query = qs.toString();
  const data = await apiRequest<{ ads: SiteAd[] }>(
    `/api/ads${query ? `?${query}` : ""}`
  );
  return data.ads;
}

export async function fetchAd(id: string | number): Promise<SiteAd> {
  const data = await apiRequest<{ ad: SiteAd }>(`/api/ads/${id}`);
  return data.ad;
}

export async function createAd(payload: SiteAdInput): Promise<SiteAd> {
  const data = await apiRequest<{ ad: SiteAd }>("/api/ads", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return data.ad;
}

export async function updateAd(
  id: number | string,
  payload: Partial<SiteAdInput>
): Promise<SiteAd> {
  const data = await apiRequest<{ ad: SiteAd }>(`/api/ads/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
  return data.ad;
}

export async function deleteAd(id: number | string): Promise<void> {
  await apiRequest(`/api/ads/${id}`, {
    method: "DELETE",
  });
}

export async function fetchSiteSettings(): Promise<SiteSettings> {
  const data = await apiRequest<{ settings: SiteSettings }>("/api/settings");
  return data.settings;
}

export async function updateSiteSettings(
  payload: Partial<SiteSettings>
): Promise<SiteSettings> {
  const data = await apiRequest<{ settings: SiteSettings }>("/api/settings", {
    method: "PUT",
    body: JSON.stringify(payload),
  });
  return data.settings;
}

export async function fetchPromotions(params?: {
  status?: string;
  search?: string;
  channel?: string;
}): Promise<Promotion[]> {
  const qs = new URLSearchParams();
  if (params?.status) qs.set("status", params.status);
  if (params?.search) qs.set("search", params.search);
  if (params?.channel) qs.set("channel", params.channel);
  const query = qs.toString();
  const data = await apiRequest<{ promotions: Promotion[] }>(
    `/api/promotions${query ? `?${query}` : ""}`
  );
  return data.promotions;
}

export async function fetchPromotion(idOrSlug: string): Promise<Promotion> {
  const data = await apiRequest<{ promotion: Promotion }>(
    `/api/promotions/${encodeURIComponent(idOrSlug)}`
  );
  return data.promotion;
}

export async function createPromotion(
  payload: PromotionInput
): Promise<Promotion> {
  const data = await apiRequest<{ promotion: Promotion }>("/api/promotions", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return data.promotion;
}

export async function updatePromotion(
  id: number | string,
  payload: Partial<PromotionInput>
): Promise<Promotion> {
  const data = await apiRequest<{ promotion: Promotion }>(
    `/api/promotions/${id}`,
    {
      method: "PUT",
      body: JSON.stringify(payload),
    }
  );
  return data.promotion;
}

export async function deletePromotion(id: number | string): Promise<void> {
  await apiRequest(`/api/promotions/${id}`, {
    method: "DELETE",
  });
}

export async function fetchPromotionBookings(params?: {
  promotionId?: string;
  status?: string;
}): Promise<PromotionBooking[]> {
  const qs = new URLSearchParams();
  if (params?.promotionId) qs.set("promotionId", params.promotionId);
  if (params?.status) qs.set("status", params.status);
  const query = qs.toString();
  const data = await apiRequest<{ promotionBookings: PromotionBooking[] }>(
    `/api/promotion-bookings${query ? `?${query}` : ""}`
  );
  return data.promotionBookings;
}

export async function updatePromotionBookingStatus(
  id: number,
  payload:
    | "pending"
    | "contacted"
    | "confirmed"
    | "cancelled"
    | {
        status?: "pending" | "contacted" | "confirmed" | "cancelled";
        adminNotes?: string;
        totalAmount?: number;
      }
): Promise<PromotionBooking> {
  const body = typeof payload === "string" ? { status: payload } : payload;
  const data = await apiRequest<{ promotionBooking: PromotionBooking }>(
    `/api/promotion-bookings/${id}`,
    {
      method: "PATCH",
      body: JSON.stringify(body),
    }
  );
  return data.promotionBooking;
}

export async function deletePromotionBooking(id: number): Promise<void> {
  await apiRequest(`/api/promotion-bookings/${id}`, {
    method: "DELETE",
  });
}

export async function fetchUpdates(params?: {
  status?: string;
  search?: string;
  category?: string;
  priority?: string;
}): Promise<CollegeUpdate[]> {
  const qs = new URLSearchParams();
  if (params?.status) qs.set("status", params.status);
  if (params?.search) qs.set("search", params.search);
  if (params?.category) qs.set("category", params.category);
  if (params?.priority) qs.set("priority", params.priority);
  const query = qs.toString();
  const data = await apiRequest<{ updates: CollegeUpdate[] }>(
    `/api/updates${query ? `?${query}` : ""}`
  );
  return data.updates;
}

export async function fetchUpdate(idOrSlug: string): Promise<CollegeUpdate> {
  const data = await apiRequest<{ update: CollegeUpdate }>(
    `/api/updates/${encodeURIComponent(idOrSlug)}`
  );
  return data.update;
}

export async function createUpdate(
  payload: CollegeUpdateInput
): Promise<CollegeUpdate> {
  const data = await apiRequest<{ update: CollegeUpdate }>("/api/updates", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return data.update;
}

export async function updateCollegeUpdate(
  id: number | string,
  payload: Partial<CollegeUpdateInput>
): Promise<CollegeUpdate> {
  const data = await apiRequest<{ update: CollegeUpdate }>(`/api/updates/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
  return data.update;
}

export async function deleteCollegeUpdate(id: number | string): Promise<void> {
  await apiRequest(`/api/updates/${id}`, {
    method: "DELETE",
  });
}

export async function fetchAnalyticsOverview(
  days = 30
): Promise<AnalyticsOverview> {
  const data = await apiRequest<{ analytics: AnalyticsOverview }>(
    `/api/analytics/overview?days=${encodeURIComponent(String(days))}`
  );
  return data.analytics;
}
