// Core module - Re-export from @diffsome/react
// All hooks and providers are now from @diffsome/react

// Re-export everything from @diffsome/react
export {
  // Provider
  DiffsomeProvider,
  useDiffsome,
  useClient,

  // Auth
  useAuth,
  useSocialAuth,

  // Cart & Wishlist
  useCart,
  useWishlist,

  // Products
  useProducts,
  useProduct,
  useCategories,
  useFeaturedProducts,
  useProductsByType,
  useDigitalProducts,
  useSubscriptionProducts,
  useBundleProducts,
  useBundleItems,

  // Orders
  useOrders,
  useOrder,
  useCreateOrder,

  // Payment
  usePaymentStatus,
  useTossPayment,
  useStripePayment,
  useCoupons,
  useValidateCoupon,

  // Subscriptions
  useSubscriptions,
  useSubscription,
  useCreateSubscription,

  // Downloads
  useDownloads,
  useOrderDownloads,

  // Reviews
  useProductReviews,
  useCanReview,
  useCreateReview,
  useMyReviews,

  // Blog
  useBlog,
  useBlogPost,
  useBlogCategories,
  useBlogTags,
  useFeaturedBlog,
  useBlogSearch,

  // Boards
  useBoards,
  useBoard,
  useBoardPosts,
  useBoardPost,
  useCreateBoardPost,

  // Comments
  useComments,

  // Forms
  useForm,

  // Reservations
  useReservationServices,
  useReservationStaffs,
  useAvailableSlots,
  useMyReservations,
  useCreateReservation,
  useReservationSettings,

  // Site & Currency
  useSite,
  useCurrency,

  // Media
  useMedia,

  // Entities
  useEntities,
  useEntity,
  useEntityRecords,
  useEntityRecord,
  useTypedEntity,
} from '@diffsome/react';

// Re-export types
export type {
  Product,
  Cart,
  CartItem,
  Order,
  Member,
  BlogPost,
  BoardPost,
  WishlistItem,
} from '@diffsome/react';
