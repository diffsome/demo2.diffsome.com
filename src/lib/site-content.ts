import { getClient } from '@/lib/server';

// 사이트 콘텐츠 타입 정의
export interface HeroContent {
  title: string;
  subtitle: string;
  cta_text: string;
  cta_link: string;
  image?: string;
}

export interface FeatureContent {
  icon: string;
  title: string;
  description: string;
}

export interface AboutContent {
  title: string;
  description: string;
  image?: string;
}

export interface NewsletterContent {
  title: string;
  description: string;
  button_text: string;
}

export interface PageContent {
  hero?: HeroContent;
  features?: FeatureContent[];
  about?: AboutContent;
  newsletter?: NewsletterContent;
  [key: string]: any;
}

export interface SiteContentRecord {
  id: number;
  page_slug: string;
  page_name: string;
  content: PageContent;
  is_active: boolean;
}

// 기본 콘텐츠 (API 실패 시 폴백)
export const defaultContent: Record<string, PageContent> = {
  home: {
    hero: {
      title: 'Premium Hoodies',
      subtitle: 'Discover our collection of premium quality hoodies. Crafted with care for ultimate comfort and style.',
      cta_text: 'Shop Now',
      cta_link: '#products',
    },
    features: [
      { icon: 'truck', title: 'Free Shipping', description: 'Free shipping on orders over $50' },
      { icon: 'refresh', title: 'Free Returns', description: '14-day free returns' },
      { icon: 'shield', title: 'Quality Guarantee', description: '1 year quality guarantee' },
    ],
  },
};

/**
 * 페이지 콘텐츠 가져오기
 */
export async function getPageContent(pageSlug: string): Promise<PageContent> {
  try {
    const client = getClient();

    // site_content 엔티티에서 해당 페이지 콘텐츠 조회
    const response = await client.entities.listRecords('site_content', {
      filters: JSON.stringify({ page_slug: pageSlug }),
    } as any);

    if (response.data && response.data.length > 0) {
      const record = response.data[0] as any;
      return record.data?.content || record.content || defaultContent[pageSlug] || {};
    }
  } catch (error) {
    console.error('Failed to fetch page content:', error);
  }

  return defaultContent[pageSlug] || {};
}

/**
 * 페이지 콘텐츠 저장하기 (관리자용)
 */
export async function savePageContent(
  pageSlug: string,
  content: PageContent,
  recordId?: number
): Promise<boolean> {
  try {
    const client = getClient();

    if (recordId) {
      // 기존 레코드 업데이트
      await client.entities.updateRecord('site_content', recordId, {
        content,
      });
    } else {
      // 새 레코드 생성
      await client.entities.createRecord('site_content', {
        page_slug: pageSlug,
        page_name: pageSlug,
        content,
        is_active: true,
      });
    }

    return true;
  } catch (error) {
    console.error('Failed to save page content:', error);
    return false;
  }
}
