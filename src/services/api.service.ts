import axios from 'axios';
import axiosRetry from 'axios-retry';
import type { MedicalRecord, ShareToken, Doctor, TimeSlot, Appointment, NewRecordPayload, EncryptedRecord, StaffMember, PatientAdmission, HospitalMetrics, ComplianceReport, BulkRecordImportRow, BulkImportResponse } from '@/types';

/**
 * Shared axios instance for all API calls.
 * - `baseURL`: read from `NEXT_PUBLIC_API_URL` (empty string if unset, i.e. relative requests).
 * - `headers`: defaults to `Content-Type: application/json`; overridden per-call where needed
 *   (e.g. multipart uploads in {@link uploadEncryptedRecord}).
 */
const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL ?? '',
  headers: { 'Content-Type': 'application/json' },
});

// Implement retry-with-backoff for transient network failures
axiosRetry(api, {
  retries: 3,
  retryDelay: axiosRetry.exponentialDelay,
  retryCondition: (error) => {
    return axiosRetry.isNetworkOrIdempotentRequestError(error) || (error.response ? error.response.status >= 500 : false);
  },
});

/** Normalized error shape produced by the response interceptor below. */
export interface ApiError {
  message: string;
  status: number;
  code: string;
  data: unknown;
}

// Access token from the wallet (SEP-10) login, kept in memory only.
let apiAuthToken: string | null = null;

/** Set or clear the bearer token sent with API requests. */
export function setApiAuthToken(token: string | null): void {
  apiAuthToken = token;
}

api.interceptors.request.use((config) => {
  if (apiAuthToken) {
    config.headers.set('Authorization', `Bearer ${apiAuthToken}`);
  }
  return config;
});

// Normalize error responses into a consistent shape
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const normalizedError: ApiError = {
      message: error.response?.data?.message || error.message || 'An unexpected error occurred',
      status: error.response?.status || 500,
      code: error.code || 'UNKNOWN_ERROR',
      data: error.response?.data || null,
    };
    return Promise.reject(normalizedError);
  }
);

/** Generic cursor-paginated response envelope used by list endpoints. */
export interface PaginatedResponse<T> {
  data: T[];
  nextCursor: string | null;
  total: number;
}

// Medical Records

/**
 * Fetch all medical records for a patient.
 * @param patientAddress - Patient's wallet address.
 * @returns Array of {@link MedicalRecord}.
 * @throws {ApiError} On network failure or non-2xx response.
 */
export const fetchRecords = (patientAddress: string) =>
  api.get<MedicalRecord[]>('/records', { params: { patientAddress } }).then((r) => r.data);

/**
 * Fetch a patient's medical records with cursor-based pagination.
 * @param patientAddress - Patient's wallet address.
 * @param cursor - Opaque cursor from a previous page's `nextCursor`; omit for the first page.
 * @param limit - Max records per page (default 10).
 * @returns {@link PaginatedResponse} of {@link MedicalRecord}.
 * @throws {ApiError} On network failure or non-2xx response.
 */
export const fetchRecordsPaginated = (patientAddress: string, cursor?: string, limit = 10) =>
  api
    .get<PaginatedResponse<MedicalRecord>>('/records', {
      params: { patientAddress, cursor, limit },
    })
    .then((r) => r.data);

/**
 * Share a medical record with another provider.
 * @param recordId - ID of the record to share.
 * @param providerAddress - Wallet address of the receiving provider.
 * @returns The generated {@link ShareToken}.
 * @throws {ApiError} On network failure or non-2xx response.
 */
export const shareRecord = (recordId: string, providerAddress: string) =>
  api.post<ShareToken>(`/records/${recordId}/share`, { providerAddress }).then((r) => r.data);

// Doctors & Slots

/**
 * Fetch the list of doctors, optionally filtered by specialty.
 * @param specialty - Optional specialty filter.
 * @param signal - Optional {@link AbortSignal} to cancel the request.
 * @returns Array of {@link Doctor}.
 * @throws {ApiError} On network failure or non-2xx response.
 */
export const fetchDoctors = (specialty?: string, signal?: AbortSignal) =>
  api
    .get<Doctor[]>('/doctors', {
      params: specialty ? { specialty } : {},
      ...(signal ? { signal } : {}),
    })
    .then((r) => r.data);

