import { getClient } from '@/lib/server';
import Link from 'next/link';
import { ContactForm } from './ContactForm';

export const metadata = {
  title: 'Contact - HOODIE',
  description: 'Get in touch with us',
};

export const dynamic = 'force-dynamic';

interface Form {
  id: number;
  name: string;
  slug: string;
  description?: string;
}

export default async function ContactPage() {
  const client = getClient();

  let forms: Form[] = [];
  let contactForm = null;

  try {
    const response = await client.forms.list();
    forms = response.data as Form[];

    // Try to get contact form details
    try {
      contactForm = await client.forms.get('contact');
    } catch (e) {
      // Contact form might not exist
    }
  } catch (e) {
    // Handle error silently
  }

  return (
    <div className="min-h-screen">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold mb-4">Contact Us</h1>
          <p className="text-zinc-400">We&apos;d love to hear from you. Choose how to reach us.</p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-12">
          {forms.map((form) => (
            <Link
              key={form.id}
              href={`/contact/${form.slug}`}
              className="card p-6 hover:border-zinc-600 transition-all hover:-translate-y-1"
            >
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center mb-4">
                {form.slug === 'contact' && (
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                )}
                {form.slug === 'newsletter' && (
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
                  </svg>
                )}
                {form.slug === 'feedback' && (
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                  </svg>
                )}
              </div>
              <h3 className="text-lg font-semibold mb-2">{form.name}</h3>
              {form.description && (
                <p className="text-sm text-zinc-400">{form.description}</p>
              )}
            </Link>
          ))}
        </div>

        {/* Inline Contact Form */}
        {contactForm && (
          <div className="card p-8">
            <h2 className="text-2xl font-bold mb-6">Send us a Message</h2>
            <ContactForm form={contactForm as any} />
          </div>
        )}
      </div>
    </div>
  );
}
