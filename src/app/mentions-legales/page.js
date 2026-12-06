import Link from 'next/link';
import { supabase } from '@/lib/supabaseClient';
import AnimWrapper from "@/components/AnimWrapper";
import { formatTitle, formatDescription, buildSocialMetadata } from '@/lib/seo';

const legalTitle = formatTitle('Mentions Légales & RGPD');
const legalDesc = formatDescription("Mentions légales du site NA Coaching : éditeur, hébergeur, propriété intellectuelle, protection des données personnelles (RGPD) et contact.");

export const metadata = {
    title: legalTitle,
    description: legalDesc,
    ...buildSocialMetadata({
        title: legalTitle,
        description: legalDesc,
        pathname: '/mentions-legales/',
    }),
};

export const dynamic = 'force-dynamic';

export default async function MentionsLegales() {
    const { data } = await supabase.from('site_content').select('value').eq('key', 'legal_mentions').single();
    const content = data?.value || "Contenu non disponible.";

    return (
        <section className="py-32 min-h-screen bg-white">
            <div className="max-w-4xl mx-auto px-6">
                <AnimWrapper>
                    <h1 className="text-4xl font-black uppercase mb-12 text-[#FF6B00]">Mentions Légales</h1>
                    <div className="prose prose-lg prose-zinc max-w-none whitespace-pre-wrap text-zinc-900">
                        {content}
                    </div>
                    <div className="mt-12 pt-8 border-t border-zinc-200">
                        <h2 className="text-2xl font-black uppercase mb-4 text-zinc-900">Protection des Données Personnelles (RGPD)</h2>
                        <p className="text-zinc-700 leading-relaxed mb-4">
                            Conformément au Règlement Général sur la Protection des Données (RGPD) et à la loi Informatique et Libertés, vous disposez d&apos;un droit d&apos;accès, de rectification, de portabilité et de suppression de vos données personnelles. Pour exercer vos droits, contactez-nous à l&apos;adresse{' '}
                            <a href="mailto:contact.nacoaching@gmail.com" className="text-[#FF6B00] font-bold hover:underline">
                                contact.nacoaching@gmail.com
                            </a>.
                        </p>
                        <p className="text-zinc-700 leading-relaxed">
                            Consultez l&apos;intégralité de nos engagements sur notre page{' '}
                            <Link href="/politique-confidentialite/" className="text-[#FF6B00] font-bold hover:underline">
                                Politique de Confidentialité
                            </Link>.
                        </p>
                    </div>
                </AnimWrapper>
            </div>
        </section>
    );
}
