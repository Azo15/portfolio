import { renderSignalNetwork } from './services/chordDiagram.js?v=20261125-wheel-focus';
import { profile } from './data/profile.js?v=20261103-dock-radar';
import { projects } from './data/projects.js?v=20261103-dock-radar';
import { resume } from './data/resume.js?v=20261222-interactive-resume';
import { articles, articlesProfileUrl } from './data/articles.js?v=20261103-dock-radar';
import { getGitHubStats } from './services/githubService.js?v=20261105-project-route';
import { bindContactForm, showToast } from './services/contactService.js?v=20261222-contact-backend';
import { bindSignalNetwork, updateSignalNetworkProgress } from './services/signalNetwork.js?v=20261125-wheel-focus';
import { hasSandboxDemo, renderSandboxDemo, bindSandboxDemo } from './services/sandboxDemos.js?v=20261223-sandbox-v2';
import { executeTerminalCommand, autocompleteCommand } from './services/terminalService.js?v=20261226-terminal';

const views = ['overview', 'projects', 'resume', 'articles', 'contact'];
const categories = ['AI & Computer Vision', 'Embedded & Robotics', 'Web & Full-Stack', 'Automation & Systems'];
const liveDemos = new Map([
  ['athlete-decay-predictor', 'https://azo-athlete-decay.streamlit.app/'],
  ['omnibrain-ai-assistant', './demos/omnibrain/'],
  ['modern-blog-spa-cms', 'https://xspawellness.runasp.net/'],
  ['transport-route-planner', './demos/transport-route-planner/'],
  ['flutter-interactive-quiz-app', 'https://azo15.github.io/flutter-quiz-app/'],
  ['hospital-ai-no-show-risk-analysis', './demos/hospital-no-show/'],
  ['coin-detection-currency-prototype', 'https://azo-coin-demo.onrender.com/'],
  ['software-health-technical-debt-analyzer', 'https://azo-analyzer-demo.onrender.com/'],
  ['laravel-library-management-system', 'https://azo-library-demo.onrender.com/']
]);

function renderDemoLink(project, className = 'project-action') {
  const url = liveDemos.get(project.id);
  if (!url) return '';
  const isLiveSite = project.id === 'modern-blog-spa-cms';
  let label = language === 'tr' ? 'Demoyu aç' : 'Open demo';
  if (isLiveSite) label = language === 'tr' ? 'Canlı siteyi aç' : 'Open live site';
  if (project.id === 'omnibrain-ai-assistant') label = language === 'tr' ? 'Akışı incele' : 'Explore workflow';
  return `<a class="${className}" href="${url}" target="_blank" rel="noopener noreferrer">${label} ↗</a>`;
}

const featuredRouteOrder = ['software-health-technical-debt-analyzer', 'smart-driver-monitoring-system', 'coin-detection-currency-prototype', 'hospital-ai-no-show-risk-analysis', 'omnibrain-ai-assistant', 'laravel-library-management-system'];
const viewLabels = { overview: 'Overview', projects: 'Projects', resume: 'Resume', articles: 'Articles', contact: 'Contact' };
const blueprintColors = { 'AI & Computer Vision': '#00f0ff', 'Embedded & Robotics': '#10b981', 'Web & Full-Stack': '#8b5cf6', 'Automation & Systems': '#38bdf8' };
const escapeHtml = (value = '') => String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const textKey = (value = '') => String(value).trim().toLocaleLowerCase('en');
const byId = (id) => document.getElementById(id);
const translations = {
  'Overview': 'Genel Bakış', 'Projects': 'Projeler', 'Resume': 'Özgeçmiş', 'Articles': 'Yazılar', 'Contact': 'İletişim',
  'Core architecture radar': 'Mimari odak radarı', 'Flagship systems': 'Amiral gemisi sistemler',
  'View engineering resume': 'Mühendislik özgeçmişini görüntüle', 'Open contact console': 'İletişim panelini aç', 'Open AZO.OS Terminal': 'AZO.OS Terminalini Aç', 'Search': 'Arama',
  'Engineering at the edge of ': 'Mühendislik, ', 'intelligence': 'zekâ', ' and silicon.': ' ile donanımın kesişiminde.',
  'Explore engineering work ': 'Projeleri keşfet ', 'Start a conversation': 'İletişime geç', 'Engineering disciplines': 'Mühendislik alanları',
  'Tech stack matrix': 'Teknoloji yığını', 'SELECT A CHIP TO FILTER PROJECTS': 'PROJELERİ FİLTRELEMEK İÇİN BİR ETİKET SEÇ',
  'END-TO-END ARCHITECTURES': 'UÇTAN UCA MİMARİLER', 'AI, EMBEDDED & FULL-STACK': 'YAPAY ZEKÂ, GÖMÜLÜ & WEB', 'RESEARCH & PRODUCTION': 'ARAŞTIRMA & ÜRETİM', 'TÜBİTAK 2209-A & INTERNSHIPS': 'TÜBİTAK 2209-A & STAJLAR', 'ENGINEERING DISCIPLINES': 'MÜHENDİSLİK ALANI',
  'Repository intelligence / 30 case files': 'Depo kataloğu / 30 vaka dosyası', 'Engineering showcase': 'Mühendislik vitrini',
  'Audited projects across perception, applications, embedded systems and automation. Search by project or technology; open a case file for its documented architecture.': 'Algılama, uygulama, gömülü sistem ve otomasyon alanlarında incelenmiş projeler. Proje veya teknoloji ara; belgelenen mimariyi görmek için vaka dosyasını aç.',
  'Search projects, descriptions, technologies…': 'Proje, açıklama veya teknoloji ara…', 'PROJECTS': 'PROJE', 'All': 'Tümü',
  'No project matches this query. Try another technology or category.': 'Bu aramayla eşleşen proje yok. Başka bir teknoloji veya kategori dene.',
  'Reset active filters & show all projects': 'Aktif filtreleri sıfırla ve tüm projeleri göster',
  'Clear filter': 'Filtreyi temizle',
  'ACTIVE FILTER:': 'AKTİF FİLTRE:',
  'Featured': 'Öne Çıkanlar', 'FLAGSHIP': 'AMİRAL GEMİSİ', 'System Architecture Pipeline': 'Sistem Mimari Akışı',
  'LIVE SIM': 'CANLI SİM', 'Live Sandbox ⚡': 'Canlı Simülatör ⚡', 'Architecture & Brief': 'Mimari & Analiz',
  'Inspect / Architecture': 'İncele / Mimari', 'Profile ↗': 'Profil ↗', 'GitHub ↗': 'GitHub ↗', 'Private case study': 'Özel vaka incelemesi',
  'Problem / engineering goal': 'Problem / mühendislik hedefi', 'Architecture / documented approach': 'Mimari / belgelenen yaklaşım', 'Technology stack': 'Teknoloji yığını', 'Repository access': 'Depo erişimi',
  'Public repository.': 'Açık depo.', 'Private repository; this portfolio links to the GitHub profile without exposing the private source URL.': 'Özel depo; kaynak bağlantısını açığa çıkarmadan GitHub profiline yönlendirir.',
  'Education / research / system capabilities': 'Eğitim / araştırma / sistem yetkinlikleri', 'Engineering resume': 'Mühendislik özgeçmişi', 'Academic work, research programs and project-based engineering experience.': 'Akademik çalışmalar, araştırma programları ve proje tabanlı mühendislik deneyimi.',
  'Preview & export PDF CV': 'PDF CV Önizle & İndir', 'Preview & Export PDF CV ↗': 'PDF CV Önizle & İndir ↗', 'Curriculum Vitae Preview': 'Özgeçmiş (CV) Önizlemesi', 'Save as PDF / Print ↗': 'PDF Kaydet / Yazdır ↗', 'Close CV preview': 'CV önizlemesini kapat',
  'Education': 'Eğitim', 'Research & experience': 'Araştırma ve deneyim', 'Technical telemetry': 'Teknik yetkinlikler', 'SELF-ASSESSMENT': 'ÖZ DEĞERLENDİRME', 'Bars are a self-assessed snapshot, not an external certification.': 'Çubuklar öz değerlendirmeyi gösterir; harici sertifika değildir.',
  'Medium / technical writing': 'Medium / teknik yazılar', 'Engineering notes': 'Mühendislik notları', 'Writing tracks for technical articles. These topic cards are not presented as published posts; use the Medium profile to see published writing.': 'Teknik yazı konu başlıkları. Bu kartlar yayımlanmış makale değildir; yayımlanan yazılar için Medium profilini ziyaret et.', 'Open Medium profile ↗': 'Medium profilini aç ↗', 'Visit @azo-dev ↗': '@azo-dev profilini ziyaret et ↗',
  'Contact protocol / encrypted by your mail client': 'İletişim protokolü / doğrudan mesaj & e-posta', 'Open a channel': 'İletişim kanalı aç', 'Choose a topic to generate a structured message or send directly.': 'Konu seçerek doğrudan mesaj gönder veya yapılandırılmış iletiyi kopyala.',
  'NAME': 'AD', 'EMAIL': 'E-POSTA', 'TOPIC': 'KONU', 'MESSAGE': 'MESAJ', 'Your name': 'Adınız', 'Select a topic': 'Bir konu seçin', 'Embedded Systems & Robotics': 'Gömülü Sistemler ve Robotik', 'Full-Stack Engineering': 'Full-Stack Mühendislik', 'Research / Collaboration': 'Araştırma / İş Birliği', 'Other': 'Diğer', 'Share a little context…': 'Kısaca bağlamı paylaşın…', 'Send message ↗': 'Mesajı gönder ↗', 'Copy structured message': 'Düzenli iletiyi kopyala', 'Insert topic template ✦': 'Konu şablonu ekle ✦', '✓ TRANSMISSION COMPLETE': '✓ İLETİM TAMAMLANDI', 'Message delivered': 'Mesajınız iletildi', 'Your inquiry has been routed to': 'İletiniz şu adrese yönlendirildi:', 'Send another message': 'Yeni mesaj gönder', 'Direct channels': 'Doğrudan iletişim', 'Copy email': 'E-postayı kopyala',
  'Navigate to view': 'Görünüme git', 'Navigate or search projects…': 'Görünüme git veya proje ara…', 'No matching view or project.': 'Eşleşen görünüm veya proje yok.', 'Close case study': 'Vaka incelemesini kapat', 'Close command palette': 'Komut paletini kapat',
  'Live API · updated now': 'Canlı API · şimdi güncellendi', 'Refreshing live API…': 'Canlı API yenileniyor…', 'Recent public repositories unavailable.': 'Son açık depolar kullanılamıyor.'
};
const reverseTranslations = Object.fromEntries(Object.entries(translations).map(([english, turkish]) => [turkish, english]));
let language = localStorage.getItem('azo-os-language') || (navigator.language?.toLowerCase().startsWith('tr') ? 'tr' : 'en');

