import { supabase } from '@/lib/supabaseClient';

const STATIC_TOOLS = [
    '/outils/calculateur-1rm/',
    '/outils/besoins-caloriques/',
    '/outils/convertisseur-vitesse/',
    '/outils/vma-vo2/',
    '/outils/frequence-cardiaque/',
    '/outils/acwr/',
    '/outils/score-recuperation/',
    '/outils/macros-avancees/',
    '/outils/rpe-1rm/',
    '/outils/volume-effectif/',
    '/outils/test-demi-cooper/',
    '/outils/predictateur-performance/',
];

const SITE_FALLBACK_DATE = new Date('2026-03-16T00:00:00.000Z');

function toValidDate(value, fallback = SITE_FALLBACK_DATE) {
    if (!value) return fallback;
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? fallback : d;
}

function getLatestDate(items, fallback = SITE_FALLBACK_DATE) {
    if (!items || items.length === 0) return fallback;
    let latest = 0;
    for (const item of items) {
        const ts = toValidDate(item.updated_at || item.created_at, fallback).getTime();
        if (ts > latest) latest = ts;
    }
    return latest > 0 ? new Date(latest) : fallback;
}

function slugify(str) {
    return str
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim()
        .replace(/\s+/g, '-')
        .replace(/[^a-z0-9-]/g, '');
}

export default async function sitemap() {
    const baseUrl = 'https://www.na-coaching.com';

    const [{ data: articles }, { data: products }] = await Promise.all([
        supabase.from('articles').select('id, slug, category, created_at, cta').eq('is_published', true),
        supabase.from('products').select('id, slug, created_at'),
    ]);

    const publishedArticles = articles || [];
    const allProducts = products || [];

    const blogArticles = publishedArticles.filter(article => article.category !== 'Outils');
    const toolArticles = publishedArticles.filter(article => article.category === 'Outils');

    const latestBlogDate = getLatestDate(blogArticles);
    const latestToolDate = getLatestDate(toolArticles);
    const latestProductDate = getLatestDate(allProducts);
    const latestSiteDate = new Date(Math.max(latestBlogDate.getTime(), latestToolDate.getTime(), latestProductDate.getTime()));

    const blogUrls = blogArticles.map((article) => ({
        url: `${baseUrl}/blog/${article.slug || article.id}/`,
        lastModified: toValidDate(article.created_at),
        changeFrequency: 'weekly',
        priority: 0.8,
    }));

    // Merge all 12 static tool routes with DB dates (deduplicated, clean trailing slashes)
    const toolDateMap = new Map();
    for (const article of toolArticles) {
        if (!article.cta) continue;
        let path = article.cta.startsWith('/') ? article.cta : `/outils/${article.cta}`;
        path = path.endsWith('/') ? path : `${path}/`;
        toolDateMap.set(path, toValidDate(article.created_at));
    }

    const toolUrlSet = new Set([...STATIC_TOOLS, ...toolDateMap.keys()]);
    const toolUrls = Array.from(toolUrlSet).map((path) => ({
        url: `${baseUrl}${path}`,
        lastModified: toolDateMap.get(path) || latestToolDate,
        changeFrequency: 'monthly',
        priority: 0.85,
    }));

    // Unique non-Outils categories for Labo category & volume pages
    const categoriesRaw = [...new Set(blogArticles.map(a => a.category).filter(Boolean))];
    const categories = Array.from(new Map(categoriesRaw.map(cat => [cat.toLowerCase().trim(), cat])).values());

    const categoryUrls = categories
        .filter(cat => !cat.toLowerCase().includes('volume'))
        .map(category => {
            const catArticles = blogArticles.filter(a => a.category?.toLowerCase().trim() === category.toLowerCase().trim());
            return {
                url: `${baseUrl}/labo/${slugify(category)}/`,
                lastModified: getLatestDate(catArticles, latestBlogDate),
                changeFrequency: 'weekly',
                priority: 0.75,
            };
        });

    const volumeCategories = categories.filter(cat => cat.toLowerCase().includes('volume'));
    const volumeUrls = volumeCategories.map(vol => {
        const cleanSlug = slugify(vol.replace(/volume\s*\d*\s*:/gi, '').replace(/volume\s*\d*/gi, '').trim());
        const volNumber = vol.match(/volume\s*(\d+)/i)?.[1] || '';
        const finalSlug = volNumber ? `${volNumber}-${cleanSlug}` : cleanSlug;
        const volArticles = blogArticles.filter(a => a.category?.toLowerCase().trim() === vol.toLowerCase().trim());

        return {
            url: `${baseUrl}/labo/volume/${finalSlug}/`,
            lastModified: getLatestDate(volArticles, latestBlogDate),
            changeFrequency: 'weekly',
            priority: 0.9,
        };
    });

    const productUrls = allProducts.map((product) => ({
        url: `${baseUrl}/boutique/${product.slug || product.id}/`,
        lastModified: toValidDate(product.created_at),
        changeFrequency: 'monthly',
        priority: 0.75,
    }));

    return [
        {
            url: `${baseUrl}/`,
            lastModified: latestSiteDate,
            changeFrequency: 'weekly',
            priority: 1,
        },
        {
            url: `${baseUrl}/labo/`,
            lastModified: latestBlogDate,
            changeFrequency: 'daily',
            priority: 0.9,
        },
        {
            url: `${baseUrl}/outils/`,
            lastModified: latestToolDate,
            changeFrequency: 'monthly',
            priority: 0.9,
        },
        {
            url: `${baseUrl}/boutique/`,
            lastModified: latestProductDate,
            changeFrequency: 'monthly',
            priority: 0.85,
        },
        {
            url: `${baseUrl}/coach/`,
            lastModified: SITE_FALLBACK_DATE,
            changeFrequency: 'monthly',
            priority: 0.8,
        },
        {
            url: `${baseUrl}/contact/`,
            lastModified: SITE_FALLBACK_DATE,
            changeFrequency: 'monthly',
            priority: 0.7,
        },
        ...blogUrls,
        ...toolUrls,
        ...productUrls,
        ...categoryUrls,
        ...volumeUrls,
    ];
}
