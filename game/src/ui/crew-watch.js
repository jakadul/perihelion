/**
 * Renders the horizontal Bridge Crew Watch strip with handcrafted inline SVG helmet portraits,
 * active role modifiers (slingshot Δv, rover drill yield, umbra fuel & air rationing), and morale pips.
 */

function helmetSvg(accent, visor) {
  return `<svg class="crew-av" viewBox="0 0 36 36" aria-hidden="true">
    <rect x="1" y="1" width="34" height="34" rx="7" fill="#0B1328" stroke="${accent}" stroke-width="2"/>
    <circle cx="18" cy="16" r="9.5" fill="#F6EFE0" stroke="${accent}" stroke-width="1.6"/>
    <rect x="11.5" y="11.5" width="13" height="7.5" rx="3.5" fill="${visor}"/>
    <path d="M13.5 13.5 L17 13.5" stroke="#FFFFFF" stroke-width="1.6" stroke-linecap="round" opacity="0.85"/>
    <path d="M8.5 31 C10 24.5 26 24.5 27.5 31 Z" fill="${accent}"/>
  </svg>`;
}

export function renderBridgeCrewRail(container, crew) {
  if (!container) return;
  const visors = { sora: '#F59E0B', kai: '#2DD4BF', mira: '#A855F7' };
  container.innerHTML = crew
    .map((c) => {
      const accent = c.color || '#F4B942';
      const visor = visors[c.id] || '#4DE2D1';
      const dots = '●'.repeat(c.morale || 3);
      return `<div class="crew-slot">
        ${helmetSvg(accent, visor)}
        <div class="crew-meta">
          <div class="cm-top"><b>${c.name}</b><span class="cm-role">${c.role}</span><span class="cm-dots">${dots}</span></div>
          <div class="cm-sub"><span class="cm-bon">${c.bonusText}</span> &middot; <em>${c.action}</em></div>
        </div>
      </div>`;
    })
    .join('');
}
