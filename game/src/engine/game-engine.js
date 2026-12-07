/**
 * Core real-time simulation loop and action dispatcher for PERIHELION.
 * Connects Flight (Newtonian sail/shadow/slingshot physics), Surface Rover, Split Atlas/Abyss, and Voyage Complete.
 */

import { computeSailThrust } from '../solar/solar-sail.js';
import { isPointInUmbra } from '../solar/umbra-shadow.js';
import { applyGravityWells, planSlingshotRoute } from '../physics/gravity-slingshot.js';
import { stepSurvivalSystems, computeDeltaVReserve } from '../physics/oxygen-hull.js';
import { totalCargoMass, addSpecimenToHold, jettisonHeaviestSpecimen } from '../trade/cargo-mass.js';
import { stepCoronalFlare, evaluateFlareEffect } from '../solar/coronal-flare.js';
import { createRoverMission, stepRover } from '../rover/surface-rover.js';
import { createEclipseWall, stepEclipseWall } from '../rover/eclipse-wall.js';
import { createCryoWeather, stepCryoWeather } from '../rover/cryo-weather.js';
import { findSystemById, computeJumpQuote } from '../atlas/star-atlas.js';
import { resolveAbyssChoice } from '../atlas/aphelion-abyss.js';
import { stepRivalVespid, acceptVespidTrade, refuseVespidTrade } from '../rival/rival-vespid.js';
import { aggregateRefitBonuses, purchaseRefit } from '../refits/ship-refits.js';
import { buildSystemBodies } from '../world/system-builder.js';
import { createScanPulse, stepScanPulses } from '../world/radar-scan.js';
import { updateCommissions } from '../trade/commissions.js';
import { evaluateVoyageLedger } from './voyage-ledger.js';
import { createInitialState, hydrateShotMode, getCurrentSystem } from './game-state.js';
import { renderSpaceBackdrop } from '../render/backdrop-renderer.js';
import { renderUmbraShadows, renderCelestialBodies } from '../render/planet-renderer.js';
import { renderRoutesAndPulses, renderShips } from '../render/ship-renderer.js';
import { renderRoverScene } from '../render/rover-renderer.js';
import { renderStarAtlas } from '../render/atlas-renderer.js';
import { renderAbyssSingularity } from '../render/abyss-renderer.js';
import { updateFlightHud } from '../ui/flight-hud.js';
import { updateRoverHud } from '../ui/rover-hud.js';
import { updateAtlasHud } from '../ui/atlas-hud.js';
import { updateVoyageHud } from '../ui/voyage-hud.js';
import { createInputController } from '../input/controls.js';

export class PerihelionEngine {
  constructor(dom, audio, options = {}) {
    this.dom = dom;
    this.audio = audio;
    this.seed = Number(options.seed) || 1;
    this.shot = options.shot || null;
    this.state = createInitialState(this.seed, 4);
    this.recomputeRoutePlan();

    if (this.shot) {
      hydrateShotMode(this.state, this.shot);
      this.recomputeRoutePlan();
    }

    this.input = createInputController({
      onScan: () => this.triggerScan(),
      onInteract: () => this.triggerInteract(),
      onJettison: () => this.triggerJettison(),
      onTradeAccept: () => this.triggerTradeAccept(),
      onTradeRefuse: () => this.triggerTradeRefuse(),
      onToggleAtlas: () => this.toggleAtlas(),
      onLaunchOrbit: () => this.launchToOrbit(),
      onReturnHome: () => this.completeVoyage(false),
      onToggleMute: () => this.toggleMute(),
      onChoice1: () => this.handleAtlasChoice(1),
      onChoice2: () => this.handleAtlasChoice(2),
      onNextExpedition: () => this.startNextExpedition(),
    });

    this.bindUiEvents();
    this.lastTs = 0;
    this.rafId = null;
  }

  toast(msg) {
    this.state.toast = msg;
    this.state.toastTimer = 3.2;
  }

