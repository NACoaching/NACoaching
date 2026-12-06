import { supabase } from '@/lib/supabaseClient';
import { formatTitle, formatDescription, buildSocialMetadata } from '@/lib/seo';

const boutiqueTitle = formatTitle('Boutique : Programmes Musculation & Ebooks Sport');
const boutiqueDesc = formatDescription("Programmes d'entraînement et ebooks basés sur la science pour la musculation, le running et la préparation physique. Par un coach expert EOPS.");

export const metadata = {
    title: boutiqueTitle,
    description: boutiqueDesc,
    ...buildSocialMetadata({
        title: boutiqueTitle,
        description: boutiqueDesc,
        pathname: '/boutique/',
    }),
};

export const revalidate = 3600;

import BoutiqueView from '@/components/BoutiqueView';

export default async function BoutiquePage() {
    const [productsRes, contentRes, reviewsRes] = await Promise.all([
        supabase.from('products').select('*').order('created_at', { ascending: false }),
        supabase.from('site_content').select('*'),
        supabase.from('reviews').select('*')
    ]);

    const products = productsRes.data || [];
    const content = contentRes.data || [];
    const allReviews = reviewsRes.data || [];

    const siteContent = {};
    content.forEach(item => { siteContent[item.key] = item.value; });

    return <BoutiqueView products={products} siteContent={siteContent} allReviews={allReviews} />;
}