function translateText(value) {
  const dictionary = language === 'tr' ? translations : reverseTranslations;
  const normalized = value.trim();
  if (dictionary[normalized]) return value.replace(normalized, dictionary[normalized]);
  const entries = Object.entries(dictionary).sort((left, right) => right[0].length - left[0].length);
  return entries.reduce((text, [source, target]) => text.replaceAll(source, target), value);
}

function applyLanguage() {
  document.documentElement.lang = language;
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) walker.currentNode.nodeValue = translateText(walker.currentNode.nodeValue);
  document.querySelectorAll('[placeholder]').forEach((element) => { element.placeholder = translateText(element.placeholder); });
  const current = document.querySelector('[data-language-current]');
  const next = document.querySelector('[data-language-next]');
  if (current) current.textContent = language.toUpperCase();
  if (next) next.textContent = language === 'tr' ? 'EN' : 'TR';
  document.querySelector('[data-lang-toggle]')?.setAttribute('aria-pressed', String(language === 'tr'));
}

let currentView = 'overview';
let activeCategory = 'All';
let featuredOnly = false;
let resumeSkillGroup = 'all';
let projectQuery = '';
let paletteSelection = 0;
let liveRepoIndex = {};
let githubTelemetry = null;
let pageSectionObserver = null;
let storyChapterObserver = null;
let scrollRevealObserver = null;
let storyScrollFrame = 0;

function matchesProjectQuery(project, rawQuery) {
  const query = textKey(rawQuery);
  if (!query) return true;
  const searchable = textKey(`${project.title} ${project.area} ${project.description} ${project.descriptionEn} ${project.architecture} ${project.technologies.join(' ')}`);
  if (searchable.includes(query)) return true;
  const aliasEntry = Object.entries(profile.techAliases ?? {}).find(([key]) => textKey(key) === query);
  if (aliasEntry) {
    return aliasEntry[1].some((alias) => searchable.includes(textKey(alias)));
  }
  const tokens = query.split(/\s+/).filter((token) => token.length >= 2);
  return tokens.length > 1 && tokens.every((token) => searchable.includes(token));
}

function getRepoTelemetry(project) {
  if (!project.repository) return null;
  return liveRepoIndex[String(project.repository).toLowerCase()] ?? null;
}

const projectCovers = new Map([
  ['athlete-decay-predictor', 'athlete-decay.jpg'],
  ['modern-blog-spa-cms', 'xspa.jpg'],
  ['transport-route-planner', 'transport-route-planner.svg'],
  ['flutter-interactive-quiz-app', 'flutter-quiz.jpg'],
  ['hospital-ai-no-show-risk-analysis', 'hospital-no-show-report.jpg'],
  ['coin-detection-currency-prototype', 'coin-detection.svg'],
  ['software-health-technical-debt-analyzer', 'analyzer.jpg'],
  ['laravel-library-management-system', 'library.jpg'],
  ['yolarkada-vehicle-rental', 'yolarkadasi.jpg'],
  ['opencv-image-analysis-lab', 'opencv-lab.jpg'],
]);

function renderProjectCover(project) {
  const file = projectCovers.get(project.id);
  if (!file) return '';
  const label = language === 'tr' ? 'Uygulama görüntüsü' : 'Application preview';
  return `<figure class="project-cover"><img src="./assets/images/projects/${file}" alt="${escapeHtml(project.title)} · ${label}" loading="lazy" decoding="async"></figure>`;
}

function projectCard(project) {
  const privateCase = project.visibility !== 'Public';
  const description = language === 'en' ? project.descriptionEn : project.description;
  const repoMeta = getRepoTelemetry(project);
  const telemetryBadge = repoMeta
    ? `<span class="repo-telemetry-badge" title="Live GitHub repository telemetry">${escapeHtml(repoMeta.language || project.code)}${repoMeta.stars ? ` · ★ ${repoMeta.stars}` : ''}</span>`
    : '';
  return `<article class="project-card${project.featured ? ' is-featured' : ''}" data-project-card data-card-case="${escapeHtml(project.id)}" tabindex="0" role="button" aria-label="${escapeHtml(project.title)} — Inspect architecture" data-search="${escapeHtml(`${project.title} ${project.description} ${project.technologies.join(' ')}`)}" data-categories="${escapeHtml(project.categories.join('|'))}">
    ${renderProjectCover(project)}
    <div class="project-card-body">
      <div class="project-title-row"><h3>${escapeHtml(project.title)}</h3><div class="project-badges">${project.featured ? '<span class="flagship-badge">★ FLAGSHIP</span>' : ''}${hasSandboxDemo(project.id) ? '<span class="repo-telemetry-badge">⚡ LIVE SIM</span>' : ''}${telemetryBadge}<span class="visibility-badge${privateCase ? ' private' : ''}">${escapeHtml(project.visibility)}</span></div></div>
      <p class="project-area">${escapeHtml(project.area)}</p>
      <p class="project-description">${escapeHtml(description)}</p>
      <div class="project-tags">${project.technologies.map((technology) => `<button class="project-tag" type="button" data-tech-query="${escapeHtml(technology)}" title="Filter by ${escapeHtml(technology)}">${escapeHtml(technology)}</button>`).join('')}</div>
      <div class="project-actions">${renderDemoLink(project)}<button class="project-action" type="button" data-open-case="${escapeHtml(project.id)}">Inspect / Architecture</button><a class="project-action" href="${escapeHtml(project.url)}" target="_blank" rel="noopener noreferrer">${privateCase ? 'Profile ↗' : 'GitHub ↗'}</a></div>
    </div>
  </article>`;
}

function featuredRouteItem(project, index) {
  const accent = blueprintColors[project.category] ?? '#00f0ff';
  const description = language === 'en' ? project.descriptionEn : project.description;
  const pipeline = project.pipeline ?? [];
  return `<li class="route-stop" style="--route-accent:${accent}"><div class="route-marker" aria-hidden="true"><span>${String(index + 1).padStart(2, '0')}</span></div><article class="route-case"><div class="route-case-top"><span class="route-code">${escapeHtml(project.code)} / ${escapeHtml(project.category.toUpperCase())}</span><span class="route-status">${project.visibility === 'Public' ? (language === 'tr' ? 'AÇIK DEPO' : 'PUBLIC REPO') : (language === 'tr' ? 'VAKA İNCELEMESİ' : 'CASE STUDY')}</span></div>${renderProjectCover(project)}<div class="route-case-main"><div class="route-case-copy"><h3>${escapeHtml(project.title)}</h3><p>${escapeHtml(description)}</p></div><div class="route-pipeline" aria-label="${language === 'tr' ? 'Mimari akış' : 'Architecture flow'}">${pipeline.map((step, stepIndex) => `<span class="route-pipeline-step"><i>${String(stepIndex + 1).padStart(2, '0')}</i>${escapeHtml(step)}</span>`).join('<span class="route-pipeline-arrow" aria-hidden="true">→</span>')}</div></div><div class="route-case-footer"><div class="route-tech-tags" aria-label="${language === 'tr' ? 'Teknoloji etiketleri, seçerek katalogda ara' : 'Technology tags, select to search catalog'}">${project.technologies.slice(0, 4).map((item) => `<button type="button" data-tech-query="${escapeHtml(item)}" aria-label="${language === 'tr' ? 'Teknolojiye göre ara: ' : 'Search by technology: '}${escapeHtml(item)}">${escapeHtml(item)}</button>`).join('')}</div><div class="route-actions">${renderDemoLink(project)}<button class="project-action" type="button" data-open-case="${escapeHtml(project.id)}" aria-label="${language === 'tr' ? 'Mimari vaka dosyasını aç: ' : 'Inspect architecture case: '}${escapeHtml(project.title)}">${language === 'tr' ? 'Vaka dosyasını aç' : 'Inspect case'} <span aria-hidden="true">→</span></button><a class="project-action" href="${escapeHtml(project.url)}" target="_blank" rel="noopener noreferrer">${project.visibility === 'Public' ? 'GitHub ↗' : (language === 'tr' ? 'Profil ↗' : 'Profile ↗')}</a></div></div></article></li>`;
}

