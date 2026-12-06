import { supabase } from '@/lib/supabaseClient';
import OutilsView from '@/components/OutilsView';
import { formatTitle, formatDescription, buildSocialMetadata } from '@/lib/seo';

export const revalidate = 3600;

const outilsTitle = formatTitle('Outils & Calculateurs Sportifs Gratuits');
const outilsDesc = formatDescription('Accédez à nos 12 outils scientifiques gratuits : Calculateur 1RM, Besoins Caloriques, VMA, Zones Cardiaques, RPE, ACWR et plus encore.');

export const metadata = {
    title: outilsTitle,
    description: outilsDesc,
    ...buildSocialMetadata({
        title: outilsTitle,
        description: outilsDesc,
        pathname: '/outils/',
    }),
};

export default async function OutilsPage() {
    const { data: dbTools } = await supabase
        .from('articles')
        .select('*')
        .eq('category', 'Outils')
        .eq('is_published', true)
        .order('created_at', { ascending: true });

    const tools = dbTools || [];

    const { data: content } = await supabase.from('site_content').select('*');
    const siteContent = {};
    if (content) {
        content.forEach(item => { siteContent[item.key] = item.value; });
    }

    return <OutilsView tools={tools} siteContent={siteContent} />;
}
