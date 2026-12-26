export const TERMINAL_COMMANDS = [
  'help',
  'whoami',
  'ls',
  'ls --featured',
  'stack',
  'open overview',
  'open projects',
  'open resume',
  'open articles',
  'open contact',
  'filter python',
  'filter opencv',
  'filter laravel',
  'filter esp32',
  'lang tr',
  'lang en',
  'cv',
  'github',
  'linkedin',
  'medium',
  'clear'
];

export function autocompleteCommand(input, projects = []) {
  const raw = String(input || '').trim().toLowerCase();
  if (!raw) return 'help';

  if (raw.startsWith('open ')) {
    const sub = raw.slice(5).trim();
    const views = ['overview', 'projects', 'resume', 'articles', 'contact'];
    const viewMatch = views.find((v) => v.startsWith(sub));
    if (viewMatch) return `open ${viewMatch}`;
    const projMatch = projects.find(
      (p) => p.id.toLowerCase().includes(sub) || p.title.toLowerCase().includes(sub)
    );
    if (projMatch) return `open ${projMatch.id}`;
  }

  const cmdMatch = TERMINAL_COMMANDS.find((cmd) => cmd.startsWith(raw));
  return cmdMatch || input;
}

export function executeTerminalCommand(rawInput, { profile, projects, language }) {
  const input = String(rawInput || '').trim();
  const isTr = language === 'tr';
  if (!input) return { lines: [] };

  const [cmdRaw, ...rest] = input.split(/\s+/);
  const cmd = cmdRaw.toLowerCase();
  const arg = rest.join(' ').trim();
  const argLower = arg.toLowerCase();

  if (cmd === 'clear' || cmd === 'cls') {
    return { clear: true, lines: [] };
  }

  if (cmd === 'help' || cmd === '?') {
    return {
      lines: [
        { kind: 'accent', text: isTr ? 'AZO.OS // Kullanılabilir Komutlar:' : 'AZO.OS // Available Commands:' },
        { kind: 'info', text: '  whoami              - ' + (isTr ? 'Mühendis kimliği & sistem özeti' : 'Engineer identity & system summary') },
        { kind: 'info', text: '  ls [--featured]     - ' + (isTr ? 'Projeleri listele' : 'List portfolio projects') },
        { kind: 'info', text: '  open <view|id>      - ' + (isTr ? 'Sayfa veya vaka dosyası aç (örn: open smart-driver)' : 'Navigate to view or open case (e.g. open smart-driver)') },
        { kind: 'info', text: '  filter <tech>       - ' + (isTr ? 'Teknolojiye göre projeleri filtrele' : 'Filter projects by technology') },
        { kind: 'info', text: '  stack               - ' + (isTr ? 'Çekirdek teknoloji yığınını göster' : 'Show core technology stack') },
        { kind: 'info', text: '  lang <tr|en>        - ' + (isTr ? 'Arayüz dilini değiştir' : 'Switch interface language') },
        { kind: 'info', text: '  cv                  - ' + (isTr ? 'ATS PDF CV önizlemesini aç' : 'Open ATS PDF CV preview') },
        { kind: 'info', text: '  github | linkedin | medium | clear' }
      ]
    };
  }

  if (cmd === 'whoami') {
    return {
      lines: [
        { kind: 'accent', text: `${profile.name} (@${profile.handle})` },
        { kind: 'info', text: `Role     : ${profile.title}` },
        { kind: 'info', text: `Edu      : ${isTr ? profile.education : profile.educationEn}` },
        { kind: 'info', text: `Location : ${profile.location}` },
        { kind: 'info', text: `Status   : ${profile.status}` },
        { kind: 'info', text: `Email    : ${profile.email}` }
      ]
    };
  }

  if (cmd === 'stack') {
    return {
      lines: [
        { kind: 'accent', text: isTr ? 'AZO.OS // Teknoloji Yığını:' : 'AZO.OS // Core Tech Stack:' },
        ...profile.techStack.map((group) => ({
          kind: 'info',
          text: `  [${group.category}] -> ${group.items.join(', ')}`
        }))
      ]
    };
  }

  if (cmd === 'ls') {
    const onlyFeatured = argLower.includes('--featured') || argLower.includes('-f');
    const list = (onlyFeatured ? projects.filter((p) => p.featured) : projects).slice(0, 10);
    return {
      lines: [
        {
          kind: 'accent',
          text: onlyFeatured
            ? (isTr ? 'Amiral Gemisi Sistemler:' : 'Flagship Systems:')
            : (isTr ? `Projeler (ilk ${list.length} / ${projects.length}):` : `Projects (showing ${list.length} of ${projects.length}):`)
        },
        ...list.map((p) => ({
          kind: 'info',
          text: `  ${p.featured ? '★' : '·'} ${p.id.padEnd(40, ' ')} [${p.category}]`
        }))
      ]
    };
  }

  if (cmd === 'open') {
    if (!argLower) {
      return { lines: [{ kind: 'error', text: isTr ? 'Kullanım: open <overview|projects|resume|articles|contact|proje-id>' : 'Usage: open <overview|projects|resume|articles|contact|project-id>' }] };
    }
    const views = ['overview', 'projects', 'resume', 'articles', 'contact'];
    if (views.includes(argLower)) {
      return {
        action: { type: 'view', value: argLower },
        lines: [{ kind: 'success', text: `-> Navigating to #${argLower}` }]
      };
    }
    const found = projects.find(
      (p) => p.id.toLowerCase() === argLower || p.id.toLowerCase().includes(argLower) || p.title.toLowerCase().includes(argLower)
    );
    if (found) {
      return {
        action: { type: 'project', value: found.id },
        lines: [{ kind: 'success', text: `-> Opening case study: ${found.title}` }]
      };
    }
    return { lines: [{ kind: 'error', text: isTr ? `Hedef bulunamadı: "${arg}"` : `Target not found: "${arg}"` }] };
  }

  if (cmd === 'filter') {
    if (!arg) {
      return { lines: [{ kind: 'error', text: isTr ? 'Kullanım: filter <teknoloji> (örn: filter opencv)' : 'Usage: filter <tech> (e.g. filter opencv)' }] };
    }
    return {
      action: { type: 'filter', value: arg },
      lines: [{ kind: 'success', text: `-> Filtering projects by "${arg}"` }]
    };
  }

  if (cmd === 'lang') {
    if (argLower !== 'tr' && argLower !== 'en') {
      return { lines: [{ kind: 'error', text: 'Usage: lang tr | lang en' }] };
    }
    return {
      action: { type: 'lang', value: argLower },
      lines: [{ kind: 'success', text: `-> Language switched to ${argLower.toUpperCase()}` }]
    };
  }

  if (cmd === 'cv') {
    return {
      action: { type: 'cv' },
      lines: [{ kind: 'success', text: '-> Opening ATS PDF CV preview…' }]
    };
  }

  if (cmd === 'github' || cmd === 'linkedin' || cmd === 'medium') {
    const url = profile[cmd];
    return {
      action: { type: 'external', value: url },
      lines: [{ kind: 'success', text: `-> Launching ${url}` }]
    };
  }

  return {
    lines: [
      {
        kind: 'error',
        text: isTr
          ? `Bilinmeyen komut: "${cmd}". Komut listesi için "help" yazın.`
          : `Command not found: "${cmd}". Type "help" for available commands.`
      }
    ]
  };
}