function renderTelemetryDashboard(data) {
  const isEnglish = language === 'en';
  const metrics = [
    { value: data?.publicRepos ?? '—', label: isEnglish ? 'PUBLIC REPOSITORIES' : 'AÇIK DEPO', note: isEnglish ? 'GitHub account' : 'GitHub hesabı' },
    { value: data?.followers ?? '—', label: isEnglish ? 'FOLLOWERS' : 'TAKİPÇİ', note: isEnglish ? 'Community reach' : 'Topluluk erişimi' },
    { value: data?.totalStars ?? '—', label: isEnglish ? 'REPOSITORY STARS' : 'DEPO YILDIZI', note: isEnglish ? 'Across public repos' : 'Açık depolar toplamı' }
  ];
  const metricMount = document.querySelector('[data-live-metrics]');
  if (metricMount) metricMount.innerHTML = metrics.map((metric, index) => `<article class="telemetry-metric"><span class="telemetry-index">0${index + 1} / LIVE</span><strong data-count-up="${escapeHtml(metric.value)}">${escapeHtml(metric.value)}</strong><span class="telemetry-label">${escapeHtml(metric.label)}</span><small>${escapeHtml(metric.note)}</small></article>`).join('');

  const categoryColors = ['#00F0FF', '#8B7CFF', '#10B981', '#F6B95F'];
  const projectMix = document.querySelector('[data-project-mix]');
  const categoryRows = categories.map((category, index) => ({
    category,
    count: projects.filter((project) => project.categories.includes(category)).length,
    color: categoryColors[index]
  }));
  const projectTotal = categoryRows.reduce((sum, item) => sum + item.count, 0) || 1;
  let angle = 0;
  const stops = categoryRows.map((item) => {
    const from = angle;
    angle += item.count / projectTotal * 360;
    return `${item.color} ${from.toFixed(1)}deg ${angle.toFixed(1)}deg`;
  }).join(', ');
  if (projectMix) projectMix.innerHTML = `<div class="mix-donut" role="img" aria-label="${isEnglish ? 'Distribution of audited projects by engineering track' : 'İncelenen projelerin mühendislik alanlarına göre dağılımı'}" style="--mix-stops:${stops}"><div><strong>${projects.length}</strong><span>${isEnglish ? 'CASE FILES' : 'VAKA'}</span></div></div><ul class="mix-legend">${categoryRows.map((item) => `<li><button type="button" data-discipline-filter="${escapeHtml(item.category)}"><i style="--legend-color:${item.color}"></i><span>${escapeHtml(isEnglish ? item.category : ({ 'AI & Computer Vision': 'Yapay Zekâ & Görüntü', 'Embedded & Robotics': 'Gömülü & Robotik', 'Web & Full-Stack': 'Web & Full-Stack', 'Automation & Systems': 'Otomasyon & Sistemler' }[item.category] ?? item.category))}</span><strong>${item.count}</strong></button></li>`).join('')}</ul>`;

  const languageMount = document.querySelector('[data-language-bars]');
  const languages = (data?.languages ?? []).slice(0, 6);
  const maxCount = Math.max(1, ...languages.map((item) => item.count));
  if (languageMount) languageMount.innerHTML = languages.length
    ? languages.map((item, index) => `<div class="language-row"><div class="language-row-heading"><span><i class="language-swatch" style="--language-color:${categoryColors[index % categoryColors.length]}"></i>${escapeHtml(item.name)}</span><strong>${item.count}</strong></div><div class="language-track"><i style="--bar-size:${Math.max(8, item.count / maxCount * 100)}%;--language-color:${categoryColors[index % categoryColors.length]}"></i></div></div>`).join('')
    : `<p class="telemetry-empty">${isEnglish ? 'Live language data will appear when GitHub responds.' : 'GitHub yanıt verdiğinde dil verileri burada görünecek.'}</p>`;
}

function renderScrollStory(isEnglish) {
  const chapters = isEnglish ? [
    { id: 'perception', code: '01 / INPUT', title: 'First, the system reads its environment.', body: 'Computer vision turns camera frames into measurable signals. Image analysis, face landmarks, and structured data begin here.', action: 'Explore AI & vision', category: 'AI & Computer Vision', state: '01 / PERCEPTION', caption: 'Observe the signal. Find the useful feature.' },
    { id: 'intelligence', code: '02 / DECISION', title: 'Then, evidence becomes a decision.', body: 'Models and software architecture turn those signals into a result people can understand, inspect, and act on.', action: 'Explore decision systems', category: 'AI & Computer Vision', state: '02 / INTELLIGENCE', caption: 'Turn measured input into a clear decision.' },
    { id: 'embedded', code: '03 / OUTPUT', title: 'Finally, software reaches the real world.', body: 'Embedded projects connect logic to devices through serial protocols, microcontrollers, and visible feedback.', action: 'Explore embedded work', category: 'Embedded & Robotics', state: '03 / EMBEDDED', caption: 'Send the result where it can make a difference.' }
  ] : [
    { id: 'perception', code: '01 / GİRDİ', title: 'Önce sistem çevresini algılar.', body: 'Bilgisayarlı görü, kamera görüntülerini ölçülebilir sinyallere dönüştürür. Görüntü analizi, yüz işaret noktaları ve yapılandırılmış veri burada başlar.', action: 'Yapay zekâ ve görüntü projeleri', category: 'AI & Computer Vision', state: '01 / ALGILAMA', caption: 'Sinyali gözle. İşe yarayan özelliği bul.' },
    { id: 'intelligence', code: '02 / KARAR', title: 'Sonra kanıt bir karara dönüşür.', body: 'Modeller ve yazılım mimarisi bu sinyalleri insanların anlayabileceği, inceleyebileceği ve kullanabileceği bir sonuca dönüştürür.', action: 'Karar sistemlerini keşfet', category: 'AI & Computer Vision', state: '02 / YAPAY ZEKÂ', caption: 'Ölçülen girdiyi anlaşılır bir karara çevir.' },
    { id: 'embedded', code: '03 / ÇIKIŞ', title: 'Sonunda yazılım gerçek dünyaya ulaşır.', body: 'Gömülü projeler; seri protokoller, mikrodenetleyiciler ve görünür geri bildirim üzerinden yazılımı cihazlara bağlar.', action: 'Gömülü sistem projeleri', category: 'Embedded & Robotics', state: '03 / GÖMÜLÜ', caption: 'Sonucu fark yaratacağı yere ulaştır.' }
  ];
  return `<section class="scroll-story" aria-labelledby="story-title"><header class="story-intro"><span class="eyebrow">${isEnglish ? 'HOW I ENGINEER / A SIGNAL JOURNEY' : 'MÜHENDİSLİK YAKLAŞIMIM / SİNYAL YOLCULUĞU'}</span><h2 id="story-title">${isEnglish ? 'One signal. Three stages.' : 'Bir sinyal. Üç aşama.'}</h2><p>${isEnglish ? 'Scroll through how an idea moves from input to intelligence to the physical world.' : 'Bir fikrin girdiden yapay zekâya, oradan fiziksel dünyaya nasıl ilerlediğini kaydırarak keşfet.'}</p></header><div class="story-layout"><aside class="story-map-sticky live-pipeline-map"><div class="story-map-head"><span class="mono">AZO.OS / LIVE PIPELINE</span><span class="story-map-state" data-story-state>01 / ${isEnglish ? 'PERCEPTION' : 'ALGILAMA'}</span></div><svg class="story-map-svg story-map-svg--desktop" viewBox="0 0 600 300" role="img" aria-labelledby="story-map-title story-map-desc"><title id="story-map-title">${isEnglish ? 'Scroll-responsive engineering pipeline' : 'Kaydırmaya duyarlı mühendislik akışı'}</title><desc id="story-map-desc">${isEnglish ? 'Perception flows through intelligence into embedded output.' : 'Algılama, yapay zekâ üzerinden gömülü sistemlere akar.'}</desc><defs><pattern id="story-grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="#9bc2dc" stroke-opacity=".1"/></pattern></defs><rect width="600" height="300" rx="20" fill="#08111f"/><rect width="600" height="300" rx="20" fill="url(#story-grid)"/><path class="story-path path-perception" pathLength="1" d="M105 150H300"/><path class="story-path path-intelligence" pathLength="1" d="M300 150H495"/><g class="story-node node-perception"><circle cx="105" cy="150" r="35"/><text x="105" y="154" text-anchor="middle">01</text></g><g class="story-node node-intelligence"><circle cx="300" cy="150" r="35"/><text x="300" y="154" text-anchor="middle">02</text></g><g class="story-node node-embedded"><circle cx="495" cy="150" r="35"/><text x="495" y="154" text-anchor="middle">03</text></g><circle class="story-packet" data-story-packet cx="105" cy="150" r="6"/></svg><svg class="story-map-svg story-map-svg--mobile" viewBox="0 0 300 560" role="img" aria-label="${isEnglish ? 'Vertical engineering pipeline: perception, intelligence, embedded output' : 'Dikey mühendislik akışı: algılama, yapay zekâ, gömülü sistem'}"><defs><pattern id="story-grid-mobile" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="#9bc2dc" stroke-opacity=".1"/></pattern></defs><rect width="300" height="560" rx="20" fill="#08111f"/><rect width="300" height="560" rx="20" fill="url(#story-grid-mobile)"/><path class="story-path path-perception" pathLength="1" d="M150 94V280"/><path class="story-path path-intelligence" pathLength="1" d="M150 280V466"/><g class="story-node node-perception"><circle cx="150" cy="94" r="38"/><text x="150" y="98" text-anchor="middle">01</text><text class="story-node-label" x="150" y="151" text-anchor="middle">${isEnglish ? 'PERCEPTION' : 'ALGILAMA'}</text></g><text class="story-flow-arrow" x="150" y="204" text-anchor="middle" aria-hidden="true">↓</text><g class="story-node node-intelligence"><circle cx="150" cy="280" r="38"/><text x="150" y="284" text-anchor="middle">02</text><text class="story-node-label" x="150" y="337" text-anchor="middle">${isEnglish ? 'AI / DECISION' : 'YAPAY ZEKÂ / KARAR'}</text></g><text class="story-flow-arrow" x="150" y="390" text-anchor="middle" aria-hidden="true">↓</text><g class="story-node node-embedded"><circle cx="150" cy="466" r="38"/><text x="150" y="470" text-anchor="middle">03</text><text class="story-node-label" x="150" y="523" text-anchor="middle">${isEnglish ? 'EMBEDDED' : 'GÖMÜLÜ'}</text></g><circle class="story-packet" data-story-packet cx="150" cy="94" r="6"/></svg><p class="story-map-caption" data-story-caption>${escapeHtml(chapters[0].caption)}</p><div class="story-progress-rail" aria-hidden="true"><span data-story-progress-fill></span></div></aside><ol class="story-chapters">${chapters.map((chapter, index) => `<li class="story-chapter${index === 0 ? ' is-current' : ''}" data-story-step data-stage="${chapter.id}" data-story-state="${escapeHtml(chapter.state)}" data-story-caption="${escapeHtml(chapter.caption)}"><div class="story-chapter-copy"><span class="story-chapter-code">${chapter.code}</span><h3>${chapter.title}</h3><p>${chapter.body}</p><button type="button" class="story-chapter-link" data-discipline-filter="${escapeHtml(chapter.category)}">${chapter.action} <span aria-hidden="true">→</span></button></div></li>`).join('')}</ol></div></section>`;
}

