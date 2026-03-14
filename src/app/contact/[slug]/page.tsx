import { getClient } from '@/lib/server';
import Link from 'next/link';
import { ContactForm } from '../ContactForm';
import { notFound } from 'next/navigation';

export const dynamic = 'force-dynamic';

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const client = getClient();

  try {
    const form = await client.forms.get(slug);
    return {
      title: `${form.name} - HOODIE`,
      description: form.description || `Fill out our ${form.name} form`,
    };
  } catch {
    return {
      title: 'Form - HOODIE',
    };
  }
}

export default async function FormPage({ params }: Props) {
  const { slug } = await params;
  const client = getClient();

  let form;
  try {
    form = await client.forms.get(slug);
  } catch {
    notFound();
  }

  return (
    <div className="min-h-screen">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-sm text-zinc-500 mb-8">
          <Link href="/contact" className="hover:text-white transition-colors">
            Contact
          </Link>
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
          <span className="text-white">{form.name}</span>
        </nav>

        {/* Form Card */}
        <div className="card p-8">
          <div className="mb-8">
            <h1 className="text-2xl md:text-3xl font-bold mb-2">{form.name}</h1>
            {form.description && (
              <p className="text-zinc-400">{form.description}</p>
            )}
          </div>

          <ContactForm form={form as any} />
        </div>
      </div>
    </div>
  );
}
