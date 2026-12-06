import { supabase } from '@/lib/supabaseClient';
import AnimWrapper from "@/components/AnimWrapper";
import { formatTitle, formatDescription, buildSocialMetadata } from '@/lib/seo';

const privacyTitle = formatTitle('Politique de Confidentialité & RGPD');
const privacyDesc = formatDescription('Politique de confidentialité de NA Coaching : collecte de données, cookies, droits RGPD et protection de la vie privée.');

export const metadata = {
    title: privacyTitle,
    description: privacyDesc,
    ...buildSocialMetadata({
        title: privacyTitle,
        description: privacyDesc,
        pathname: '/politique-confidentialite/',
    }),
};

export const dynamic = 'force-dynamic';

export default async function PolitiqueConfidentialite() {
    const { data } = await supabase.from('site_content').select('value').eq('key', 'privacy_policy').single();
    const content = data?.value || "Contenu non disponible.";

    return (
        <section className="py-32 min-h-screen bg-white">
            <div className="max-w-4xl mx-auto px-6">
                <AnimWrapper>
                    <h1 className="text-4xl font-black uppercase mb-12 text-[#FF6B00]">Politique de Confidentialité</h1>
                    <div className="prose prose-lg prose-zinc max-w-none whitespace-pre-wrap text-zinc-900">
                        {content}
                    </div>
                </AnimWrapper>
            </div>
        </section>
    );
}