function renderOverview() {
  const mount = byId('view-overview');
  const isEnglish = language === 'en';
  mount.innerHTML = `<header class="hero-panel hero-command-deck glass-panel">
    <div class="hero-command-bar">
      <div class="hero-command-identity">
        <div class="hero-command-badges">
          <span class="eyebrow">${isEnglish ? 'AZO.ISMAIL // ENGINEERING COMMAND DECK' : 'AZO.İSMAİL // MÜHENDİSLİK KOMUTA MERKEZİ'}</span>
          <span class="hero-live"><i aria-hidden="true"></i> ${isEnglish ? 'NEURAL-SILICON TELEMETRY' : 'CANLI NÖRAL-SİLİKON TELEMETRİ'}</span>
        </div>
        <h1>${isEnglish ? 'I turn signals' : 'Sinyali anlar,'} <span>${isEnglish ? 'into systems that act.' : 'gerçek dünyaya taşırım.'}</span></h1>
        <p class="hero-command-sub">${escapeHtml(isEnglish ? profile.summaryEn : profile.summary)}</p>
      </div>
      <div class="hero-command-actions">
        <button class="button" type="button" data-view-target="projects">${isEnglish ? 'Explore selected work' : 'Projelerimi keşfet'} <span aria-hidden="true">→</span></button>
        <button class="button secondary" type="button" data-view-target="contact">${isEnglish ? 'Get in touch' : 'İletişime geç'}</button>
      </div>
    </div>
    <div class="hero-wheel-stage">
      ${renderSignalNetwork(projects, isEnglish, escapeHtml)}
    </div>
  </header>
  ${renderScrollStory(isEnglish)}
  <section class="telemetry-dashboard" aria-labelledby="telemetry-title"><div class="telemetry-heading"><div><span class="eyebrow">${isEnglish ? 'PUBLIC SIGNAL / LIVE DATA' : 'AÇIK SİNYAL / CANLI VERİ'}</span><h2 id="telemetry-title">${isEnglish ? 'Engineering at a glance' : 'Mühendisliğe genel bakış'}</h2></div><span class="telemetry-source"><i></i> ${isEnglish ? 'GITHUB + CASE STUDIES' : 'GITHUB + VAKA DOSYALARI'}</span></div><div class="telemetry-metrics" data-live-metrics></div><div class="insight-grid"><section class="insight-panel project-mix-panel"><div class="insight-panel-heading"><div><span class="mono">01 / PORTFOLIO MIX</span><h3>${isEnglish ? 'Where I build' : 'Çalışma alanlarım'}</h3></div><span class="insight-caption">${isEnglish ? 'AUDITED PROJECTS' : 'İNCELENEN PROJELER'}</span></div><div class="project-mix" data-project-mix></div></section><section class="insight-panel language-panel"><div class="insight-panel-heading"><div><span class="mono">02 / GITHUB SIGNAL</span><h3>${isEnglish ? 'Languages in public repos' : 'Açık depolardaki diller'}</h3></div><span class="insight-caption">${isEnglish ? 'BY REPOSITORY' : 'DEPO SAYISINA GÖRE'}</span></div><div class="language-bars" data-language-bars><p class="telemetry-empty">${isEnglish ? 'Connecting to GitHub…' : 'GitHub’a bağlanılıyor…'}</p></div></section></div></section>
  <div class="section-heading"><h2>Engineering disciplines</h2><span>01—04 / SYSTEMS MAP</span></div>
  <div class="discipline-grid">${profile.disciplines.map((discipline) => {
    return `<button class="discipline-card is-interactive" type="button" data-discipline-filter="${escapeHtml(discipline.category)}"><div class="discipline-card-top"><span class="discipline-code">${escapeHtml(discipline.code)}</span><span class="discipline-count">${isEnglish ? 'EXPLORE TRACK ↗' : 'ALANI İNCELE ↗'}</span></div><h3>${escapeHtml(discipline.title)}</h3><p>${escapeHtml(discipline.description)}</p></button>`;
  }).join('')}</div>
  <div class="section-heading"><h2>Tech stack matrix</h2><span>SELECT A CHIP TO FILTER PROJECTS</span></div>
  <div class="tech-matrix">${profile.techStack.map((group) => `<section class="tech-card"><h3>${escapeHtml(group.category)}</h3><div class="tech-chips">${group.items.map((item) => {
    const isSelected = textKey(projectQuery) === textKey(item);
    return `<button class="tech-chip${isSelected ? ' is-active' : ''}" type="button" data-tech-query="${escapeHtml(item)}"><span>${escapeHtml(item)}</span></button>`;
  }).join('')}</div></section>`).join('')}</div>`;
  renderTelemetryDashboard(githubTelemetry);
  bindSignalNetwork();
}

function renderProjects() {
  const mount = byId('view-projects');
  mount.innerHTML = `<header class="view-header"><div><span class="eyebrow">${language === 'tr' ? 'MÜHENDİSLİK MİMARİLERİ & VAKA DOSYALARI' : 'ENGINEERING ARCHITECTURES & CASE FILES'}</span><h1>Engineering showcase</h1><p>Audited projects across perception, applications, embedded systems and automation. Search by project or technology; open a case file for its documented architecture.</p></div></header>
    <div class="project-toolbar"><label class="search-field"><span>⌕</span><input type="search" data-project-search placeholder="Search projects, descriptions, technologies…" autocomplete="off"><button class="search-clear" type="button" data-clear-search aria-label="Clear filter" hidden>×</button><span class="mono">/</span></label></div>
    <div class="active-filter-bar" data-active-filter-bar hidden></div>
    <section class="category-console" aria-label="Project categories"><div class="category-console-heading"><span>${language === 'tr' ? 'PROJE KATEGORİLERİ' : 'PROJECT CATEGORIES'}</span><span>${language === 'tr' ? 'BİR ALAN SEÇ' : 'SELECT A TRACK'}</span></div><div class="filter-tabs" data-project-filters></div></section><section class="featured-route" data-featured-route aria-labelledby="featured-route-title" hidden></section><div class="archive-heading" data-archive-heading hidden><span class="eyebrow">${language === 'tr' ? 'DİĞER VAKA DOSYALARI' : 'MORE CASE FILES'}</span><span>${language === 'tr' ? 'Kataloğun tamamını keşfet' : 'Explore the full catalog'}</span></div><div class="project-grid" data-project-grid></div>`;
  const filterMount = mount.querySelector('[data-project-filters]');
  const categoryInfo = {
    All: { code: '00', icon: '⌘', title: language === 'tr' ? 'Tüm projeler' : 'All projects', note: language === 'tr' ? 'Tüm vaka dosyalarına göz at' : 'Browse all case studies', className: 'all' },
    'AI & Computer Vision': { code: '01', icon: '◉', title: language === 'tr' ? 'Yapay Zekâ' : 'AI & Vision', note: language === 'tr' ? 'Algılama ve makine öğrenmesi' : 'Perception and machine learning', className: 'ai' },
    'Embedded & Robotics': { code: '02', icon: '⌁', title: language === 'tr' ? 'Gömülü Sistemler' : 'Embedded', note: language === 'tr' ? 'Donanım ve gerçek zamanlı sistemler' : 'Hardware and real-time systems', className: 'embedded' },
    'Web & Full-Stack': { code: '03', icon: '▱', title: language === 'tr' ? 'Web ve Full-Stack' : 'Web & Full-Stack', note: language === 'tr' ? 'Uygulamalar ve servisler' : 'Applications and services', className: 'web' },
    'Automation & Systems': { code: '04', icon: '⟳', title: language === 'tr' ? 'Otomasyon' : 'Automation', note: language === 'tr' ? 'İş akışları ve sistem araçları' : 'Workflows and system tools', className: 'automation' }
  };
  const filterButton = ({ value, featured = false, info, active }) => `<button class="filter-tab category-filter category-${info.className}${active ? ' is-active' : ''}" type="button" ${featured ? 'data-featured-filter' : `data-project-filter="${escapeHtml(value)}"`} aria-pressed="${active}"><span class="filter-index">${info.code}</span><span class="filter-icon" aria-hidden="true">${info.icon}</span><span class="filter-copy"><span class="filter-name">${escapeHtml(info.title)}</span><span class="filter-description">${escapeHtml(info.note)}</span></span><span class="filter-arrow" aria-hidden="true">↗</span></button>`;
  const featuredInfo = { code: '★', icon: '✦', title: language === 'tr' ? 'Öne Çıkanlar' : 'Featured', note: language === 'tr' ? 'Amiral gemisi sistemler' : 'Flagship engineering work', className: 'featured' };
  filterMount.innerHTML = filterButton({ value: 'Featured', featured: true, info: featuredInfo, active: featuredOnly }) + ['All', ...categories].map((category) => {
    const info = categoryInfo[category] ?? { code: '05', icon: '•', title: category, note: '', className: 'all' };
    return filterButton({ value: category, info, active: !featuredOnly && category === activeCategory });
  }).join('');
  const search = mount.querySelector('[data-project-search]');
  search.value = projectQuery;
  search.addEventListener('input', () => { projectQuery = search.value; applyProjectFilters(); });
  applyProjectFilters();
  applyLanguage();
}