/**
 * Fetch a doctor's patients with cursor-based pagination.
 * @param doctorAddress - Doctor's wallet address.
 * @param cursor - Opaque cursor from a previous page's `nextCursor`; omit for the first page.
 * @param limit - Max patients per page (default 10).
 * @returns {@link PaginatedResponse} of patient summary records.
 * @throws {ApiError} On network failure or non-2xx response.
 */
export const fetchDoctorPatientsPaginated = (doctorAddress: string, cursor?: string, limit = 10) =>
  api
    .get<
      PaginatedResponse<{
        name: string;
        initials: string;
        age: number;
        lastVisit: string;
        status: string;
        records: number;
        addr: string;
      }>
    >('/doctors/patients', {
      params: { doctorAddress, cursor, limit },
    })
    .then((r) => r.data);

/**
 * Fetch available appointment slots for a doctor.
 * @param doctorId - Doctor's ID.
 * @returns Array of {@link TimeSlot}.
 * @throws {ApiError} On network failure or non-2xx response.
 */
export const fetchSlots = (doctorId: string) =>
  api.get<TimeSlot[]>(`/doctors/${doctorId}/slots`).then((r) => r.data);

// Appointments

/**
 * Fetch appointments for a patient or doctor.
 * @param address - Wallet address of the patient or doctor.
 * @param role - Whether `address` identifies a `'patient'` or `'doctor'`.
 * @returns Array of {@link Appointment}.
 * @throws {ApiError} On network failure or non-2xx response.
 */
export const fetchAppointments = (address: string, role: 'patient' | 'doctor') =>
  api.get<Appointment[]>('/appointments', { params: { address, role } }).then((r) => r.data);

/**
 * Create a new appointment.
 * @param payload - Appointment fields, excluding server-assigned `id`, `status`, and `txHash`.
 * @returns The created {@link Appointment}.
 * @throws {ApiError} On network failure or non-2xx response.
 */
export const createAppointment = (payload: Omit<Appointment, 'id' | 'status' | 'txHash'>) =>
  api.post<Appointment>('/appointments', payload).then((r) => r.data);

/**
 * Cancel an appointment.
 * @param id - Appointment ID.
 * @returns The updated {@link Appointment}.
 * @throws {ApiError} On network failure or non-2xx response.
 */
export const cancelAppointment = (id: string) =>
  api.patch<Appointment>(`/appointments/${id}/cancel`).then((r) => r.data);

/**
 * Update an appointment's status.
 * @param id - Appointment ID.
 * @param status - New status value.
 * @returns The updated {@link Appointment}.
 * @throws {ApiError} On network failure or non-2xx response.
 */
export const updateAppointmentStatus = (id: string, status: Appointment['status']) =>
  api.patch<Appointment>(`/appointments/${id}/status`, { status }).then((r) => r.data);

/**
 * Create a new medical record (doctor-initiated).
 * @param payload - New record fields; see {@link NewRecordPayload}.
 * @returns The created {@link MedicalRecord}.
 * @throws {ApiError} On network failure or non-2xx response.
 */
export const createRecord = (payload: NewRecordPayload) =>
  api.post<MedicalRecord>('/records', payload).then((r) => r.data);

export default api;

/**
 * Upload an encrypted medical record.
 * @param formData - Multipart form data containing the encrypted payload; sent with
 *   `Content-Type: multipart/form-data`, overriding the instance default.
 * @returns The stored {@link EncryptedRecord}.
 * @throws {ApiError} On network failure or non-2xx response.
 */
