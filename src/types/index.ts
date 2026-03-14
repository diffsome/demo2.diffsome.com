// Re-export types from SDK
export type {
  Product,
  ProductCategory,
  ProductVariant,
  ProductAttribute,
  ProductAttributeValue,
  // @deprecated aliases
  ProductOption,
  Cart,
  CartItem,
  Order,
  OrderItem,
  OrderStatus,
  PaymentStatus,
  Member,
  ListResponse,
  PaginationMeta,
  PaginatedResponse,
  LoginCredentials,
  RegisterData,
  AuthResponse,
  // Blog
  BlogPost,
  BlogListParams,
  // Board
  Board,
  BoardPost,
  BoardListParams,
  PostListParams,
  CreatePostData,
  UpdatePostData,
  BoardComment,
  CreateCommentData,
  // Payment
  TossPaymentReadyData,
  TossPaymentReadyResponse,
  TossPaymentConfirmData,
  TossPaymentConfirmResponse,
  CreateOrderData,
  // Wishlist
  WishlistItem,
  WishlistToggleResult,
} from '@diffsome/sdk';