function applyProjectFilters() {
  const grid = document.querySelector('[data-project-grid]');
  if (!grid) return;
  const filtered = projects.filter((project) => {
    const categoryMatch = activeCategory === 'All' || project.categories.includes(activeCategory);
    return categoryMatch && (!featuredOnly || project.featured) && matchesProjectQuery(project, projectQuery);
  });
  const route = document.querySelector('[data-featured-route]');
  const routeMode = featuredOnly || (activeCategory === 'All' && !projectQuery.trim());
  const routeProjects = filtered.filter((project) => project.featured).sort((left, right) => featuredRouteOrder.indexOf(left.id) - featuredRouteOrder.indexOf(right.id));
  const showRoute = routeMode && routeProjects.length > 0;
  if (route) {
    route.hidden = !showRoute;
    route.innerHTML = showRoute ? `<header class="route-heading"><div><span class="eyebrow">${language === 'tr' ? 'AZO.OS / MÜHENDİSLİK ROTASI' : 'AZO.OS / ENGINEERING ROUTE'}</span><h2 id="featured-route-title">${language === 'tr' ? 'Fikirden çalışan sisteme' : 'From idea to working system'}</h2><p>${language === 'tr' ? 'Seçilmiş projelerin problemleri, mimari kararları ve uçtan uca akışları.' : 'Selected projects, their engineering decisions, and the systems they bring to life.'}</p></div><span class="route-count">${String(routeProjects.length).padStart(2, '0')} ${language === 'tr' ? 'SEÇİLMİŞ VAKA' : 'FEATURED CASES'}</span></header><ol class="route-list">${routeProjects.map(featuredRouteItem).join('')}</ol>` : '';
  }
  const archiveProjects = showRoute && !featuredOnly ? filtered.filter((project) => !project.featured) : (showRoute ? [] : filtered);
  const archiveHeading = document.querySelector('[data-archive-heading]');
  if (archiveHeading) archiveHeading.hidden = !showRoute || featuredOnly || archiveProjects.length === 0;
  grid.hidden = showRoute && featuredOnly;
  grid.innerHTML = archiveProjects.length
    ? archiveProjects.map(projectCard).join('')
    : showRoute ? ''
    : `<div class="empty-state"><p>No project matches this query. Try another technology or category.</p><button class="button secondary" type="button" data-reset-filters>Reset active filters &amp; show all projects</button></div>`;
  const clearBtn = document.querySelector('[data-clear-search]');
  if (clearBtn) clearBtn.hidden = !projectQuery.trim();
  const filterBar = document.querySelector('[data-active-filter-bar]');
  if (filterBar) {
    const pills = [];
    if (featuredOnly) pills.push(`<button class="active-filter-pill" type="button" data-clear-featured>★ Featured <span>×</span></button>`);
    if (!featuredOnly && activeCategory !== 'All') pills.push(`<button class="active-filter-pill" type="button" data-clear-category>${escapeHtml(activeCategory)} <span>×</span></button>`);
    if (projectQuery.trim()) pills.push(`<button class="active-filter-pill" type="button" data-clear-search>⌕ "${escapeHtml(projectQuery.trim())}" <span>×</span></button>`);
    filterBar.hidden = pills.length === 0;
    filterBar.innerHTML = pills.length ? `<span class="mono">ACTIVE FILTER:</span><div class="active-filter-pills">${pills.join('')}<button class="active-filter-reset" type="button" data-reset-filters>Clear filter</button></div>` : '';
  }
  document.querySelectorAll('[data-project-filter]').forEach((button) => {
    const active = !featuredOnly && button.dataset.projectFilter === activeCategory;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-pressed', String(active));
  });
  const featuredFilter = document.querySelector('[data-featured-filter]');
  featuredFilter?.classList.toggle('is-active', featuredOnly);
  featuredFilter?.setAttribute('aria-pressed', String(featuredOnly));
  applyLanguage();
  observeScrollReveals();
}

function timelineCard(item) {
  const isEn = language === 'en';
  const title = isEn && item.titleEn ? item.titleEn : item.title;
  const org = isEn && item.organizationEn ? item.organizationEn : item.organization;
  const period = isEn && item.periodEn ? item.periodEn : item.period;
  const desc = isEn && item.descriptionEn ? item.descriptionEn : item.description;
  const tagsHtml = item.tags?.length
    ? `<div class="timeline-tags">${item.tags.map((tag) => `<button class="project-tag" type="button" data-tech-query="${escapeHtml(tag)}">${escapeHtml(tag)}</button>`).join('')}</div>`
    : '';
  const caseLink = item.projectId
    ? `<button class="timeline-case-link" type="button" data-open-case="${escapeHtml(item.projectId)}">${isEn ? 'Inspect related case study' : 'İlgili vaka dosyasını incele'} <span aria-hidden="true">→</span></button>`
    : '';
  return `<article class="timeline-card"><span class="timeline-meta">${escapeHtml(period)}</span><h3>${escapeHtml(title)}</h3><h4>${escapeHtml(org)}</h4><p>${escapeHtml(desc)}</p>${tagsHtml}${caseLink}</article>`;
}

function renderResume() {
  const visibleGroups = resumeSkillGroup === 'all'
    ? resume.skills
    : resume.skills.filter((group) => group.id === resumeSkillGroup);
  const filterPills = [
    { id: 'all', label: language === 'tr' ? 'Tümü' : 'All' },
    ...resume.skills.map((group) => ({ id: group.id, label: language === 'tr' ? group.group : group.groupEn }))
  ];
  byId('view-resume').innerHTML = `<header class="view-header"><div><span class="eyebrow">Education / research / system capabilities</span><h1>Engineering resume</h1><p>Academic work, research programs and project-based engineering experience.</p></div><div class="button-row"><button class="button" type="button" data-open-cv>Preview &amp; Export PDF CV ↗</button></div></header>
    <div class="resume-layout"><div><div class="section-heading"><h2>Education</h2><span>FOUNDATION</span></div><div class="timeline">${resume.education.map(timelineCard).join('')}</div><div class="section-heading"><h2>Research &amp; experience</h2><span>FIELD NOTES</span></div><div class="timeline">${resume.experience.map(timelineCard).join('')}</div></div>
    <aside class="contact-panel"><div class="section-heading" style="margin-top:0"><h2>Technical telemetry</h2><span>SELF-ASSESSMENT</span></div><div class="skill-filter-bar" role="tablist" aria-label="Skill groups">${filterPills.map((pill) => `<button type="button" class="skill-filter-pill${resumeSkillGroup === pill.id ? ' is-active' : ''}" data-skill-group="${escapeHtml(pill.id)}">${escapeHtml(pill.label)}</button>`).join('')}</div>${visibleGroups.map((group) => `<section class="skill-group"><h3>${escapeHtml(language === 'tr' ? group.group : group.groupEn)}</h3>${group.items.map((skill) => `<button type="button" class="skill-row is-interactive" data-tech-query="${escapeHtml(skill.query || skill.name)}" title="${language === 'tr' ? 'Bu teknolojiye göre projeleri filtrele' : 'Filter projects by this skill'}"><span>${escapeHtml(skill.name)} <i aria-hidden="true">↗</i></span><strong>${skill.level}%</strong><div class="skill-track"><div class="skill-fill" style="width:${skill.level}%"></div></div></button>`).join('')}</section>`).join('')}<p class="mono">Bars are a self-assessed snapshot, not an external certification.</p></aside></div>`;
}

function renderArticles() {
  const articleHeading = language === 'tr' ? 'Yayımlanmış makaleler' : 'Published articles';
  const articleIntro = language === 'tr' ? 'Medium’da yayımlanan seçili yazılar. Özgün yazıyı okumak için bir kartı aç.' : 'Selected articles published on Medium. Open a card to read the original story.';
  const articleEyebrow = language === 'tr' ? 'MEDIUM / YAYIMLANMIŞ YAZILAR' : 'MEDIUM / PUBLISHED WRITING';
  byId('view-articles').innerHTML = `<header class="view-header"><div><span class="eyebrow">${articleEyebrow}</span><h1>${articleHeading}</h1><p>${articleIntro}</p></div><a class="button ghost" href="${escapeHtml(articlesProfileUrl)}" target="_blank" rel="noopener noreferrer">${language === 'tr' ? 'Medium profilini aç ↗' : 'Open Medium profile ↗'}</a></header>
    <div class="article-grid">${articles.map((article) => {
      const title = language === 'tr' ? article.titleTr : article.title;
      const date = language === 'tr' ? article.publishedAtTr : article.publishedAt;
      const description = language === 'en' ? article.descriptionEn : article.description;
      const category = language === 'tr' ? article.categoryTr : article.category;
      const imageAlt = language === 'tr' ? article.imageAltTr ?? title : article.imageAlt ?? title;
      return `<article class="article-card"><a class="article-cover" href="${escapeHtml(article.url)}" target="_blank" rel="noopener noreferrer" aria-label="${language === 'tr' ? 'Medium makalesini oku: ' : 'Read Medium article: '}${escapeHtml(title)}"><img src="${escapeHtml(article.image)}" alt="${escapeHtml(imageAlt)}" loading="lazy" decoding="async"><span class="article-cover-mark" aria-hidden="true">M</span></a><div class="article-body"><div class="article-meta"><span class="article-status">MEDIUM / ${escapeHtml(date)}</span><span class="article-category">${escapeHtml(category)}</span></div><h3><a class="article-title-link" href="${escapeHtml(article.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(title)}</a></h3><p>${escapeHtml(description)}</p><a class="article-read-link" href="${escapeHtml(article.url)}" target="_blank" rel="noopener noreferrer">${language === 'tr' ? 'Makaleyi Medium’da oku' : 'Read article on Medium'} <span aria-hidden="true">↗</span></a></div></article>`;
    }).join('')}</div>`;
}

function renderContact() {
  byId('view-contact').innerHTML = `<header class="view-header"><div><span class="eyebrow">Contact protocol / encrypted by your mail client</span><h1>Open a channel</h1><p>Choose a topic to generate a structured message or send directly.</p></div></header>
    <div class="contact-layout"><section class="contact-panel"><form data-contact-form><div class="form-grid">
      <div class="field"><label for="contact-name">NAME</label><input id="contact-name" name="name" required minlength="2" autocomplete="name" placeholder="Your name"></div>
      <div class="field"><label for="contact-email">EMAIL</label><input id="contact-email" name="email" type="email" required autocomplete="email" placeholder="you@example.com"></div>
      <div class="field full"><div class="field-label-row"><label for="contact-topic">TOPIC</label><button class="template-chip-btn" type="button" data-fill-template>Insert topic template ✦</button></div><select id="contact-topic" name="topic" required><option value="">Select a topic</option><option value="AI &amp; Computer Vision">AI &amp; Computer Vision</option><option value="Embedded Systems &amp; Robotics">Embedded Systems &amp; Robotics</option><option value="Full-Stack Engineering">Full-Stack Engineering</option><option value="Research / Collaboration">Research / Collaboration</option><option value="Other">Other</option></select></div>
      <div class="field full"><div class="field-label-row"><label for="contact-message">MESSAGE</label><span class="char-counter" data-char-count>0 / 600</span></div><textarea id="contact-message" name="message" required minlength="12" maxlength="600" placeholder="Share a little context…"></textarea></div>
      <div class="field full"><div class="button-row"><button class="button" type="submit">Send message ↗</button><button class="button secondary" type="button" data-copy-message>Copy structured message</button></div></div>
    </div></form>
    <div class="contact-receipt" data-contact-receipt hidden>
      <span class="receipt-badge">✓ TRANSMISSION COMPLETE</span>
      <h3>Message delivered</h3>
      <p>Your inquiry has been routed to <strong>${escapeHtml(profile.email)}</strong>.</p>
      <p class="mono" data-receipt-summary></p>
      <button class="button secondary" type="button" data-reset-contact>Send another message</button>
    </div></section><aside class="contact-panel contact-aside"><span class="eyebrow">Direct channels</span><h2>${escapeHtml(profile.name)}</h2><p>${escapeHtml(language === 'en' ? profile.educationEn : profile.education)}<br>${escapeHtml(profile.location)}</p><div class="dock-links"><div class="copy-email-row"><a class="dock-link" href="mailto:${escapeHtml(profile.email)}"><span style="display:inline-flex;align-items:center;gap:8px"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>${escapeHtml(profile.email)}</span><span>↗</span></a><button class="copy-email-btn" type="button" data-copy-email="${escapeHtml(profile.email)}" title="Copy email" aria-label="Copy email">⧉</button></div><a class="dock-link" href="${escapeHtml(profile.github)}" target="_blank" rel="noopener noreferrer"><span style="display:inline-flex;align-items:center;gap:8px"><svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true"><path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2.02c-3.2.7-3.88-1.38-3.88-1.38-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.2 1.77 1.2 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.56-.29-5.25-1.28-5.25-5.7 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.47.11-3.06 0 0 .97-.31 3.18 1.18a11.02 11.02 0 0 1 5.8 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.77.12 3.06.74.81 1.18 1.84 1.18 3.1 0 4.43-2.7 5.4-5.27 5.69.42.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z"/></svg>GitHub / Azo15</span><span>↗</span></a><a class="dock-link" href="${escapeHtml(profile.linkedin)}" target="_blank" rel="noopener noreferrer"><span style="display:inline-flex;align-items:center;gap:8px"><svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true"><path d="M19 3A2 2 0 0 1 21 5v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z"/></svg>LinkedIn</span><span>↗</span></a><a class="dock-link" href="${escapeHtml(profile.medium)}" target="_blank" rel="noopener noreferrer"><span style="display:inline-flex;align-items:center;gap:8px"><svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true"><path d="M4.28 7.3c.03-.27-.08-.54-.28-.72L2.12 4.3V4h5.84l4.52 9.9L16.45 4H22v.3l-1.6 1.54c-.14.1-.21.28-.18.45v11.42c-.03.17.04.35.18.45l1.57 1.54v.3h-7.88v-.3l1.62-1.58c.16-.16.16-.2.16-.45V8.44L11.34 19.9h-.61L5.48 8.44v7.67c-.04.32.07.65.29.88l2.11 2.56v.3H2v-.3l2.11-2.56c.22-.23.32-.56.27-.88V7.3Z"/></svg>Medium / @azo-dev</span><span>↗</span></a></div></aside></div>`;
  bindContactForm(byId('view-contact').querySelector('[data-contact-form]'), profile.email);
}

function renderAll() {
  renderOverview();
  renderProjects();
  renderResume();
  renderArticles();
  renderContact();
  document.querySelector('[data-profile-name]').textContent = profile.name;
  document.querySelector('[data-profile-title]').textContent = profile.title;
  document.querySelector('[data-profile-status]').textContent = profile.status;
  document.querySelector('[data-year]').textContent = new Date().getFullYear();
  applyLanguage();
  observePageSections();
  observeStoryChapters();
  observeScrollReveals();
}

function navigate(view, { updateHash = true } = {}) {
  if (!views.includes(view)) return;
  currentView = view;
  document.querySelectorAll('[data-view]').forEach((section) => {
    section.classList.toggle('is-active', section.dataset.view === view);
  });
  updateNavigationState(view);
  if (updateHash) history.replaceState(null, '', `#${view}`);
  byId(`view-${view}`)?.scrollIntoView({ behavior: 'auto', block: 'start' });
}