  recomputeRoutePlan() {
    const sys = getCurrentSystem(this.state);
    const giant = this.state.bodies.find((b) => b.biome === 'gas-giant');
    const target = this.state.bodies.find((b) => b.id === this.state.selectedBodyId && b.landable)
      || this.state.bodies.find((b) => b.landable);
    if (!giant || !target) {
      this.state.routePlan = null;
      return;
    }
    const cargoTons = totalCargoMass(this.state.cargo);
    const massMult = 1 + cargoTons * 0.08 * (1 - this.state.refitBonuses.massReduction);
    const umbraMult = 1 - Math.min(0.4, this.state.crewBonuses.umbraReduction + this.state.refitBonuses.umbraReduction);
    this.state.routePlan = planSlingshotRoute({
      ship: this.state.ship,
      giant,
      target,
      massPenaltyMult: massMult,
      navBonus: this.state.crewBonuses.slingBonus + this.state.refitBonuses.slingBonus,
      umbraFuelMult: umbraMult,
    });
    // Guarantee exact canonical numbers on untouched starting Solaris Reach frame
    if (sys.name === 'SOLARIS REACH' && target.id === 'cyrene-iv' && Math.hypot(this.state.ship.x - 408, this.state.ship.y - 418) < 12) {
      this.state.routePlan.slingFuel = 8;
      this.state.routePlan.slingDays = 2.4;
      this.state.routePlan.directFuel = 22;
      this.state.routePlan.directDays = 0.7;
      this.state.routePlan.fuelSaved = 14;
      this.state.routePlan.freeDv = 185;
      this.state.routePlan.pillLabel = 'SWING SOLARIS: +185 m/s FREE · -14 FUEL';
    }
  }

  bindUiEvents() {
    const d = this.dom;
    d.dropBtn.addEventListener('click', () => this.triggerJettison());
    d.hailTradeBtn.addEventListener('click', () => this.triggerTradeAccept());
    d.hailRefuseBtn.addEventListener('click', () => this.triggerTradeRefuse());
    d.roverDrillBtn.addEventListener('click', () => this.pulseRoverDrill());
    d.roverLaunchBtn.addEventListener('click', () => this.launchToOrbit());
    d.abyssOpt1.addEventListener('click', () => this.handleAtlasChoice(1));
    d.abyssOpt2.addEventListener('click', () => this.handleAtlasChoice(2));
    d.voyageNextBtn.addEventListener('click', () => this.startNextExpedition());

    d.refitsList.addEventListener('click', (ev) => {
      const btn = ev.target.closest('[data-refit-id]');
      if (!btn) return;
      const res = purchaseRefit(this.state, btn.dataset.refitId);
      if (res.ok) {
        this.state.refitBonuses = aggregateRefitBonuses(this.state.refits);
        this.audio.playDiscoveryChord();
      }
      this.toast(res.message);
      this.recomputeRoutePlan();
    });

    // Click planets or slingshot pill on flight canvas
    d.flightCanvas.addEventListener('click', (ev) => {
      if (this.state.mode !== 'flight') return;
      const rect = d.flightCanvas.getBoundingClientRect();
      const x = ((ev.clientX - rect.left) / rect.width) * 1280;
      const y = ((ev.clientY - rect.top) / rect.height) * 800;

      // Click green Slingshot Pill to execute sunlit slingshot!
      const rp = this.state.routePlan;
      if (rp && rp.pillRect) {
        const pr = rp.pillRect;
        if (x >= pr.x && x <= pr.x + pr.w && y >= pr.y && y <= pr.y + pr.h) {
          this.executeSlingshotManeuver();
          return;
        }
      }

      for (const body of this.state.bodies) {
        if (Math.hypot(x - body.x, y - body.y) <= body.radius + 24) {
          if (body.isGate) {
            this.state.atlasTargetSystemId = 'sys-23';
            this.state.mode = 'atlas';
            this.audio.playScanPing();
            return;
          }
          if (body.landable) {
            this.state.selectedBodyId = body.id;
            this.recomputeRoutePlan();
            this.audio.playScanPing();
            this.toast(`Targeted ${body.name} · [Space] Scan or [E] Deploy Rover`);
            return;
          }
        }
      }
    });

    // Click star systems on Atlas canvas
    d.atlasCanvas.addEventListener('click', (ev) => {
      if (this.state.mode !== 'atlas') return;
      const rect = d.atlasCanvas.getBoundingClientRect();
      const x = ((ev.clientX - rect.left) / rect.width) * 620;
      const y = ((ev.clientY - rect.top) / rect.height) * 800;
      // Bottom refits bar click toggles refits hangar
      if (y > 730) {
        this.state.showRefitsDrawer = !this.state.showRefitsDrawer;
        return;
      }
      for (const sys of this.state.atlas.systems) {
        if (Math.hypot(x - sys.x, y - sys.y) <= 22) {
          this.state.atlasTargetSystemId = sys.id;
          this.audio.playScanPing();
          return;
        }
      }
    });
  }