export const uploadEncryptedRecord = (formData: FormData) =>
  api
    .post<EncryptedRecord>('/records/encrypted', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    .then((r) => r.data);

// Hospital — metrics, staff, admissions, compliance

/**
 * Fetch aggregate metrics for a hospital.
 * @param hospitalAddress - Hospital's wallet address.
 * @returns {@link HospitalMetrics}.
 * @throws {ApiError} On network failure or non-2xx response.
 */
export const fetchHospitalMetrics = (hospitalAddress: string) =>
  api
    .get<HospitalMetrics>('/hospital/metrics', { params: { hospitalAddress } })
    .then((r) => r.data);

/**
 * Fetch a hospital's staff list.
 * @param hospitalAddress - Hospital's wallet address.
 * @returns Array of {@link StaffMember}.
 * @throws {ApiError} On network failure or non-2xx response.
 */
export const fetchStaff = (hospitalAddress: string) =>
  api.get<StaffMember[]>('/hospital/staff', { params: { hospitalAddress } }).then((r) => r.data);

/**
 * Fetch a hospital's current patient admissions.
 * @param hospitalAddress - Hospital's wallet address.
 * @returns Array of {@link PatientAdmission}.
 * @throws {ApiError} On network failure or non-2xx response.
 */
export const fetchAdmissions = (hospitalAddress: string) =>
  api
    .get<PatientAdmission[]>('/hospital/admissions', { params: { hospitalAddress } })
    .then((r) => r.data);

/**
 * Fetch compliance reports for a hospital.
 * @param hospitalAddress - Hospital's wallet address.
 * @returns Array of {@link ComplianceReport}.
 * @throws {ApiError} On network failure or non-2xx response.
 */
export const fetchComplianceReports = (hospitalAddress: string) =>
  api
    .get<ComplianceReport[]>('/hospital/compliance', { params: { hospitalAddress } })
    .then((r) => r.data);

/**
 * Apply a bulk action to a set of hospital staff members.
 * @param hospitalAddress - Hospital's wallet address.
 * @param staffIds - IDs of the staff members to update.
 * @param action - Action to apply: `'activate'`, `'deactivate'`, or `'remove'`.
 * @returns Server response payload for the bulk operation.
 * @throws {ApiError} On network failure or non-2xx response.
 */
export const bulkUpdateStaff = (
  hospitalAddress: string,
  staffIds: string[],
  action: 'activate' | 'deactivate' | 'remove',
) => api.post('/hospital/staff/bulk', { hospitalAddress, staffIds, action }).then((r) => r.data);

/**
 * Bulk import medical records for a patient.
 * @param patientAddress - Patient's wallet address.
 * @param records - Rows to import; see {@link BulkRecordImportRow}.
 * @returns {@link BulkImportResponse} summarizing successes/failures.
 * @throws {ApiError} On network failure or non-2xx response.
 */
export const bulkImportRecords = (patientAddress: string, records: BulkRecordImportRow[]) =>
  api.post<BulkImportResponse>('/records/batch', { patientAddress, records }).then((r) => r.data);

export type ListingKind = 'equipment' | 'orthodox_drug' | 'native_drug' | 'personnel';
export type TradeMode = 'sale' | 'rental' | 'hire';

export interface MarketplaceListing {
  id: string;
  kind: ListingKind;
  mode: TradeMode;
  title: string;
  description?: string;
  unitPrice: string;
  currency: string;
  stock: number;
  location?: string;
  regulatoryNumber?: string;
  verified: boolean;
  /** Set when `currency` was requested: the price converted by the API. */
  displayPrice?: string;
  displayCurrency?: string;
  /** IPFS CIDs of the seller's photos. */
  images?: string[];
  /** Gateway URLs for {@link images}, added by the API. */
  imageUrls?: string[];
  /** Listing id returned by `create_listing`; required to place an order. */
  onChainListingId?: string | null;
  sellerStellarAddress?: string;
}

export type MarketplaceOrderStatus = 'escrowed' | 'released' | 'refunded';
export type MarketplacePaymentStatus = 'unpaid' | 'paid';

export interface MarketplaceOrder {
  id: string;
  onChainOrderId: string;
  onChainListingId?: string | null;
  buyerAddress: string;
  sellerAddress: string;
  units: number;
  amount: string;
  currency: string;
  status: MarketplaceOrderStatus;
  disputed: boolean;
  paymentStatus: MarketplacePaymentStatus;
  paidAt?: string | null;
  txHash?: string | null;
  createdAt: string;
  listing?: MarketplaceListing | null;
}

/**
 * Fetch verified Iwosan marketplace listings (equipment, drugs, personnel).
 * @param filters - Optional kind, mode and title search.
 * @returns Array of {@link MarketplaceListing}.
 * @throws {ApiError} On network failure or non-2xx response.
 */
export const fetchMarketplaceListings = (
  filters: {
    kind?: ListingKind;
    mode?: TradeMode;
    search?: string;
    /** Display prices in NGN, USDC or XLM. */
    currency?: string;
  } = {},
) =>
  api.get<MarketplaceListing[]>('/marketplace/listings', { params: filters }).then((r) => r.data);

/**
 * Fetch one marketplace listing, including its on-chain listing id.
 * @param id - Listing id (UUID).
 * @returns The {@link MarketplaceListing}.
 * @throws {ApiError} On network failure or when the listing does not exist.
 */
export const fetchMarketplaceListing = (id: string) =>
  api.get<MarketplaceListing>(`/marketplace/listings/${id}`).then((r) => r.data);

/** Body for `POST /marketplace/listings`; mirrors the API's `CreateListingDto`. */
export interface CreateMarketplaceListingPayload {
  kind: ListingKind;
  mode: TradeMode;
  title: string;
  description?: string;
  /** Decimal amount as a string, e.g. `"12.5"`. */
  unitPrice: string;
  currency?: string;
  stock?: number;
  location?: string;
  regulatoryNumber?: string;
  /** Seller's Stellar public key (`G...`, 56 characters). */
  sellerStellarAddress: string;
}

/**
 * Create a marketplace listing for the authenticated seller. Drugs and
 * personnel are returned as pending until an admin verifies them.
 * @param payload - Listing details; see {@link CreateMarketplaceListingPayload}.
 * @returns The created {@link MarketplaceListing}.
 * @throws {ApiError} 400 for invalid details, 401 without a wallet login.
 */
export const createMarketplaceListing = (payload: CreateMarketplaceListingPayload) =>
  api.post<MarketplaceListing>('/marketplace/listings', payload).then((r) => r.data);

/**
 * Upload the seller's photos for a listing (max 5). The API strips EXIF data
 * and returns the stored CIDs with their gateway URLs.
 * @param id - Listing id (UUID).
 * @param files - JPEG, PNG or WebP photos; the API rejects anything else.
 * @throws {ApiError} 401 without a wallet login, 403 when not the owner.
 */
export const uploadMarketplaceListingImages = (id: string, files: File[]) => {
  const formData = new FormData();
  for (const file of files) {
    formData.append('images', file);
  }
  return api
    .post<{ images: string[]; imageUrls: string[] }>(`/marketplace/listings/${id}/images`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    .then((r) => r.data);
};

/**
 * Take one of the seller's listings off the marketplace.
 * @param id - Listing id (UUID).
 * @throws {ApiError} 401 without a wallet login, 403 when not the owner.
 */
export const deactivateMarketplaceListing = (id: string) =>
  api.delete<void>(`/marketplace/listings/${id}`).then(() => undefined);

/**
 * The seller's own listings, newest first. The public catalogue only exposes
 * verified, active listings, so pending entries are merged in by the dashboard
 * as they are created.
 * @param sellerAddress - Seller's Stellar public key.
 * @returns Array of {@link MarketplaceListing} owned by that address.
 * @throws {ApiError} On network failure or non-2xx response.
 */
export const fetchSellerListings = async (sellerAddress: string) => {
  const listings = await fetchMarketplaceListings();
  return listings.filter((listing) => listing.sellerStellarAddress === sellerAddress);
};

/**
 * Fetch the escrowed orders where the connected user is the buyer or seller.
 * @param role - Which side of the orders to return.
 * @returns Array of {@link MarketplaceOrder}.
 * @throws {ApiError} On network failure or when the request is unauthenticated.
 */
export const fetchMarketplaceOrders = (role: 'buyer' | 'seller') =>
  api.get<MarketplaceOrder[]>('/marketplace/orders', { params: { role } }).then((r) => r.data);

/**
 * Flag an escrowed order for admin resolution.
 * @param id - Order id (UUID).
 * @returns The updated {@link MarketplaceOrder}.
 * @throws {ApiError} On network failure or when the caller is not a party to the order.
 */
export const openOrderDispute = (id: string) =>
  api.post<MarketplaceOrder>(`/marketplace/orders/${id}/dispute`).then((r) => r.data);

/** Strict-receive path-payment quote for paying a listing with another asset. */
export interface MarketplaceQuote {
  listingId: string;
  units: number;
  /** Asset the buyer pays with, as `XLM` or `CODE:ISSUER`. */
  sourceAsset: string;
  /** Estimated amount of `sourceAsset` the buyer pays. */
  sourceAmount: string;
  /** Asset the listing is priced in, as `CODE:ISSUER`. */
  destinationAsset: string;
  destinationAmount: string;
  /** Intermediate assets in the payment path. */
  path: string[];
  xdr: string | null;
  expiresAt: string;
}

/**
 * Quote paying for a listing with another asset (e.g. NGN or XLM). Requested
 * without `sourceAccount`, so only the price and path are returned.
 * @param params - Listing id, number of units and the asset the buyer pays with.
 * @returns A {@link MarketplaceQuote}.
 * @throws {ApiError} On network failure, or 404 when no payment path exists.
 */
export const fetchMarketplaceQuote = (params: {
  listingId: string;
  units: number;
  sourceAsset: string;
}) => api.get<MarketplaceQuote>('/marketplace/quotes', { params }).then((r) => r.data);
