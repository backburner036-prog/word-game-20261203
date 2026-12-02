// Kata Nusantara — keyboard + klik: huruf, Enter, Backspace, Shift+H, R, Spasi.
import { buyHint, pickLetter, startGame, submitAnswer, unpickLast } from './state.js';

export function attachInput(canvas, state, audio, layoutRef) {
  function scalePoint(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (clientX - rect.left) * (1280 / rect.width),
      y: (clientY - rect.top) * (720 / rect.height),
    };
  }
  function inside(p, r) {
    return p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
  }

  function typeLetter(ch) {
    if (state.screen !== 'play') return;
    const idx = state.scrambled.findIndex(
      (letter, i) => letter === ch && !state.picked.includes(i),
    );
    if (idx !== -1 && pickLetter(state, idx)) audio.pick();
  }

  canvas.addEventListener('click', (event) => {
    audio.unlock();
    const p = scalePoint(event.clientX, event.clientY);
    const layout = layoutRef.current;
    if (state.screen === 'start') {
      if (inside(p, layout.startButton)) { audio.click(); startGame(state); }
      return;
    }
    if (state.screen === 'over') {
      audio.click();
      startGame(state);
      return;
    }
    if (inside(p, layout.hintButton)) {
      if (buyHint(state)) audio.hint();
      return;
    }
    for (const tile of layout.tiles) {
      if (inside(p, tile) && pickLetter(state, tile.index)) { audio.pick(); return; }
    }
    for (const slot of layout.slots) {
      if (inside(p, slot) && unpickLast(state)) { audio.unpick(); return; }
    }
  });

  window.addEventListener('keydown', (event) => {
    const key = event.key;
    if (key === ' ' || key === 'Enter') {
      if (state.screen === 'start') {
        event.preventDefault();
        audio.unlock();
        audio.click();
        startGame(state);
        return;
      }
      if (state.screen === 'over' && key === 'Enter') {
        audio.click();
        startGame(state);
        return;
      }
    }
    if (state.screen === 'play') {
      // Shift+H = petunjuk; H/h tanpa Shift tetap tebakan huruf normal.
      if ((key === 'h' || key === 'H') && event.shiftKey) {
        if (buyHint(state)) audio.hint();
      } else if (/^[a-zA-Z]$/.test(key)) {
        typeLetter(key.toUpperCase());
      } else if (key === 'Backspace') {
        if (unpickLast(state)) audio.unpick();
      } else if (key === 'Enter') {
        const result = submitAnswer(state);
        if (result === 'correct') audio.correct();
        else if (result === 'wrong') audio.wrong();
        else if (result === 'short') audio.tick();
      }
    } else if (state.screen === 'over' && (key === 'r' || key === 'R')) {
      audio.click();
      startGame(state);
    }
    if (key === 'm' || key === 'M') audio.toggleMute();
  });
}