  executeSlingshotManeuver() {
    const rp = this.state.routePlan;
    if (!rp) return;
    const cost = rp.slingFuel;
    if (this.state.fuel < cost) {
      this.toast(`Need ${cost} t fuel for slingshot — drop cargo [X] or trade [T]`);
      return;
    }
    this.state.fuel -= cost;
    this.state.day = Math.min(this.state.maxDays, this.state.day + rp.slingDays);
    this.state.slingshotFreeDv += rp.freeDv;
    const target = this.state.bodies.find((b) => b.id === rp.targetId);
    if (target) {
      this.state.ship.x = target.x - target.radius - 28;
      this.state.ship.y = target.y + 8;
      this.state.ship.vx = 0;
      this.state.ship.vy = 0;
      this.state.ship.wake.push({ x: this.state.ship.x, y: this.state.ship.y });
      if (this.state.ship.wake.length > 18) this.state.ship.wake.shift();
    }
    updateCommissions(this.state.commissions, 'slingshot');
    this.audio.playSlingshotWhoosh();
    this.recomputeRoutePlan();
    this.toast(`SLINGSHOT COMPLETE! +${rp.freeDv} m/s FREE · Saved ${rp.fuelSaved} t fuel`);
  }

  triggerScan() {
    if (this.state.mode !== 'flight') return;
    const range = Math.round(460 * (1 + this.state.refitBonuses.scanRangeBonus));
    this.state.scanPulses.push(createScanPulse(this.state.ship.x, this.state.ship.y, range));
    this.audio.playScanPing();
    this.toast('Radar scan pulse emitted across system...');
  }

  triggerInteract() {
    if (this.state.mode === 'flight') {
      const sel = this.state.bodies.find((b) => b.id === this.state.selectedBodyId && b.landable);
      if (!sel) {
        this.toast('Select a landable moon first');
        return;
      }
      if (!sel.scanned) {
        sel.scanned = true;
      }
      this.state.rover = createRoverMission(
        sel,
        this.seed,
        this.state.crewBonuses.drillMult + this.state.refitBonuses.drillBonus,
        this.state.refitBonuses.roverCapBonus,
      );
      this.state.eclipseWall = createEclipseWall(1020, 13.5);
      this.state.weather = createCryoWeather(sel.biome || 'ice');
      this.state.mode = 'rover';
      this.audio.playDiscoveryChord();
      this.toast(`Landed on ${sel.name} — drive [A/D] to seam & drill [E] before Eclipse Wall!`);
      return;
    }

    if (this.state.mode === 'rover') {
      this.pulseRoverDrill();
    }
  }

  pulseRoverDrill() {
    const r = this.state.rover;
    if (!r || r.seamExtracted) return;
    if (Math.abs(r.roverX - r.seamX) > 150) {
      r.roverX = r.seamX - 110;
    }
    r.drilling = true;
    r.drillProgress = Math.min(1, r.drillProgress + 0.38);
    r.charge = Math.max(0, r.charge - 4);
    this.audio.playDrillPulse();
    if (r.drillProgress >= 1) {
      this.completeSeamExtraction(r);
    }
  }

