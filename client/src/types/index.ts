export type UserRole = 'DEVOTEE' | 'SEVA_VOLUNTEER' | 'ADMIN';
export type ApprovalStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'REVOKED';

export interface User {
  id: string;
  fullName: string;
  email: string;
  mobile: string | null;
  role: UserRole;
  approvalStatus: ApprovalStatus;
  canScanCheckin: boolean;
  canScanPrasadam: boolean;
  canScanGift: boolean;
  referralCode: string | null;
}

export interface EntryPass {
  id: string;
  registrationId: string;
  fullName: string;
  email: string | null;
  mobile: string | null;
  gender?: string | null;
  age?: number | null;
  occupation?: string | null;
  institution?: string | null;
  category: 'YOUTH' | 'VIP' | 'SEVA';
  city: string | null;
  district: string | null;
  state?: string | null;
  selectedSankalpId?: string | null;
  sankalpSelectedAt?: string | null;
  sankalpStatus?: 'NOT_STARTED' | 'ACTIVE';
  nashaMuktiMember?: boolean;
  nashaMuktiPledgeAccepted?: boolean;
  nashaMuktiPledgeAcceptedAt?: string | null;
  qrToken: string | null;
  checkedInAt: string | null;
  checkedInGate: string | null;
  prasadamAt: string | null;
  giftAt: string | null;
  createdAt: string;
}

export interface OverviewCategoryStats {
  registered: number;
  checkedIn: number;
  checkinPending: number;
  prasadamDone: number;
  prasadamPending: number;
  giftDone: number;
  giftPending: number;
}

export interface AdminOverview {
  devotees: OverviewCategoryStats;
  vips: OverviewCategoryStats;
  seva: OverviewCategoryStats;
  updatedAt: string;
}

export interface MyReferralItem {
  registrationId: string;
  fullName: string;
  registeredAt: string;
  status: 'CHECKED_IN' | 'REGISTERED';
}

export interface MyReferralsResponse {
  referralCode: string | null;
  referralPath: string | null;
  summary: {
    totalReferred: number;
    checkedInCount: number;
  };
  referrals: MyReferralItem[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
