import { audioEngine } from '../audio/audioEngine.js';
import { storage } from '../state/storage.js';
import { ICONS } from './icons.js';

export function openSettingsModal(modalRoot, { onSettingsChanged }) {
  const render = () => {
    const s = storage.getSettings();
    const volPct = Math.round(s.volume * 100);

    modalRoot.innerHTML = `
      <div class="modal-card">
        <div class="modal-header">
          <h2 id="settings-title">Ayarlar</h2>
          <button id="btn-close-modal" class="icon-btn" aria-label="Kapat">${ICONS.clear}</button>
        </div>

        <div class="setting-group">
          <label>Nota Gösterimi</label>
          <div class="segmented" data-setting="notation">
            <button data-val="solfege" class="${s.notation === 'solfege' ? 'active' : ''}">Do-Re-Mi</button>
            <button data-val="letter" class="${s.notation === 'letter' ? 'active' : ''}">C-D-E</button>
            <button data-val="both" class="${s.notation === 'both' ? 'active' : ''}">İkisi</button>
          </div>
        </div>

        <div class="setting-group">
          <label>Melodi Hızı (Tempo)</label>
          <div class="segmented" data-setting="tempo">
            <button data-val="slow" class="${s.tempo === 'slow' ? 'active' : ''}">Yavaş</button>
            <button data-val="normal" class="${s.tempo === 'normal' ? 'active' : ''}">Normal</button>
            <button data-val="fast" class="${s.tempo === 'fast' ? 'active' : ''}">Hızlı</button>
          </div>
        </div>

        <div class="setting-group">
          <label for="volume-slider">Ses Seviyesi (%${volPct})</label>
          <div class="range-row">
            ${ICONS.speaker}
            <input id="volume-slider" type="range" min="0" max="100" value="${volPct}" />
          </div>
        </div>

        <label class="toggle-row">
          <span>Enstrüman üzerinde nota isimlerini göster</span>
          <input id="toggle-labels" class="ios-switch" type="checkbox" ${s.showLabels ? 'checked' : ''} />
        </label>

        <label class="toggle-row">
          <span>Tüm bölümlerin kilidini aç</span>
          <input id="toggle-unlock" class="ios-switch" type="checkbox" ${s.unlockAllChapters ? 'checked' : ''} />
        </label>

        <div class="modal-footer">
          <button id="btn-reset-save" class="btn btn-ghost" style="color:var(--danger);">İlerlemeyi Sıfırla</button>
          <button id="btn-done-modal" class="btn btn-primary">Tamam</button>
        </div>
      </div>
    `;

    const close = () => {
      modalRoot.classList.add('hidden');
      modalRoot.innerHTML = '';
    };

    modalRoot.querySelector('#btn-close-modal').addEventListener('click', close);
    modalRoot.querySelector('#btn-done-modal').addEventListener('click', close);

    modalRoot.querySelectorAll('.segmented').forEach((group) => {
      const key = group.dataset.setting;
      group.querySelectorAll('button').forEach((btn) => {
        btn.addEventListener('click', () => {
          storage.updateSettings({ [key]: btn.dataset.val });
          onSettingsChanged();
          render();
        });
      });
    });

    const slider = modalRoot.querySelector('#volume-slider');
    slider.addEventListener('input', () => {
      const vol = Number(slider.value) / 100;
      audioEngine.setVolume(vol);
      storage.updateSettings({ volume: vol });
      modalRoot.querySelector('label[for="volume-slider"]').textContent = `Ses Seviyesi (%${slider.value})`;
    });

    modalRoot.querySelector('#toggle-labels').addEventListener('change', (e) => {
      storage.updateSettings({ showLabels: e.target.checked });
      onSettingsChanged();
    });

    modalRoot.querySelector('#toggle-unlock').addEventListener('change', (e) => {
      storage.updateSettings({ unlockAllChapters: e.target.checked });
      onSettingsChanged();
    });

    modalRoot.querySelector('#btn-reset-save').addEventListener('click', () => {
      storage.resetProgress();
      onSettingsChanged();
      close();
    });
  };

  modalRoot.classList.remove('hidden');
  modalRoot.onclick = (e) => {
    if (e.target === modalRoot) {
      modalRoot.classList.add('hidden');
      modalRoot.innerHTML = '';
    }
  };
  render();
}