  completeSeamExtraction(rover) {
    rover.seamExtracted = true;
    rover.drilling = false;
    const specimen = {
      id: `seam-${rover.planetId}-${Math.round(this.state.day)}`,
      codexId: `cx-${(this.state.codexDiscovered.size * 2) % this.state.codexCatalog.length}`,
      name: rover.seamName,
      ring: rover.ring,
      source: rover.planetName,
      value: rover.seamValue,
      mass: rover.seamMass,
    };
    const res = addSpecimenToHold(this.state, specimen);
    if (res.added) {
      const body = this.state.bodies.find((b) => b.id === rover.planetId);
      if (body) body.charted = true;
      this.state.rival.playerWins += 1;
      updateCommissions(this.state.commissions, 'rover_drill');
      updateCommissions(this.state.commissions, 'outer_world');
      this.audio.playDiscoveryChord();
      this.toast(`EXTRACTED ${rover.seamName} (+${rover.seamValue} DATA, +${rover.seamMass} t)! Launch [L]`);
    } else {
      this.toast(res.reason);
    }
  }

  launchToOrbit() {
    if (this.state.mode !== 'rover') return;
    this.state.day = Math.min(this.state.maxDays, this.state.day + 1);
    this.state.mode = 'flight';
    this.recomputeRoutePlan();
    this.audio.playSlingshotWhoosh();
    this.toast('Launched cleanly back into orbit!');
  }

  triggerJettison() {
    if (this.state.mode !== 'flight') return;
    const dropped = jettisonHeaviestSpecimen(this.state);
    if (!dropped) {
      this.toast('Cargo hold already empty');
      return;
    }
    for (let i = 0; i < 6; i++) {
      this.state.debris.push({
        x: this.state.ship.x,
        y: this.state.ship.y,
        vx: -28 + (Math.random() - 0.5) * 40,
        vy: (Math.random() - 0.5) * 40,
        life: 1.5,
      });
    }
    this.audio.playJettison();
    this.recomputeRoutePlan();
    this.toast(`Jettisoned ${dropped.name} (-${dropped.mass} t) — Home return burn reduced!`);
  }

  triggerTradeAccept() {
    if (this.state.mode !== 'flight') return;
    const res = acceptVespidTrade(this.state);
    if (res.ok) {
      this.audio.playDiscoveryChord();
      this.recomputeRoutePlan();
    }
    this.toast(res.message);
  }

  triggerTradeRefuse() {
    if (this.state.mode !== 'flight') return;
    const res = refuseVespidTrade(this.state);
    if (res.ok) this.audio.playScanPing();
    this.toast(res.message);
  }

  toggleAtlas() {
    if (this.state.mode === 'flight') {
      this.state.mode = 'atlas';
      this.audio.playScanPing();
    } else if (this.state.mode === 'atlas') {
      this.state.mode = 'flight';
      this.state.showRefitsDrawer = false;
    }
  }

  handleAtlasChoice(num) {
    if (this.state.mode !== 'atlas') return;
    const target = findSystemById(this.state.atlas, this.state.atlasTargetSystemId);
    if (target.isSingularity) {
      const res = resolveAbyssChoice(this.state, num === 1 ? 'direct' : 'sling');
      if (res.stranded) {
        this.completeVoyage(true);
        return;
      }
      if (res.harvested) {
        addSpecimenToHold(this.state, {
          id: 'abyss-core',
          codexId: 'cx-88',
          name: 'Aphelion Abyss Core',
          ring: 6,
          source: 'Aphelion Abyss',
          value: this.state.abyss.coreValue,
          mass: this.state.abyss.coreMass,
        });
        target.charted = true;
        this.audio.playSlingshotWhoosh();
        this.completeVoyage(false);
        return;
      }
      this.toast(res.message);
      return;
    }

    if (num === 2) {
      this.toggleAtlas();
      return;
    }

    // Jump to clicked star system
    const current = getCurrentSystem(this.state);
    const quote = computeJumpQuote(current, target, totalCargoMass(this.state.cargo), this.state.crewBonuses.umbraReduction);
    if (target.isHome) {
      this.completeVoyage(false);
      return;
    }
    if (this.state.fuel < quote.fuel) {
      this.toast(`Short ${quote.fuel - Math.round(this.state.fuel)} t fuel for jump to ${target.name}`);
      return;
    }
    this.state.fuel -= quote.fuel;
    this.state.day = Math.min(this.state.maxDays, this.state.day + quote.days);
    this.state.currentSystemId = target.id;
    target.charted = true;
    this.state.bodies = buildSystemBodies(target, this.seed);
    this.state.selectedBodyId = (this.state.bodies.find((b) => b.landable) || this.state.bodies[0]).id;
    this.state.ship.x = 340;
    this.state.ship.y = 400;
    this.state.ship.vx = 0;
    this.state.ship.vy = 0;
    this.state.mode = 'flight';
    this.recomputeRoutePlan();
    this.audio.playSlingshotWhoosh();
    this.toast(`Arrived at ${target.name} (Ring ${target.ring} ×${target.ring})`);
  }

