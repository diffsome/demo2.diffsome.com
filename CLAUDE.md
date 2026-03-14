# Hoodie Shop - Next.js E-commerce Frontend

## 기술 스택
- Next.js 15 (App Router)
- TypeScript
- Tailwind CSS
- @back23/promptly-sdk (백엔드 API 연동)

## 프로젝트 구조 (60개 파일)

```
src/
├── app/                          # Next.js App Router (페이지)
│   ├── layout.tsx
│   ├── page.tsx                  # 홈 (상품 목록)
│   ├── providers.tsx
│   ├── [slug]/page.tsx           # 상품 상세
│   ├── auth/
│   │   ├── login/page.tsx
│   │   └── register/page.tsx
│   ├── blog/
│   │   ├── page.tsx
│   │   └── [slug]/page.tsx
│   ├── board/
│   │   ├── page.tsx
│   │   ├── [slug]/page.tsx
│   │   ├── [slug]/[postId]/page.tsx
│   │   └── [slug]/write/page.tsx
│   ├── my/orders/page.tsx
│   ├── payment/
│   │   ├── success/page.tsx
│   │   └── fail/page.tsx
│   └── shop/
│       ├── cart/page.tsx
│       └── checkout/page.tsx
│
├── components/                   # 공용 컴포넌트
│   ├── blog/BlogComments.tsx
│   ├── layout/Header.tsx, Footer.tsx
│   └── shop/
│       ├── AddToCartButton.tsx
│       ├── AddToCartSection.tsx
│       ├── CategoryFilter.tsx
│       ├── ProductCard.tsx
│       ├── ProductImageGallery.tsx
│       ├── ProductOptionSelector.tsx
│       └── ProductReviews.tsx
│
├── core/                         # SDK 통합 레이어 (수정 주의)
│   ├── index.ts                  # getClient() 내보내기
│   ├── lib/promptly.ts           # SDK 인스턴스
│   ├── hooks/                    # React Hooks
│   │   ├── useBlog.ts
│   │   ├── useBoard.ts
│   │   ├── useOrders.ts
│   │   ├── usePayment.ts
│   │   ├── useProduct.ts
│   │   └── useProducts.ts
│   └── providers/
│       ├── AuthProvider.tsx
│       └── CartProvider.tsx
│
├── contexts/                     # React Context
│   ├── AuthContext.tsx
│   └── CartContext.tsx
│
├── lib/                          # 유틸리티
│   ├── promptly.ts
│   └── site-content.ts           # 사이트 콘텐츠 API (Custom Entity)
│
├── themes/hoodie/                # 테마 (교체 가능, 자유롭게 수정)
│   ├── index.ts
│   ├── components/
│   │   ├── BlogCard.tsx
│   │   ├── BoardPostCard.tsx
│   │   ├── CartItemCard.tsx
│   │   ├── OrderCard.tsx
│   │   ├── ProductCard.tsx
│   │   ├── ProductGrid.tsx
│   │   └── common/Loading, ErrorMessage, EmptyState
│   └── layouts/
│       ├── RootLayout.tsx
│       ├── Header.tsx
│       └── Footer.tsx
│
└── types/index.ts                # 타입 정의
```

## 아키텍처 패턴

### Core/Theme 분리
- `core/`: SDK 연동 로직 (수정 주의)
- `themes/`: 디자인/UI (자유롭게 수정 가능)
- `lib/`: 유틸리티 함수

### Context 사용
```tsx
// 인증 상태
const { user, isAuthenticated, login, logout } = useAuth();

// 장바구니
const { items, itemCount, addToCart, removeItem } = useCart();
```

### SDK 클라이언트
```tsx
import { getClient } from '@/core';

const client = getClient();

// 상품
const products = await client.shop.listProducts();
const product = await client.shop.getProduct(slug);

// 블로그
const posts = await client.blog.list();
const post = await client.blog.get(slug);

// Custom Entity (사이트 콘텐츠)
const content = await client.entities.listRecords('site_content', {
  filters: JSON.stringify({ page_slug: 'home' }),
});
```

### 사이트 콘텐츠 관리 (Custom Entity)
```tsx
// lib/site-content.ts
import { getPageContent } from '@/lib/site-content';

// 페이지에서 사용
const content = await getPageContent('home');
// content.hero.title, content.features, etc.
```

## 주요 기능
- 상품 목록/상세/옵션 선택
- 장바구니/체크아웃
- 토스페이먼츠 결제
- 블로그 (댓글 포함)
- 게시판 (댓글, 수정, 삭제)
- 상품 리뷰 (별점, 구매 인증)
- 회원 인증 (JWT 토큰)
- 사이트 콘텐츠 동적 관리 (Custom Entity)

## 환경 변수
```
NEXT_PUBLIC_PROMPTLY_API_URL=https://api.example.com
NEXT_PUBLIC_PROMPTLY_TENANT_ID=demo
```

## 개발 명령어
```bash
npm run dev      # 개발 서버 (포트 3000)
npm run build    # 프로덕션 빌드
npm run start    # 프로덕션 서버
```

## SDK 위치
로컬 SDK 사용: `/data/www/hoodie-shop/sdk/`
- 타입 정의: `sdk/src/types/`
- 빌드 결과: `sdk/dist/`
