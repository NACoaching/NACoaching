import { supabase } from '@/lib/supabaseClient';
import LaboView from '@/components/LaboView';
import { formatTitle, formatDescription, buildSocialMetadata } from '@/lib/seo';

const laboTitle = formatTitle('Le Labo : Articles Musculation, Running & Science');
const laboDesc = formatDescription("Découvrez nos articles scientifiques sur la musculation, le running, la nutrition sportive et la réathlétisation. Conseils d'expert Master EOPS.");

export const metadata = {
    title: laboTitle,
    description: laboDesc,
    ...buildSocialMetadata({
        title: laboTitle,
        description: laboDesc,
        pathname: '/labo/',
    }),
};

export const revalidate = 10; // Enable ISR (10 seconds) for faster updates

export default async function LaboPage() {
    const { data: articles } = await supabase.from('articles').select('*').eq('is_published', true).order('created_at', { ascending: false });
    const { data: content } = await supabase.from('site_content').select('*');

    const siteContent = {};
    if (content) {
        content.forEach(item => { siteContent[item.key] = item.value; });
    }

    return <LaboView articles={articles || []} siteContent={siteContent} />;
}