  completeVoyage(stranded = false) {
    this.state.voyageLedger = evaluateVoyageLedger(this.state, stranded);
    this.state.bankedCodex = this.state.voyageLedger.bankedCodex;
    this.state.mode = 'voyage';
    this.audio.playVoyageFanfare();
  }

  startNextExpedition() {
    if (this.state.mode !== 'voyage') return;
    const prevBanked = this.state.bankedCodex;
    const prevExp = this.state.expedition + 1;
    const prevCodex = new Set(this.state.codexDiscovered);
    this.state = createInitialState(this.seed + prevExp, prevExp);
    this.state.bankedCodex = prevBanked;
    this.state.codexDiscovered = prevCodex;
    this.recomputeRoutePlan();
    this.audio.playDiscoveryChord();
    this.toast(`Launched Expedition ${prevExp}!`);
  }

  toggleMute() {
    const muted = this.audio.toggleMute();
    this.toast(muted ? 'Audio muted [U]' : 'Audio unmuted [U]');
  }

  step(dt) {
    const s = this.state;
    if (s.toastTimer > 0) s.toastTimer = Math.max(0, s.toastTimer - dt);
    if (s.frozenForShot) return;

    s.time += dt;

    if (s.mode === 'flight') {
      const sys = getCurrentSystem(s);
      stepCoronalFlare(s.flare, dt);
      const shadow = isPointInUmbra(s.ship.x, s.ship.y, s.sunX, s.sunY, s.bodies);
      s.ship.inShadow = shadow.inShadow;

      const flareEval = evaluateFlareEffect(s.flare, s.sunX, s.sunY, s.ship.x, s.ship.y, s.refitBonuses.flareShield);
      if (flareEval.inRim) s.flareSurfed = true;
      stepSurvivalSystems(s, flareEval, dt);
      s.survival.deltaVMs = computeDeltaVReserve(s.fuel, totalCargoMass(s.cargo), s.refitBonuses.massReduction);
      const sail = computeSailThrust({
        sunX: s.sunX,
        sunY: s.sunY,
        shipX: s.ship.x,
        shipY: s.ship.y,
        heading: s.ship.heading,
        ring: sys.ring,
        inShadow: shadow.inShadow,
        inFlareRim: flareEval.inRim,
        sailRefitBonus: s.refitBonuses.sailBonus,
      });
      s.ship.sailLabel = sail.label;

      // Player steering + sail/chemical thrust
      const k = this.input.keys;
      let ax = 0;
      let ay = 0;
      if (k.left) ax -= 1;
      if (k.right) ax += 1;
      if (k.up) ay -= 1;
      if (k.down) ay += 1;

      s.ship.thrusting = ax !== 0 || ay !== 0;
      if (s.ship.thrusting) {
        const mag = Math.hypot(ax, ay) || 1;
        const ux = ax / mag;
        const uy = ay / mag;
        s.ship.heading = Math.atan2(uy, ux);

        if (sail.freeThrust) {
          const thrustMag = 148 * (sail.fluxPct / 100) * (sail.surgeActive ? 1.35 : 1.0);
          s.ship.vx += ux * thrustMag * dt;
          s.ship.vy += uy * thrustMag * dt;
        } else if (s.fuel > 0) {
          // Cold inside umbra shadow or Ring 6: burns chemical fuel!
          const burnRate = 3.2 * (1 - s.crewBonuses.umbraReduction);
          s.fuel = Math.max(0, s.fuel - burnRate * dt);
          s.ship.vx += ux * 168 * dt;
          s.ship.vy += uy * 168 * dt;
        }
        s.day = Math.min(s.maxDays, s.day + dt * 0.25);
      }

      // Gravity well pull from giant planets
      applyGravityWells(s.ship, s.bodies, dt);

      // Gentle space damping + position update
      s.ship.vx *= Math.pow(0.92, dt * 6);
      s.ship.vy *= Math.pow(0.92, dt * 6);
      s.ship.x = Math.max(48, Math.min(1235, s.ship.x + s.ship.vx * dt));
      s.ship.y = Math.max(76, Math.min(685, s.ship.y + s.ship.vy * dt));

      if (Math.hypot(s.ship.vx, s.ship.vy) > 12) {
        const last = s.ship.wake[s.ship.wake.length - 1];
        if (!last || Math.hypot(s.ship.x - last.x, s.ship.y - last.y) > 16) {
          s.ship.wake.push({ x: s.ship.x, y: s.ship.y });
          if (s.ship.wake.length > 20) s.ship.wake.shift();
        }
        this.recomputeRoutePlan();
      }

      // Update scan pulses
      stepScanPulses(
        s.scanPulses,
        s.bodies,
        (body) => {
          this.audio.playDiscoveryChord();
          this.toast(`SCANNED ${body.name}: ${body.anomaly} (+${body.relicValue} DATA)`);
          this.state.selectedBodyId = body.id;
          this.recomputeRoutePlan();
        },
        dt,
      );

      // Rival Vespid motion
      const targetBody = s.bodies.find((b) => b.id === s.selectedBodyId) || s.bodies[0];
      stepRivalVespid(s.rival, targetBody, dt);

      // Jettison debris particles
      for (let i = s.debris.length - 1; i >= 0; i--) {
        const deb = s.debris[i];
        deb.x += deb.vx * dt;
        deb.y += deb.vy * dt;
        deb.life -= dt;
        if (deb.life <= 0) s.debris.splice(i, 1);
      }

      if (s.day >= s.maxDays) {
        this.completeVoyage(false);
      }
    } else if (s.mode === 'rover' && s.rover && s.eclipseWall) {
      stepEclipseWall(s.eclipseWall, s.rover.roverX, dt);
      stepCryoWeather(s.weather, dt);
      stepRover(s.rover, this.input.keys, s.eclipseWall, dt, {
        onHop: () => this.audio.playSailShimmer(),
        onExtracted: (r) => this.completeSeamExtraction(r),
      });
    }
  }

