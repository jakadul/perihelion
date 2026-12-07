/**
 * Unified keyboard and pointer controller for Flight, Surface Rover, Atlas, and Voyage screens.
 */

export function createInputController(handlers) {
  const keys = {
    up: false,
    down: false,
    left: false,
    right: false,
    drill: false,
    hop: false,
  };

  function onKeyDown(ev) {
    const code = ev.code;
    const key = ev.key.toLowerCase();
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(code)) {
      ev.preventDefault();
    }
    if (code === 'KeyW' || code === 'ArrowUp') {
      keys.up = true;
      keys.hop = true;
    }
    if (code === 'KeyS' || code === 'ArrowDown') keys.down = true;
    if (code === 'KeyA' || code === 'ArrowLeft') keys.left = true;
    if (code === 'KeyD' || code === 'ArrowRight') keys.right = true;
    if (key === 'e') {
      keys.drill = true;
      if (handlers.onInteract) handlers.onInteract();
    }
    if (code === 'Space' && handlers.onScan) handlers.onScan();
    if (key === 'x' && handlers.onJettison) handlers.onJettison();
    if (key === 't' && handlers.onTradeAccept) handlers.onTradeAccept();
    if (key === 'r' && handlers.onTradeRefuse) handlers.onTradeRefuse();
    if (key === 'm' && handlers.onToggleAtlas) handlers.onToggleAtlas();
    if (key === 'l' && handlers.onLaunchOrbit) handlers.onLaunchOrbit();
    if (key === 'h' && handlers.onReturnHome) handlers.onReturnHome();
    if (key === 'u' && handlers.onToggleMute) handlers.onToggleMute();
    if (key === '1' && handlers.onChoice1) handlers.onChoice1();
    if (key === '2' && handlers.onChoice2) handlers.onChoice2();
    if (code === 'Enter' && handlers.onNextExpedition) handlers.onNextExpedition();
  }

  function onKeyUp(ev) {
    const code = ev.code;
    const key = ev.key.toLowerCase();
    if (code === 'KeyW' || code === 'ArrowUp') {
      keys.up = false;
      keys.hop = false;
    }
    if (code === 'KeyS' || code === 'ArrowDown') keys.down = false;
    if (code === 'KeyA' || code === 'ArrowLeft') keys.left = false;
    if (code === 'KeyD' || code === 'ArrowRight') keys.right = false;
    if (key === 'e') keys.drill = false;
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);

  return {
    keys,
    destroy() {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    },
  };
}
