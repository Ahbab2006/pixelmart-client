export type UserRole = "buyer" | "seller" | "admin";
export type AccountStatus = "active" | "blocked";
export type SellerApplicationStatus = "none" | "pending" | "approved" | "rejected";
export type ProductStatus = "pending" | "approved" | "rejected" | "archived";
export type PaymentStatus = "pending" | "paid" | "failed" | "cancelled";
export type OrderStatus = "pending" | "completed" | "cancelled";

export interface SellerApplication {
  status: SellerApplicationStatus;
  storeName: string;
  storeDescription: string;
  portfolioUrl?: string;
  expertise?: string;
  rejectionReason?: string;
  submittedAt?: string;
  reviewedAt?: string;
  reviewedBy?: string;
}

export interface UserProfile {
  _id: string;
  id?: string;
  name: string;
  email: string;
  image?: string;
  role: UserRole;
  accountStatus: AccountStatus;
  phone?: string;
  bio?: string;
  storeName?: string;
  storeDescription?: string;
  sellerApplication?: SellerApplication;
  createdAt?: string;
}

export interface Category {
  _id: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
  isActive: boolean;
}

export interface Product {
  _id: string;
  title: string;
  slug: string;
  categoryId: string;
  categoryName: string;
  sellerId: string;
  sellerName: string;
  shortDescription: string;
  fullDescription: string;
  thumbnailUrl: string;
  previewImages: string[];
  fileName: string;
  fileType: string;
  fileSizeBytes: number;
  fileSizeLabel: string;
  regularPrice: number;
  discountPrice?: number | null;
  effectivePrice: number;
  tags: string[];
  status: ProductStatus;
  rejectionReason?: string;
  totalSales: number;
  averageRating: number;
  reviewCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface PaginationMeta {
  totalCount: number;
  currentPage: number;
  totalPages: number;
  pageSize: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface Review {
  _id: string;
  productId: string;
  productTitle: string;
  sellerId: string;
  buyerId: string;
  buyerName: string;
  buyerImage?: string;
  orderId: string;
  rating: number;
  comment: string;
  isRemoved: boolean;
  moderationReason?: string;
  moderatedBy?: string;
  moderatedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface BuyerReviewSummary {
  _id: string;
  rating: number;
  comment: string;
  isRemoved: boolean;
  moderationReason?: string;
}

export interface OrderItem {
  productId: string;
  title: string;
  thumbnailUrl: string;
  fileType: string;
  fileSizeLabel: string;
  sellerId: string;
  sellerName: string;
  regularPrice: number;
  unitPrice: number;
  quantity: number;
  commissionRate: number;
  commissionAmount: number;
  sellerNetAmount: number;
  downloadCount: number;
  lastDownloadedAt?: string | null;
  canReview?: boolean;
  canEditReview?: boolean;
  existingReview?: BuyerReviewSummary | null;
}

export interface PaymentSummary {
  _id: string;
  transactionId: string;
  orderId: string;
  orderNumber: string;
  buyerId: string;
  buyerEmail: string;
  gateway: "stripe";
  amount: number;
  currency: string;
  status: PaymentStatus;
  stripeSessionId?: string;
  stripePaymentIntentId?: string;
  validationDetails?: {
    paymentStatus?: string;
    customerEmail?: string | null;
    amountTotal?: number | null;
    verifiedSource?: string;
  };
  validatedAt?: string | null;
  createdAt: string;
}

export interface Order {
  _id: string;
  orderNumber: string;
  buyerId: string;
  buyerName: string;
  buyerEmail: string;
  items: OrderItem[];
  subtotal: number;
  discountAmount: number;
  totalAmount: number;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  stripeSessionId?: string;
  paymentId?: PaymentSummary | string;
  createdAt: string;
}

export interface FeaturedCreator {
  _id: string;
  name: string;
  storeName?: string;
  storeDescription?: string;
  image?: string;
  bio?: string;
  publishedCount: number;
  totalSales: number;
  avgRating: number;
}

export interface BuyerDashboardData {
  stats: {
    totalPurchases: number;
    totalSpent: number;
    downloadableProductsCount: number;
    totalReviews: number;
  };
  recentPurchases: Order[];
  recentDownloads: Array<{
    orderId: string;
    orderNumber: string;
    productId: string;
    title: string;
    thumbnailUrl: string;
    fileType: string;
    fileSizeLabel: string;
    downloadCount: number;
    lastDownloadedAt?: string | null;
    purchasedAt: string;
  }>;
}

export interface SellerDashboardData {
  stats: {
    totalProducts: number;
    approvedProducts: number;
    pendingProducts: number;
    rejectedProducts: number;
    archivedProducts: number;
    totalSales: number;
    grossSales: number;
    platformCommission: number;
    estimatedEarnings: number;
    averageRating: number;
  };
  monthlyStats: Array<{
    month: string;
    sales: number;
    gross: number;
    earnings: number;
  }>;
  bestSellingProducts: Product[];
}

export interface AdminDashboardData {
  stats: {
    totalUsers: number;
    totalSellers: number;
    totalBuyers: number;
    totalAdmins: number;
    totalProducts: number;
    approvedProducts: number;
    pendingApprovals: number;
    pendingSellerApps: number;
    totalOrders: number;
    paidOrders: number;
    verifiedGrossRevenue: number;
  };
  monthlyRevenueStats: Array<{
    month: string;
    orders: number;
    revenue: number;
  }>;
  userRegistrationStats: Array<{
    month: string;
    users: number;
  }>;
  categoryDistribution: Array<{
    category: string;
    count: number;
  }>;
}

export interface SellerSaleItem {
  orderId: string;
  orderNumber: string;
  purchaseDate: string;
  buyerName: string;
  productId: string;
  productTitle: string;
  quantity: number;
  grossSale: number;
  commissionRate: number;
  commissionAmount: number;
  netEarnings: number;
}

export interface AiHighlight {
  label: string;
  value: string;
  note?: string;
}

export interface AiRecommendationItem {
  reason: string;
  product: Product;
}

export interface AiAssistantResult {
  role: UserRole;
  timezone: string;
  dateLabel: string;
  answer: string;
  highlights: AiHighlight[];
  recommendations: AiRecommendationItem[];
  limitations: string[];
}