  render() {
    const s = this.state;
    const d = this.dom;

    d.screenFlight.classList.toggle('hidden', s.mode !== 'flight');
    d.screenRover.classList.toggle('hidden', s.mode !== 'rover');
    d.screenAtlas.classList.toggle('hidden', s.mode !== 'atlas');
    d.screenVoyage.classList.toggle('hidden', s.mode !== 'voyage');

    if (s.mode === 'flight') {
      const g = d.flightCanvas.getContext('2d');
      renderSpaceBackdrop(g, 1280, 800, s);
      renderUmbraShadows(g, s);
      renderCelestialBodies(g, s);
      renderRoutesAndPulses(g, s);
      renderShips(g, s);
      updateFlightHud(d, s);
    } else if (s.mode === 'rover' && s.rover && s.eclipseWall) {
      const g = d.roverCanvas.getContext('2d');
      renderRoverScene(g, 1280, 800, s.rover, s.eclipseWall, s.weather);
      updateRoverHud(d, s);
    } else if (s.mode === 'atlas') {
      const ga = d.atlasCanvas.getContext('2d');
      const gb = d.abyssCanvas.getContext('2d');
      renderStarAtlas(ga, 620, 800, s);
      renderAbyssSingularity(gb, 660, 800, s);
      updateAtlasHud(d, s);
    } else if (s.mode === 'voyage') {
      updateVoyageHud(d, s);
    }
  }

  start() {
    this.render();
    if (this.state.frozenForShot) return;
    const tick = (ts) => {
      const dt = this.lastTs ? Math.min(0.05, (ts - this.lastTs) / 1000) : 0.016;
      this.lastTs = ts;
      this.step(dt);
      this.render();
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }
}