function updateNavigationState(view) {
  if (!views.includes(view)) return;
  currentView = view;
  document.querySelectorAll('[data-view-target]').forEach((button) => {
    const active = button.dataset.viewTarget === view;
    button.classList.toggle('is-active', active);
    if (active) button.setAttribute('aria-current', 'location');
    else button.removeAttribute('aria-current');
  });
}

function observePageSections() {
  const sections = [...document.querySelectorAll('[data-view]')];
  if (!('IntersectionObserver' in window)) return;
  pageSectionObserver?.disconnect();
  pageSectionObserver = new IntersectionObserver(() => {
    const marker = window.innerHeight * 0.36;
    const active = sections.find((section) => {
      const rect = section.getBoundingClientRect();
      return rect.top <= marker && rect.bottom > marker;
    });
    if (active && active.dataset.view !== currentView) {
      updateNavigationState(active.dataset.view);
      history.replaceState(null, '', `#${active.dataset.view}`);
    }
  }, { rootMargin: '-35% 0px -60% 0px', threshold: 0 });
  sections.forEach((section) => pageSectionObserver.observe(section));
}

function observeStoryChapters() {
  const story = document.querySelector('.scroll-story');
  const steps = [...document.querySelectorAll('[data-story-step]')];
  if (!story || !steps.length || !('IntersectionObserver' in window)) return;
  storyChapterObserver?.disconnect();
  const map = story.querySelector('.story-map-sticky');
  const state = story.querySelector('[data-story-state]');
  const caption = story.querySelector('[data-story-caption]');
  map.dataset.stage = steps[0].dataset.stage;
  map.style.setProperty('--story-progress', '0');
  const setCurrentStep = (step) => {
    const index = steps.indexOf(step);
    if (index < 0 || step.classList.contains('is-current')) return;
    steps.forEach((item) => item.classList.toggle('is-current', item === step));
    const progress = String(index / Math.max(steps.length - 1, 1));
    document.querySelectorAll('.live-pipeline-map').forEach((visual) => {
      visual.dataset.stage = step.dataset.stage;
      visual.style.setProperty('--story-progress', progress);
    });
    state.textContent = step.dataset.storyState;
    caption.textContent = step.dataset.storyCaption;
  };
  storyChapterObserver = new IntersectionObserver(() => {
    const marker = window.innerHeight * 0.5;
    const current = steps.find((step) => {
      const rect = step.getBoundingClientRect();
      return rect.top <= marker && rect.bottom > marker;
    });
    if (current) setCurrentStep(current);
  }, { rootMargin: '-49% 0px -49% 0px', threshold: 0 });
  steps.forEach((step) => storyChapterObserver.observe(step));
  updateStoryScrollProgress();
}

function updateStoryScrollProgress() {
  if (storyScrollFrame) return;
  storyScrollFrame = requestAnimationFrame(() => {
    storyScrollFrame = 0;
    const story = document.querySelector('.scroll-story');
    if (!story) return;
    const rect = story.getBoundingClientRect();
    const intro = story.querySelector('.story-intro');
    const start = rect.top + (intro?.offsetHeight ?? 0) + 24;
    const range = Math.max(1, rect.height - (intro?.offsetHeight ?? 0) - window.innerHeight * .48);
    const progress = Math.min(1, Math.max(0, (window.innerHeight * .48 - start) / range));
    const stage = progress < .34 ? 'perception' : progress < .68 ? 'intelligence' : 'embedded';
    document.querySelectorAll('.live-pipeline-map').forEach((visual) => {
      visual.dataset.stage = stage;
      visual.style.setProperty('--story-progress', progress.toFixed(4));
    });
    document.querySelectorAll('[data-story-packet]').forEach((packet) => {
      const svg = packet.ownerSVGElement;
      const mobile = svg.classList.contains('story-map-svg--mobile');
      packet.setAttribute('cx', mobile ? '150' : String(105 + 390 * progress));
      packet.setAttribute('cy', mobile ? String(94 + 372 * progress) : '150');
    });
    document.querySelectorAll('.story-path').forEach((path) => {
      const segment = path.classList.contains('path-perception') ? 0 : 1;
      path.style.strokeDashoffset = String(1 - Math.min(1, Math.max(0, progress * 2 - segment)));
    });
    updateSignalNetworkProgress(progress);
  });
}

window.addEventListener('scroll', updateStoryScrollProgress, { passive: true });
window.addEventListener('resize', updateStoryScrollProgress);

function observeScrollReveals() {
  const elements = [...document.querySelectorAll(
    '.hero-intro, .hero-aside, .story-intro, .story-chapter-copy, .telemetry-dashboard, #view-overview > .section-heading, #view-overview > .discipline-grid, #view-overview > .tech-matrix, [data-view] > .view-header, [data-view] .project-card, [data-view] .route-stop, [data-view] .timeline-card, [data-view] .article-card, [data-view] .contact-panel'
  )];
  scrollRevealObserver?.disconnect();
  if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    elements.forEach((element) => element.classList.remove('scroll-reveal', 'is-revealed'));
    return;
  }
  scrollRevealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-revealed');
      observer.unobserve(entry.target);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.04 });
  elements.forEach((element) => {
    element.classList.add('scroll-reveal');
    if (element.getBoundingClientRect().top < window.innerHeight * 0.92) element.classList.add('is-revealed');
    scrollRevealObserver.observe(element);
  });
}

let progressFrame = 0;
function updateScrollProgress() {
  if (progressFrame) return;
  progressFrame = requestAnimationFrame(() => {
    const range = document.documentElement.scrollHeight - window.innerHeight;
    const progress = range > 0 ? Math.min(1, Math.max(0, window.scrollY / range)) : 0;
    document.querySelector('[data-scroll-progress-fill]')?.style.setProperty('--scroll-progress', progress);
    progressFrame = 0;
  });
}

