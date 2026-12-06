import React from 'react';
import ContactForm from '@/components/ContactForm';
import HomeFAQ from '@/components/HomeFAQ';
import { supabase } from '@/lib/supabaseClient';
import { formatTitle, formatDescription, buildSocialMetadata } from '@/lib/seo';

const contactTitle = formatTitle('Contact : Coaching Personnalisé & Suivi Sportif');
const contactDesc = formatDescription('Contactez votre coach sportif Master EOPS pour un programme personnalisé, un suivi en musculation, running ou réathlétisation.');

export const metadata = {
    title: contactTitle,
    description: contactDesc,
    ...buildSocialMetadata({
        title: contactTitle,
        description: contactDesc,
        pathname: '/contact/',
    }),
};

export const revalidate = 3600;

export default async function ContactPage() {
    const { data: content } = await supabase.from('site_content').select('*');
    const siteContent = content || [];

    const DEFAULT_CONTACT_FAQS = [
    {
        question: "Comment fonctionne le coaching sportif en ligne ?",
        answer: "Le coaching en ligne se fait à distance via une application dédiée. Après un échange initial pour analyser vos objectifs, votre niveau et vos contraintes, je crée un programme 100% personnalisé. Un suivi régulier par message permet d'ajuster le plan chaque semaine en fonction de votre progression."
    },
    {
        question: "Quel est le délai de livraison des programmes d'entraînement ?",
        answer: "Les programmes digitaux (PDF) sont livrés instantanément par email après l'achat. Pour un coaching personnalisé sur-mesure, comptez 48 à 72 heures après notre premier échange pour recevoir votre programme complet avec explications et vidéos."
    },
    {
        question: "Les programmes de musculation sont-ils adaptés aux débutants ?",
        answer: "Oui, chaque programme est conçu pour s'adapter à votre niveau. Que vous soyez débutant complet ou athlète confirmé, les exercices, le volume d'entraînement et les intensités sont ajustés. Chaque mouvement est accompagné de descriptions détaillées pour garantir une exécution sûre et efficace."
    },
    {
        question: "Puis-je obtenir un remboursement sur un programme digital ?",
        answer: "Les programmes digitaux étant des produits dématérialisés, ils ne sont pas remboursables une fois téléchargés, conformément à la législation en vigueur. En cas de problème technique d'accès, contactez-moi directement et je trouverai une solution immédiate."
    },
    {
        question: "Comment utiliser les outils gratuits de calcul sportif ?",
        answer: "Tous les outils (calculateur 1RM, besoins caloriques, zones de fréquence cardiaque, VMA/VO2max, convertisseur d'allure, RPE, score de récupération, ACWR) sont accessibles gratuitement depuis la section Outils. Entrez vos données et les résultats s'affichent instantanément avec des explications détaillées."
    },
    {
        question: "Quels types de coaching sportif proposez-vous ?",
        answer: "Je propose du coaching en musculation et force, en course à pied (du 5 km au marathon), en préparation physique hybride et en réathlétisation post-blessure. Chaque accompagnement repose sur des données scientifiques et une approche individualisée pour une progression durable."
    },
    {
        question: "Comment vous contacter pour une question ou un devis ?",
        answer: "Vous pouvez utiliser le formulaire de contact ci-dessus ou m'écrire directement sur Instagram @na_coaching_. Je réponds généralement sous 24 à 48 heures. N'hésitez pas à détailler votre situation pour que je puisse vous orienter au mieux."
    }
];

    // Parse contact FAQs if they exist
    let contactFaqs = DEFAULT_CONTACT_FAQS;
    const faqString = siteContent.find(c => c.key === 'contact_faq')?.value;
    if (faqString && faqString !== '[]') {
        try {
            contactFaqs = JSON.parse(faqString);
        } catch (e) {
            console.error("Could not parse contact_faq", e);
        }
    }

    let faqJsonLd = null;
    if (contactFaqs.length > 0) {
        faqJsonLd = {
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: contactFaqs.map(faq => ({
                '@type': 'Question',
                name: faq.question,
                acceptedAnswer: {
                    '@type': 'Answer',
                    text: faq.answer
                }
            }))
        };
    }

    return (
        <>
            {faqJsonLd && (
                <script
                    type="application/ld+json"
                    dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
                />
            )}

            <section className="py-32 bg-white">
                <div className="max-w-3xl mx-auto px-6">
                    <div className="text-center mb-16">
                        <h1 className="text-5xl font-black uppercase mb-4 text-black">Me <span className="text-[#FF6B00]">Contacter</span></h1>
                        <p className="text-zinc-500 max-w-xl mx-auto">
                            Une question sur un programme ou une demande de coaching ? Remplissez le formulaire ci-dessous.
                        </p>
                    </div>

                    <ContactForm />
                </div>
            </section>

            <HomeFAQ faqData={contactFaqs} />
        </>
    );
}
