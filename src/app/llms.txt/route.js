import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabaseClient';

export const dynamic = 'force-dynamic';

const ALL_TOOLS = [
  { title: 'Calculateur 1RM (Brzycki & Epley)', path: '/outils/calculateur-1rm/', desc: 'Estimation de la force maximale et table des pourcentages.' },
  { title: 'Calculateur Calories & TDEE', path: '/outils/besoins-caloriques/', desc: 'Métabolisme de base et dépense énergétique journalière.' },
  { title: 'Convertisseur de Vitesse Running', path: '/outils/convertisseur-vitesse/', desc: 'Conversion km/h, min/km et m/s + distances fractionné.' },
  { title: 'Convertisseur VMA / VO2max', path: '/outils/vma-vo2/', desc: 'Estimation VMA, VO2max et tableau des allures running.' },
  { title: 'Zones Cardiaques (Karvonen)', path: '/outils/frequence-cardiaque/', desc: 'Calcul des 5 zones FC via fréquence de réserve.' },
  { title: 'Calculateur ACWR', path: '/outils/acwr/', desc: 'Ratio charge aiguë / chronique et prévention des blessures.' },
  { title: 'Score de Récupération', path: '/outils/score-recuperation/', desc: 'Évaluation de la readiness (sommeil, fatigue, stress).' },
  { title: 'Calculateur de Macros Avancées', path: '/outils/macros-avancees/', desc: 'Répartition protéines, glucides et lipides selon objectif.' },
  { title: 'Tableau RPE & Convertisseur RIR', path: '/outils/rpe-1rm/', desc: 'Autorégulation des charges en musculation (% 1RM).' },
  { title: 'Volume Effectif Musculation', path: '/outils/volume-effectif/', desc: 'Nombre de séries stimulantes par muscle et par semaine.' },
  { title: 'Test Demi-Cooper (6 min)', path: '/outils/test-demi-cooper/', desc: 'Protocole et calcul de la VMA en 6 minutes.' },
  { title: 'Prédicteur de Performance (Riegel)', path: '/outils/predictateur-performance/', desc: 'Prédiction des chronos 10 km, semi-marathon et marathon.' },
];

export async function GET() {
  const baseUrl = 'https://www.na-coaching.com';

  const { data: articles } = await supabase
    .from('articles')
    .select('id, title, slug, category, excerpt')
    .eq('is_published', true)
    .neq('category', 'Outils')
    .order('created_at', { ascending: false })
    .limit(40);

  const blog = articles || [];

  let output = '# NA Coaching — Préparation Physique Scientifique & Master EOPS\n\n';
  output += '> Plateforme d\'entraînement scientifique, coaching sur-mesure et calculateurs gratuits dirigée par Nolwen Albanesi (Master EOPS — Entraînement et Optimisation de la Performance Sportive).\n\n';
  output += `- Site officiel : ${baseUrl}/\n`;
  output += '- Contact : contact.nacoaching@gmail.com\n';
  output += `- Documentation complète pour IA : ${baseUrl}/llms-full.txt\n\n`;

  output += '## Pages Principales\n';
  output += `- [Le Coach — Nolwen Albanesi (Master EOPS)](${baseUrl}/coach/) : Parcours, diplômes et philosophie evidence-based.\n`;
  output += `- [Le Labo des Sciences du Sport](${baseUrl}/labo/) : Articles scientifiques vulgarisés avec bibliographie.\n`;
  output += `- [12 Outils & Calculateurs Gratuits](${baseUrl}/outils/) : Calculateurs musculation, running, nutrition et récupération.\n`;
  output += `- [Boutique & Programmes](${baseUrl}/boutique/) : Programmes structurés force, hypertrophie et running.\n`;
  output += `- [Contact & Coaching Personnalisé](${baseUrl}/contact/) : Suivi individuel à distance.\n\n`;

  output += '## 12 Outils & Calculateurs Scientifiques Gratuits\n';
  ALL_TOOLS.forEach((t) => {
    output += `- [${t.title}](${baseUrl}${t.path}) : ${t.desc}\n`;
  });
  output += '\n';

  output += '## Articles Récents du Labo\n';
  blog.forEach((b) => {
    const shortExcerpt = (b.excerpt || '').replace(/\s+/g, ' ').trim().slice(0, 110);
    output += `- [${b.title}](${baseUrl}/blog/${b.slug || b.id}/) (${b.category})${shortExcerpt ? ` : ${shortExcerpt}` : ''}\n`;
  });

  output += `\n> Pour l'index exhaustif et les résumés détaillés, consultez : ${baseUrl}/llms-full.txt\n`;

  // Ensure concise size (< 15 KB)
  if (Buffer.byteLength(output, 'utf8') > 14500) {
    output = output.slice(0, 14200) + `\n...\n\n> Index complet : ${baseUrl}/llms-full.txt\n`;
  }

  return new NextResponse(output, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
}