function openCase(projectId) {
  const project = projects.find((candidate) => candidate.id === projectId);
  if (!project) return;
  document.querySelector('[data-case-category]').textContent = `${project.category} / ${project.visibility}`;
  document.querySelector('[data-case-title]').textContent = project.title;
  const pipeline = project.pipeline?.length ? `<section class="case-section"><h3>System Architecture Pipeline</h3><ol class="architecture-pipeline">${project.pipeline.map((step, index) => `<li class="pipeline-step"><span class="pipeline-index">0${index + 1}</span><span>${escapeHtml(step)}</span></li>`).join('')}</ol></section>` : '';
  const problem = language === 'en' ? project.descriptionEn : project.problem;
  const architecture = language === 'en' ? `Engineering approach: ${project.descriptionEn} Technology stack: ${project.technologies.join(', ')}.` : project.architecture;
  const repoMeta = getRepoTelemetry(project);
  const repoTelemetryLine = repoMeta
    ? `<p class="mono" style="margin-bottom:10px">LIVE TELEMETRY · Language: ${escapeHtml(repoMeta.language || 'Multi-language')} · Stars: ★ ${repoMeta.stars} · Forks: ${repoMeta.forks}</p>`
    : '';
  const hasSandbox = hasSandboxDemo(project.id);
  const tabBar = hasSandbox
    ? `<div class="case-tabs" role="tablist"><button type="button" class="case-tab is-active" data-case-tab="arch">${language === 'tr' ? 'Mimari & Analiz' : 'Architecture & Brief'}</button><button type="button" class="case-tab" data-case-tab="sandbox">${language === 'tr' ? 'Canlı Simülatör ⚡' : 'Live Sandbox ⚡'}</button></div>`
    : '';
  const archPane = `<div class="case-pane" data-case-pane="arch">${renderDemoLink(project, 'button')}${pipeline}<section class="case-section"><h3>Problem / engineering goal</h3><p>${escapeHtml(problem)}</p></section><section class="case-section"><h3>Architecture / documented approach</h3><p>${escapeHtml(architecture)}</p></section><section class="case-section"><h3>Technology stack</h3><div class="project-tags">${project.technologies.map((tag) => `<button class="project-tag" type="button" data-tech-query="${escapeHtml(tag)}">${escapeHtml(tag)}</button>`).join('')}</div></section><section class="case-section"><h3>Repository access</h3>${repoTelemetryLine}<p>${project.visibility === 'Public' ? 'Public repository.' : 'Private repository; this portfolio links to the GitHub profile without exposing the private source URL.'}</p><a class="button ghost" href="${escapeHtml(project.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(project.linkLabel)} ↗</a></section></div>`;
  const sandboxPane = hasSandbox
    ? `<div class="case-pane" data-case-pane="sandbox" hidden>${renderSandboxDemo(project.id, language)}</div>`
    : '';

  const caseBody = document.querySelector('[data-case-body]');
  caseBody.innerHTML = `${tabBar}${archPane}${sandboxPane}`;
  if (hasSandbox) {
    const sandboxMount = caseBody.querySelector('[data-case-pane="sandbox"]');
    bindSandboxDemo(sandboxMount, project.id, language);
    caseBody.querySelectorAll('[data-case-tab]').forEach((tabBtn) => {
      tabBtn.addEventListener('click', () => {
        const targetTab = tabBtn.dataset.caseTab;
        caseBody.querySelectorAll('[data-case-tab]').forEach((b) => b.classList.toggle('is-active', b === tabBtn));
        caseBody.querySelectorAll('[data-case-pane]').forEach((pane) => { pane.hidden = pane.dataset.casePane !== targetTab; });
      });
    });
  }
  applyLanguage();
  const overlay = document.querySelector('[data-case-overlay]');
  overlay.hidden = false;
  document.body.style.overflow = 'hidden';
  overlay.querySelector('[data-close-case]').focus();
}

function closeCase() {
  document.querySelector('[data-case-overlay]').hidden = true;
  document.body.style.overflow = '';
}

function buildCvSheetHtml() {
  const isEn = language === 'en';
  const flagshipProjects = projects.filter((p) => p.featured).slice(0, 4);
  const eduRows = resume.education.map((item) => `
    <div class="cv-entry">
      <div class="cv-entry-head"><strong>${escapeHtml(isEn && item.titleEn ? item.titleEn : item.title)}</strong><span>${escapeHtml(isEn && item.periodEn ? item.periodEn : item.period)}</span></div>
      <div class="cv-entry-org">${escapeHtml(isEn && item.organizationEn ? item.organizationEn : item.organization)}</div>
      <p>${escapeHtml(isEn && item.descriptionEn ? item.descriptionEn : item.description)}</p>
    </div>`).join('');
  const expRows = resume.experience.map((item) => `
    <div class="cv-entry">
      <div class="cv-entry-head"><strong>${escapeHtml(isEn && item.titleEn ? item.titleEn : item.title)}</strong><span>${escapeHtml(isEn && item.periodEn ? item.periodEn : item.period)}</span></div>
      <div class="cv-entry-org">${escapeHtml(isEn && item.organizationEn ? item.organizationEn : item.organization)}</div>
      <p>${escapeHtml(isEn && item.descriptionEn ? item.descriptionEn : item.description)}</p>
    </div>`).join('');
  const projRows = flagshipProjects.map((p) => `
    <div class="cv-entry">
      <div class="cv-entry-head"><strong>${escapeHtml(p.title)}</strong><span>${escapeHtml(p.category)}</span></div>
      <p>${escapeHtml(isEn ? p.descriptionEn : p.description)}</p>
      <div class="cv-entry-tech">${escapeHtml(p.technologies.join(' · '))}</div>
    </div>`).join('');
  const skillRows = resume.skills.map((g) => `
    <div class="cv-skill-line"><strong>${escapeHtml(isEn ? g.groupEn : g.group)}:</strong> ${escapeHtml(g.items.map((s) => s.name).join(', '))}</div>`).join('');

  return `<article class="cv-paper">
    <header class="cv-paper-header">
      <div>
        <h1>${escapeHtml(profile.name)}</h1>
        <p class="cv-paper-role">${escapeHtml(profile.title)}</p>
      </div>
      <div class="cv-paper-contact">
        <span>${escapeHtml(profile.email)}</span>
        <span>${escapeHtml(profile.location)}</span>
        <span>github.com/Azo15</span>
        <span>linkedin.com/in/ismailazo</span>
      </div>
    </header>
    <section class="cv-paper-section"><h2>${isEn ? 'Summary' : 'Özet'}</h2><p>${escapeHtml(isEn ? profile.summaryEn : profile.summary)}</p></section>
    <section class="cv-paper-section"><h2>${isEn ? 'Education' : 'Eğitim'}</h2>${eduRows}</section>
    <section class="cv-paper-section"><h2>${isEn ? 'Research & Experience' : 'Araştırma & Deneyim'}</h2>${expRows}</section>
    <section class="cv-paper-section"><h2>${isEn ? 'Selected Engineering Projects' : 'Seçili Mühendislik Projeleri'}</h2>${projRows}</section>
    <section class="cv-paper-section"><h2>${isEn ? 'Technical Skills' : 'Teknik Yetkinlikler'}</h2>${skillRows}</section>
  </article>`;
}

function openCvPreview() {
  const overlay = document.querySelector('[data-cv-overlay]');
  const sheet = document.querySelector('[data-cv-sheet]');
  if (!overlay || !sheet) return;
  sheet.innerHTML = buildCvSheetHtml();
  overlay.hidden = false;
  document.body.style.overflow = 'hidden';
  overlay.querySelector('[data-close-cv]')?.focus();
}

function closeCvPreview() {
  const overlay = document.querySelector('[data-cv-overlay]');
  if (!overlay) return;
  overlay.hidden = true;
  document.body.style.overflow = '';
}

const paletteOverlay = document.querySelector('[data-palette-overlay]');
const paletteInput = document.querySelector('[data-palette-input]');
const paletteResults = document.querySelector('[data-palette-results]');
const terminalOutput = document.querySelector('[data-terminal-output]');
const terminalForm = document.querySelector('[data-terminal-form]');
const terminalInput = document.querySelector('[data-terminal-input]');
let paletteMode = 'search';
const terminalHistory = [];
let terminalHistoryIdx = -1;

function setPaletteMode(mode = 'search') {
  paletteMode = mode === 'terminal' ? 'terminal' : 'search';
  document.querySelectorAll('[data-palette-mode]').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.paletteMode === paletteMode);
  });
  document.querySelectorAll('[data-palette-pane]').forEach((pane) => {
    pane.hidden = pane.dataset.palettePane !== paletteMode;
  });
  if (paletteMode === 'terminal') {
    if (terminalOutput && !terminalOutput.dataset.booted) {
      terminalOutput.dataset.booted = 'true';
      terminalOutput.innerHTML = `<div class="cli-line is-accent">AZO.OS // Interactive Engineering Shell v1.0</div><div class="cli-line is-info">${language === 'tr' ? 'Komutları görmek için "help" yazın.' : 'Type "help" to list available commands.'}</div>`;
    }
    terminalInput?.focus();
  } else {
    renderPalette();
    paletteInput?.focus();
  }
}

function paletteCommands(query = '') {
  const normalized = textKey(query);
  const navigation = views.map((view) => ({ type: 'view', value: view, title: viewLabels[view], meta: 'Navigate to view', code: 'VIEW' }));
  const matchingProjects = projects.filter((project) => textKey(`${project.title} ${project.technologies.join(' ')}`).includes(normalized)).slice(0, 8).map((project) => ({ type: 'project', value: project.id, title: project.title, meta: project.category, code: 'CASE' }));
  const navMatches = navigation.filter((item) => textKey(item.title).includes(normalized));
  return normalized ? [...navMatches, ...matchingProjects] : [...navigation, ...matchingProjects.slice(0, 5)];
}

function renderPalette() {
  const commands = paletteCommands(paletteInput.value);
  paletteSelection = 0;
  paletteResults.innerHTML = commands.length ? commands.map((command, index) => `<button class="command-result${index === 0 ? ' is-selected' : ''}" type="button" data-command-type="${command.type}" data-command-value="${escapeHtml(command.value)}"><code>${command.code}</code><span>${escapeHtml(command.title)}</span><small>${escapeHtml(command.meta)}</small></button>`).join('') : '<div class="empty-state">No matching view or project.</div>';
  applyLanguage();
}

function openPalette(mode = 'search') {
  paletteOverlay.hidden = false;
  document.body.style.overflow = 'hidden';
  paletteInput.value = '';
  setPaletteMode(mode);
}

function closePalette() {
  paletteOverlay.hidden = true;
  document.body.style.overflow = '';
}

