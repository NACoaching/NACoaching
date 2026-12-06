import { supabase } from '@/lib/supabaseClient';
import { notFound } from 'next/navigation';
import ProductClientView from '@/components/ProductClientView';
import Breadcrumb from '@/components/Breadcrumb';
import { SITE_URL, formatTitle, formatDescription, buildSocialMetadata, resolveOgImage } from '@/lib/seo';

export const revalidate = 3600;

// Generate dynamic metadata for the product
export async function generateMetadata({ params }) {
    const { slug } = await params;
    const { data: product } = await supabase.from('products').select('*').eq('slug', slug).single();

    if (!product) {
        return {
            title: 'Produit introuvable - NA Coaching',
        }
    }

    const firstImage = (product.images && product.images.length > 0) ? product.images[0] : product.image;

    // Fetch SEO Overrides
    const { data: seoData } = await supabase
        .from('site_content')
        .select('*')
        .in('key', [`product_${product.id}_seo_title`, `product_${product.id}_seo_desc`]);

    const overrides = {};
    if (seoData) {
        seoData.forEach(item => {
            if (item.key.includes('title')) overrides.title = item.value;
            if (item.key.includes('desc')) overrides.description = item.value;
        });
    }

    const finalTitle = formatTitle(overrides.title || product.title);
    const finalDesc = formatDescription(overrides.description || product.description, `Programme d'entraînement ${product.title} conçu par Nolwen Albanesi, coach sportif Master EOPS.`);

    return {
        title: finalTitle,
        description: finalDesc,
        ...buildSocialMetadata({
            title: finalTitle,
            description: finalDesc,
            pathname: `/boutique/${product.slug || product.id}/`,
            image: firstImage,
        }),
    }
}

export default async function ProductPage({ params }) {
    const { slug } = await params;

    // Fetch the product first to get its ID for reviews
    const { data: productDetails } = await supabase.from('products').select('*').eq('slug', slug).single();

    if (!productDetails) {
        notFound();
    }

    // Fetch all data necessary on the server
    const [contentRes, reviewsRes] = await Promise.all([
        supabase.from('site_content').select('*'),
        supabase.from('reviews').select('*').eq('product_id', productDetails.id).order('created_at', { ascending: false })
    ]);

    const product = productDetails;
    const siteContentMap = {};
    if (contentRes.data) {
        contentRes.data.forEach(item => { siteContentMap[item.key] = item.value; });
    }
    const reviews = reviewsRes.data || [];

    // Fetch related articles (Labo)
    const { data: relatedArticlesData } = await supabase
        .from('articles')
        .select('id, slug, title, category')
        .eq('is_published', true)
        .neq('category', 'Outils')
        .order('created_at', { ascending: false })
        .limit(3);

    const relatedArticles = relatedArticlesData || [];

    const averageRating = reviews.length > 0
        ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1)
        : null;

    const firstImage = (product.images && product.images.length > 0) ? product.images[0] : product.image;

    // Structured Data for Google (Product JSON-LD)
    const jsonLd = {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: product.title,
        description: product.description,
        image: [resolveOgImage(firstImage)],
        sku: product.slug || `PPL-${product.id}`,
        brand: {
            '@type': 'Brand',
            name: 'NA Coaching'
        },
        offers: {
            '@type': 'Offer',
            price: (product.discount_price || product.price) ? parseFloat((product.discount_price || product.price).replace(/[^0-9.,]/g, '').replace(',', '.')) : 0, // Keep only numbers
            priceCurrency: 'EUR',
            availability: 'https://schema.org/InStock',
            url: `https://www.na-coaching.com/boutique/${product.slug || product.id}/`,
            shippingDetails: {
                '@type': 'OfferShippingDetails',
                shippingRate: {
                    '@type': 'MonetaryAmount',
                    value: 0,
                    currency: 'EUR'
                },
                shippingDestination: {
                    '@type': 'DefinedRegion',
                    addressCountry: 'FR'
                },
                deliveryTime: {
                    '@type': 'ShippingDeliveryTime',
                    handlingTime: {
                        '@type': 'QuantitativeValue',
                        minValue: 0,
                        maxValue: 0,
                        unitCode: 'DAY'
                    },
                    transitTime: {
                        '@type': 'QuantitativeValue',
                        minValue: 0,
                        maxValue: 0,
                        unitCode: 'DAY'
                    }
                }
            },
            hasMerchantReturnPolicy: {
                '@type': 'MerchantReturnPolicy',
                applicableCountry: 'FR',
                returnPolicyCategory: 'https://schema.org/MerchantReturnNotPermitted'
            }
        }
    };

    if (averageRating) {
        jsonLd.aggregateRating = {
            '@type': 'AggregateRating',
            ratingValue: averageRating,
            reviewCount: reviews.length,
            bestRating: '5',
            worstRating: '1'
        };
    }

    let faqJsonLd = null;
    if (product.faqs && Array.isArray(product.faqs) && product.faqs.length > 0) {
        faqJsonLd = {
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: product.faqs.map(faq => ({
                '@type': 'Question',
                name: faq.question,
                acceptedAnswer: {
                    '@type': 'Answer',
                    text: faq.answer
                }
            }))
        };
    }

    const breadcrumbItems = [
        { label: 'Accueil', href: '/' },
        { label: 'Boutique', href: '/boutique' },
        { label: product.title, href: `/boutique/${product.slug || product.id}` },
    ];


    return (
        <>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
            />
            {faqJsonLd && (
                <script
                    type="application/ld+json"
                    dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
                />
            )}
            <ProductClientView
                initialProduct={product}
                initialReviews={reviews}
                siteContentMap={siteContentMap}
                relatedArticles={relatedArticles}
                breadcrumbItems={breadcrumbItems}
            />
        </>
    );
}