function selectPaletteCommand(button) {
  if (!button) return;
  const type = button.dataset.commandType;
  const value = button.dataset.commandValue;
  closePalette();
  if (type === 'view') navigate(value);
  if (type === 'project') { navigate('projects'); openCase(value); }
}

async function updateGitHubTelemetry(refresh = false) {
  const data = await getGitHubStats({ refresh });
  githubTelemetry = data;
  liveRepoIndex = data.repoIndex ?? {};
  renderTelemetryDashboard(data);
  applyProjectFilters();
}

document.addEventListener('click', (event) => {
  const target = event.target.closest('button, a, [data-chord-node], [data-card-case], [data-case-overlay], [data-palette-overlay]');
  if (!target) return;

  if (target.matches('[data-view-target]')) { event.preventDefault(); navigate(target.dataset.viewTarget); return; }
  if (target.matches('[data-brand-home]')) { event.preventDefault(); navigate('overview'); return; }
  if (target.matches('[data-project-filter]')) {
    const selectedCategory = target.dataset.projectFilter;
    activeCategory = selectedCategory;
    featuredOnly = false;
    if (projectQuery.trim()) {
      const hasMatchesWithQuery = projects.some((project) => (selectedCategory === 'All' || project.categories.includes(selectedCategory)) && matchesProjectQuery(project, projectQuery));
      if (!hasMatchesWithQuery || selectedCategory === 'All') {
        projectQuery = '';
        const searchInput = document.querySelector('[data-project-search]');
        if (searchInput) searchInput.value = '';
      }
    }
    applyProjectFilters();
    return;
  }
  if (target.matches('[data-featured-filter]')) {
    featuredOnly = !featuredOnly;
    if (featuredOnly && projectQuery.trim()) {
      const hasFeaturedWithQuery = projects.some((project) => project.featured && matchesProjectQuery(project, projectQuery));
      if (!hasFeaturedWithQuery) {
        projectQuery = '';
        const searchInput = document.querySelector('[data-project-search]');
        if (searchInput) searchInput.value = '';
      }
    }
    applyProjectFilters();
    return;
  }
  if (target.matches('[data-reset-filters]')) {
    projectQuery = '';
    activeCategory = 'All';
    featuredOnly = false;
    const searchInput = document.querySelector('[data-project-search]');
    if (searchInput) searchInput.value = '';
    renderOverview();
    applyProjectFilters();
    return;
  }
  if (target.matches('[data-clear-search]')) {
    projectQuery = '';
    const searchInput = document.querySelector('[data-project-search]');
    if (searchInput) searchInput.value = '';
    renderOverview();
    applyProjectFilters();
    return;
  }
  if (target.matches('[data-clear-category]')) {
    activeCategory = 'All';
    applyProjectFilters();
    return;
  }
  if (target.matches('[data-clear-featured]')) {
    featuredOnly = false;
    applyProjectFilters();
    return;
  }
  if (target.matches('[data-discipline-filter]')) {
    activeCategory = target.dataset.disciplineFilter;
    featuredOnly = false;
    projectQuery = '';
    navigate('projects');
    renderProjects();
    return;
  }
  if (target.matches('[data-metric-action]')) {
    const action = target.dataset.metricAction;
    if (action === 'repos') { window.open(profile.github, '_blank', 'noopener,noreferrer'); return; }
    projectQuery = '';
    activeCategory = 'All';
    featuredOnly = action === 'featured';
    navigate('projects');
    renderProjects();
    return;
  }
  if (target.matches('[data-skill-group]')) {
    resumeSkillGroup = target.dataset.skillGroup || 'all';
    renderResume();
    applyLanguage();
    return;
  }
  if (target.matches('[data-tech-query]')) {
    closeCase();
    projectQuery = target.dataset.techQuery;
    activeCategory = 'All';
    featuredOnly = false;
    renderOverview();
    navigate('projects');
    renderProjects();
    return;
  }
  if (target.matches('[data-open-case]')) { openCase(target.dataset.openCase); return; }
  if (target.matches('[data-open-cv]')) { openCvPreview(); return; }
  if (target.matches('[data-close-cv]') || event.target === document.querySelector('[data-cv-overlay]')) { closeCvPreview(); return; }
  if (target.matches('[data-print-cv]')) { window.print(); return; }
  if (target.matches('[data-copy-email]')) {
    const emailVal = target.dataset.copyEmail || profile.email;
    navigator.clipboard?.writeText(emailVal)
      .then(() => {
        target.textContent = '✓';
        showToast(language === 'tr' ? `E-posta kopyalandı: ${emailVal}` : `Email copied: ${emailVal}`);
        setTimeout(() => { target.textContent = '⧉'; }, 1600);
      })
      .catch(() => showToast(language === 'tr' ? 'Pano erişimi kullanılamıyor.' : 'Clipboard access is unavailable.', 'error'));
    return;
  }
  if (target.matches('[data-card-case]') && !event.target.closest('a, button')) { openCase(target.dataset.cardCase); return; }
  if (target.matches('[data-close-case]') || event.target === document.querySelector('[data-case-overlay]')) { closeCase(); return; }
  if (target.matches('[data-open-palette]')) { openPalette(target.dataset.openPalette || 'search'); return; }
  if (target.matches('[data-palette-mode]')) { setPaletteMode(target.dataset.paletteMode); return; }
  if (target.matches('[data-close-palette]') || event.target === document.querySelector('[data-palette-overlay]')) { closePalette(); return; }
  if (target.matches('[data-command-type]')) { selectPaletteCommand(target); return; }
  if (target.matches('[data-gh-refresh]')) { updateGitHubTelemetry(true); return; }
  if (target.matches('[data-lang-toggle]')) {
    const scrollPosition = window.scrollY;
    language = language === 'tr' ? 'en' : 'tr';
    localStorage.setItem('azo-os-language', language);
    renderAll();
    updateNavigationState(currentView);
    window.scrollTo({ top: scrollPosition, behavior: 'auto' });
    updateScrollProgress();
    return;
  }
});

terminalForm?.addEventListener('submit', (event) => {
  event.preventDefault();
  const raw = terminalInput.value.trim();
  if (!raw) return;

  terminalHistory.push(raw);
  terminalHistoryIdx = -1;
  terminalInput.value = '';

  const cmdLine = document.createElement('div');
  cmdLine.className = 'cli-line is-cmd';
  cmdLine.textContent = `azo@os:~$ ${raw}`;
  terminalOutput.appendChild(cmdLine);

  const result = executeTerminalCommand(raw, { profile, projects, language });
  if (result.clear) {
    terminalOutput.innerHTML = '';
    return;
  }

  for (const line of result.lines || []) {
    const el = document.createElement('div');
    el.className = `cli-line is-${line.kind || 'info'}`;
    el.textContent = line.text;
    terminalOutput.appendChild(el);
  }
  terminalOutput.scrollTop = terminalOutput.scrollHeight;

  const act = result.action;
  if (!act) return;
  if (act.type === 'view') { closePalette(); navigate(act.value); }
  else if (act.type === 'project') { closePalette(); navigate('projects'); openCase(act.value); }
  else if (act.type === 'filter') {
    closePalette();
    projectQuery = act.value;
    activeCategory = 'All';
    featuredOnly = false;
    renderOverview();
    navigate('projects');
    renderProjects();
  } else if (act.type === 'lang') {
    language = act.value;
    localStorage.setItem('azo-os-language', language);
    renderAll();
    updateNavigationState(currentView);
  } else if (act.type === 'cv') {
    closePalette();
    openCvPreview();
  } else if (act.type === 'external') {
    window.open(act.value, '_blank', 'noopener,noreferrer');
  }
});

terminalInput?.addEventListener('keydown', (event) => {
  if (event.key === 'Tab') {
    event.preventDefault();
    terminalInput.value = autocompleteCommand(terminalInput.value, projects);
    return;
  }
  if (event.key === 'ArrowUp' && terminalHistory.length) {
    event.preventDefault();
    terminalHistoryIdx = Math.min(terminalHistory.length - 1, terminalHistoryIdx + 1);
    terminalInput.value = terminalHistory[terminalHistory.length - 1 - terminalHistoryIdx] || '';
    return;
  }
  if (event.key === 'ArrowDown') {
    event.preventDefault();
    if (terminalHistoryIdx <= 0) {
      terminalHistoryIdx = -1;
      terminalInput.value = '';
    } else {
      terminalHistoryIdx -= 1;
      terminalInput.value = terminalHistory[terminalHistory.length - 1 - terminalHistoryIdx] || '';
    }
  }
});

paletteInput.addEventListener('input', renderPalette);
paletteResults.addEventListener('mousemove', (event) => {
  const button = event.target.closest('[data-command-type]');
  if (!button) return;
  paletteResults.querySelectorAll('.command-result').forEach((item) => item.classList.toggle('is-selected', item === button));
  paletteSelection = [...paletteResults.querySelectorAll('.command-result')].indexOf(button);
});

document.addEventListener('keydown', (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); openPalette(); }
  if (event.key === 'Escape') { closeCase(); closeCvPreview(); closePalette(); }
  if ((event.key === 'Enter' || event.key === ' ') && document.activeElement?.matches('[data-card-case]')) {
    event.preventDefault();
    openCase(document.activeElement.dataset.cardCase);
  }
  if (!paletteOverlay.hidden && paletteMode === 'search' && ['ArrowDown', 'ArrowUp', 'Enter'].includes(event.key)) {
    const items = [...paletteResults.querySelectorAll('.command-result')];
    if (event.key === 'Enter') { event.preventDefault(); selectPaletteCommand(items[paletteSelection]); }
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      paletteSelection = (paletteSelection + (event.key === 'ArrowDown' ? 1 : items.length - 1)) % Math.max(items.length, 1);
      items.forEach((item, index) => item.classList.toggle('is-selected', index === paletteSelection));
      items[paletteSelection]?.scrollIntoView({ block: 'nearest' });
    }
  }
});

window.addEventListener('hashchange', () => navigate(location.hash.slice(1), { updateHash: false }));

renderAll();
window.addEventListener('scroll', updateScrollProgress, { passive: true });
window.addEventListener('resize', updateScrollProgress, { passive: true });
updateScrollProgress();
navigate(views.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'overview', { updateHash: false });
updateGitHubTelemetry();

