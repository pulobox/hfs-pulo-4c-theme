/**
 * ============================================================================
 * PULO THEME FOR HFS 3 — 青霧 琥珀 海藍 冷灰 璃窗介面 Pulo 4c Theme
 * 統籌構思・UI 體驗規劃・提示詞工程：Pulo (pulobox)
 * 全新架構操刀・智慧核心與介面精雕：Google Gemini
 * ============================================================================
 */

/* ============================================================================
 * 一、共同核心區（跨裝置共用：卡片槽位、對話框避讓與鎖背、統計、通知、雜訊）
 * ============================================================================ */
(() => {
  if (window.__puloBaseEngineInit) return;
  window.__puloBaseEngineInit = true;

  /* ===== 1.1 磁磚槽位整理器（reconcileTileCards） ===== */
  const processedTileCards = new WeakSet();

  function ensureCardSlot(parent, className, insertBeforeEl = null) {
    let slot = parent.querySelector(`:scope > .${className}`);
    if (!slot) {
      slot = document.createElement('div');
      slot.className = className;
      if (insertBeforeEl) {
        parent.insertBefore(slot, insertBeforeEl);
      } else {
        parent.appendChild(slot);
      }
    }
    return slot;
  }

  function flattenInlineContents(container) {
    container.querySelectorAll(':scope > span[style*="display: contents"]').forEach((span) => {
      while (span.firstChild) {
        container.insertBefore(span.firstChild, span);
      }
      span.remove();
    });
  }

  function reconcileSingleCard(li) {
    if (!li || li.nodeType !== 1 || processedTileCards.has(li)) return;

    const linkWrapper = li.querySelector(':scope > .link-wrapper');
    const anchor = linkWrapper ? linkWrapper.querySelector('a') : null;
    if (!linkWrapper || !anchor) return;

    flattenInlineContents(li);
    flattenInlineContents(linkWrapper);

    const metaPanel =
      li.querySelector(':scope > .entry-panel') ||
      linkWrapper.querySelector('.entry-panel');

    const strayTags = Array.from(li.children).filter((child) => {
      if (child === linkWrapper || child === metaPanel) return false;
      if (child.matches('input[type="checkbox"]')) return false;
      if (child.classList.contains('pulo-card-tags')) return false;
      return true;
    });

    if (strayTags.length > 0) {
      const tagSlot = ensureCardSlot(linkWrapper, 'pulo-card-tags', null);
      strayTags.forEach((tag) => tagSlot.appendChild(tag));
    }

    const commentEl =
      li.querySelector(':scope > .entry-comment') ||
      linkWrapper.querySelector('.entry-comment') ||
      (metaPanel ? metaPanel.querySelector('.entry-comment') : null);

    if (metaPanel && commentEl && commentEl.parentElement !== metaPanel) {
      metaPanel.appendChild(commentEl);
    }

    const checkbox = li.querySelector(':scope > input[type="checkbox"]');
    if (checkbox) {
      checkbox.classList.add('pulo-card-select', 'entry-checkbox');
      checkbox.style.flex = '0 0 auto';
      checkbox.style.width = '.8em';
      checkbox.style.height = '.8em';
      checkbox.style.minWidth = '.8em';
      checkbox.style.maxWidth = '.8em';
      checkbox.style.boxSizing = 'border-box';
      if (li.firstElementChild !== checkbox) {
        li.insertBefore(checkbox, li.firstElementChild);
      }
    }

    li.dataset.puloCardReady = '1';
    processedTileCards.add(li);
  }

  function reconcileTileCards(root = document) {
    if (!root || !root.querySelectorAll) return;
    root.querySelectorAll('ul.dir > li').forEach(reconcileSingleCard);
  }

  /* ===== 1.2 多層對話框避讓＋開啟時鎖定背景捲動 ===== */
  const puloDialogState = {
    coveredClass: 'pulo-dialog-covered',
    lockClass: 'pulo-dialog-open',
    restoreDelayMs: 300,
    timerId: 0,
    pendingLayer: null,
    savedScrollY: 0,
    isLocked: false,

    clearPending() {
      if (this.timerId) {
        clearTimeout(this.timerId);
        this.timerId = 0;
      }
      this.pendingLayer = null;
    },

    setBackgroundLock(shouldLock) {
      const html = document.documentElement;
      const body = document.body;
      if (!html || !body) return;

      if (shouldLock && !this.isLocked) {
        this.savedScrollY = window.scrollY || window.pageYOffset || 0;
        this.isLocked = true;
        html.classList.add(this.lockClass);
        body.classList.add(this.lockClass);
        body.style.position = 'fixed';
        body.style.top = `-${this.savedScrollY}px`;
        body.style.left = '0';
        body.style.right = '0';
        body.style.width = '100%';
      } else if (!shouldLock && this.isLocked) {
        const restoreY = this.savedScrollY;
        this.isLocked = false;
        this.savedScrollY = 0;
        html.classList.remove(this.lockClass);
        body.classList.remove(this.lockClass);
        body.style.position = '';
        body.style.top = '';
        body.style.left = '';
        body.style.right = '';
        body.style.width = '';
        window.scrollTo(0, restoreY);
      }
    },

    updateStack() {
      const backdropList = Array.from(document.querySelectorAll('.dialog-backdrop'));
      if (backdropList.length === 0) {
        this.clearPending();
        this.setBackgroundLock(false);
        return;
      }

      this.setBackgroundLock(true);
      const activeTop = backdropList[backdropList.length - 1];

      const activeEl = document.activeElement;
      if (activeEl && activeEl !== document.body && !activeTop.contains(activeEl)) {
        if (typeof activeEl.blur === 'function') {
          activeEl.blur();
        }
      }

      backdropList.forEach((backdrop) => {
        backdrop.style.setProperty('position', 'fixed', 'important');
        backdrop.style.setProperty('inset', '0', 'important');
        backdrop.style.setProperty('display', 'flex', 'important');
        backdrop.style.setProperty('align-items', 'center', 'important');
        backdrop.style.setProperty('justify-content', 'center', 'important');
        backdrop.style.setProperty('z-index', '2147483647', 'important');

        const dlg = backdrop.querySelector('.dialog');
        if (dlg) {
          const isDesktopOptions =
            window.innerWidth > 720 &&
            backdrop.classList.contains('options-dialog');
          const dlgMaxHeight = isDesktopOptions ? 'min(82dvh, 520px)' : 'calc(100dvh - 32px)';

          dlg.style.setProperty('position', 'relative', 'important');
          dlg.style.setProperty('top', 'auto', 'important');
          dlg.style.setProperty('bottom', 'auto', 'important');
          dlg.style.setProperty('left', 'auto', 'important');
          dlg.style.setProperty('right', 'auto', 'important');
          dlg.style.setProperty('transform', 'none', 'important');
          const isFileDialog = backdrop.classList.contains('file-dialog');
          dlg.style.setProperty('max-height', dlgMaxHeight, 'important');
          dlg.style.setProperty('overflow-x', isFileDialog ? 'visible' : 'auto', 'important');
          dlg.style.setProperty('overflow-y', 'auto', 'important');
          dlg.style.setProperty('z-index', '2147483647', 'important');
        }

        if (!backdrop.classList.contains('file-dialog')) return;

        if (backdrop !== activeTop) {
          backdrop.classList.add(this.coveredClass);
          if (this.pendingLayer === backdrop) {
            this.clearPending();
          }
          return;
        }

        if (backdrop.classList.contains(this.coveredClass) && this.pendingLayer !== backdrop) {
          this.pendingLayer = backdrop;
          this.timerId = window.setTimeout(() => {
            this.timerId = 0;
            const target = this.pendingLayer;
            this.pendingLayer = null;
            if (!target || !target.isConnected) return;
            const currentTops = Array.from(document.querySelectorAll('.dialog-backdrop'));
            if (currentTops[currentTops.length - 1] === target) {
              target.classList.remove(this.coveredClass);
            }
          }, this.restoreDelayMs);
        }
      });
    }
  };

  window.__puloDialogState = puloDialogState;

  /* ===== 1.3 可見列表區 Spinner 置中器 ===== */
  function centerSpinnerInVisibleList() {
    const spinnerEl = document.querySelector('ul.dir > .spinner');
    if (!spinnerEl) return;

    const listContainer = spinnerEl.closest('.list-wrapper');
    const box = listContainer ? listContainer.getBoundingClientRect() : null;

    const visibleTop = Math.max(0, box ? box.top : 0);
    const visibleBottom = Math.min(window.innerHeight, box ? box.bottom : window.innerHeight);
    const visibleLeft = Math.max(0, box ? box.left : 0);
    const visibleRight = Math.min(window.innerWidth, box ? box.right : window.innerWidth);

    const computed = getComputedStyle(spinnerEl);
    const spinnerWidth = parseFloat(computed.width) || 0;
    const spinnerHeight = parseFloat(computed.height) || 0;

    spinnerEl.style.position = 'fixed';
    spinnerEl.style.inset = 'auto';
    spinnerEl.style.left = ((visibleLeft + visibleRight) / 2) + 'px';
    spinnerEl.style.top = ((visibleTop + visibleBottom) / 2) + 'px';
    spinnerEl.style.margin = '0';
    spinnerEl.style.marginLeft = (-spinnerWidth / 2) + 'px';
    spinnerEl.style.marginTop = (-spinnerHeight / 2) + 'px';
  }

  /* ===== 1.4 雜訊／多餘搜尋框／橫線清理 ===== */
  function isInsideClipboardArea(el) {
    if (!el || !el.closest) return false;
    if (el.closest('[class*="clipboard"], [class*="Clipboard"], #clipBar, [id*="clip"]')) {
      return true;
    }
    const text = (el.parentElement && el.parentElement.textContent) || '';
    return /剪貼簿|返回來源資料夾|取消剪貼簿/.test(text);
  }

  function hideExtraSearchInputs(root = document) {
    if (!root || !root.querySelectorAll) return;
    root.querySelectorAll('input[type="search"]').forEach((el) => {
      if (isInsideClipboardArea(el) || el.closest('#filter-bar, .filter-bar')) return;
      const ph = (el.getAttribute('placeholder') || '').trim();
      if (/篩選/.test(ph)) return;
      el.style.setProperty('display', 'none', 'important');
    });
  }

  function cleanHorizontalLines() {
    document.querySelectorAll('hr').forEach((hr) => {
      if (!hr.closest('.dialog')) {
        hr.style.setProperty('display', 'none', 'important');
      }
    });

    document.querySelectorAll('.list-wrapper, ul.dir, #filter-bar').forEach((el) => {
      const cs = getComputedStyle(el);
      if (cs.borderBottomWidth && cs.borderBottomWidth !== '0px') {
        el.style.setProperty('border-bottom', 'none', 'important');
      }
    });
  }

  function stripHorizontalHairlines() {
    const vw = window.innerWidth || document.documentElement.clientWidth || 0;
    const vh = window.innerHeight || document.documentElement.clientHeight || 0;
    if (!vw || !vh) return;

    const selector = '#root, #root > div, .list-wrapper, .list-wrapper > div, #filter-bar, ul.dir, .bottom-bar-stack-positioner';
    for (const el of document.querySelectorAll(selector)) {
      if (
        !el.isConnected ||
        el.dataset.puloHairlineCleaned === '1' ||
        el.closest('#menu-bar, header, .dialog, .file-dialog, ul.dir li')
      ) {
        continue;
      }

      const cs = getComputedStyle(el);
      let touched = false;

      if (cs.borderTopWidth !== '0px') {
        el.style.setProperty('border-top', 'none', 'important');
        touched = true;
      }
      if (cs.borderBottomWidth !== '0px') {
        el.style.setProperty('border-bottom', 'none', 'important');
        touched = true;
      }
      if (cs.boxShadow !== 'none') {
        el.style.setProperty('box-shadow', 'none', 'important');
        touched = true;
      }

      const rect = el.getBoundingClientRect();
      const isWideThinBar = rect.height > 0 && rect.height <= 8 && rect.width > vw * 0.4;
      if (isWideThinBar && el.children.length === 0 && !(el.textContent || '').trim()) {
        el.style.setProperty('display', 'none', 'important');
        touched = true;
      } else if (isWideThinBar && rect.width > vw * 0.45 && rect.top > 80 && rect.bottom < vh - 30) {
        el.style.setProperty('border', 'none', 'important');
        el.style.setProperty('box-shadow', 'none', 'important');
        el.style.setProperty('background', 'transparent', 'important');
        el.style.setProperty('height', '0px', 'important');
        el.style.setProperty('min-height', '0px', 'important');
        el.style.setProperty('overflow', 'hidden', 'important');
        touched = true;
      }

      if (touched) {
        el.dataset.puloHairlineCleaned = '1';
      }
    }
  }

  /* ===== 1.5 統計資訊靠右與統一為「目錄數, 檔案數, 容量」 ===== */
  function reorderStatsText(text) {
    if (!text || typeof text !== 'string') return text;
    const folderMatch = text.match(/[\d,]+\s*(?:個?資料夾|個?目錄|folders?|directories?)/i);
    const fileMatch = text.match(/[\d,]+\s*(?:個?檔案|個?文件|files?)/i);
    const sizeMatch = text.match(/(?:^|[\s,，])([\d,]+(?:\.\d+)?\s*(?:[KMGT]i?B|bytes?))\b/i);

    if (folderMatch && fileMatch) {
      const parts = [folderMatch[0].trim(), fileMatch[0].trim()];
      if (sizeMatch) parts.push(sizeMatch[1].trim());
      return parts.join(', ');
    }
    return text;
  }

  function syncHeaderStats() {
    const header = document.querySelector('header');
    const stats = document.getElementById('folder-stats');
    if (!stats) return;

    stats.classList.add('pulo-stats-right');

    if (header && stats.parentElement !== header) {
      header.appendChild(stats);
    }

    const walker = document.createTreeWalker(stats, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      const raw = node.nodeValue;
      const reordered = reorderStatsText(raw);
      if (reordered && reordered !== raw) {
        node.nodeValue = reordered;
      }
    }
  }

  /* ===== 1.6 自訂資料夾圖示重複清理 ===== */
  function cleanupDuplicateFolderIcons(root = document) {
    if (!root || !root.querySelectorAll) return;
    root.querySelectorAll('ul.dir li .link-wrapper a').forEach((anchor) => {
      const customIcons = Array.from(anchor.querySelectorAll('img.pulo-custom-folder-icon'));
      if (customIcons.length === 0) return;
      customIcons.slice(1).forEach((el) => el.remove());
      anchor.querySelectorAll('.icon:not(.pulo-custom-folder-icon), img:not(.pulo-custom-folder-icon)').forEach((other) => {
        other.remove();
      });
    });
  }

/* ===== 1.7 媒體縮圖標記（對齊 thumbnails 與 file-icons，不搶外掛節點） ===== */
  function markMediaThumbs(root = document) {
    if (!root || !root.querySelectorAll) return;

    root.querySelectorAll('ul.dir > li').forEach((li) => {
      const isFolder =
        li.classList.contains('is-folder') ||
        Boolean(li.querySelector('.folder-icon, .pulo-custom-folder-icon'));
      const imgs = isFolder
        ? []
        : Array.from(li.querySelectorAll('.link-wrapper img')).filter((img) => {
            if (img.classList.contains('pulo-custom-folder-icon')) return false;
            if (img.closest('.entry-panel') || img.closest('.popup-menu-button')) return false;
            return true;
          });

      imgs.forEach((img) => {
        const src = (img.currentSrc || img.getAttribute('src') || '').toLowerCase();
        const cls = (img.className || '').toLowerCase();
        const isThumbnail =
          /thumbnail|thumb|preview|get-thumbnail|media-thumb/.test(src) ||
          /thumbnail|thumb/.test(cls);
        const isFileIcon =
          !isThumbnail &&
          (/file-icons|icon-pack|sprite/.test(cls) ||
            /file-icons|icons?\//.test(src) ||
            (img.classList.contains('icon') && !img.closest('[data-thumb]')));

        img.classList.toggle('pulo-file-icon-thumb', isFileIcon);
        img.classList.toggle('pulo-media-thumb', isThumbnail);
        li.classList.toggle('pulo-has-media-thumb', isThumbnail);
      });
    });
  }

  /* ===== 1.8 共同排程器與統一入口 ===== */
  window.__puloCleanupDuplicateFolderIcons = cleanupDuplicateFolderIcons;

  const puloMaintenanceScheduler = {
    rafQueued: false,
    running: false,
    observing: false,
    lastRunAt: 0,
    minIntervalMs: 180,
    timerId: 0,
    hooks: [],

    registerHook(fn) {
      if (typeof fn === 'function' && !this.hooks.includes(fn)) {
        this.hooks.push(fn);
      }
    },

    runAll() {
      if (this.running) return;
      this.running = true;
      this.lastRunAt = performance.now();
      try {
        reconcileTileCards();
        puloDialogState.updateStack();
        centerSpinnerInVisibleList();
        hideExtraSearchInputs();
        cleanHorizontalLines();
        stripHorizontalHairlines();
        syncHeaderStats();
        cleanupDuplicateFolderIcons();
        markMediaThumbs();
        for (let i = 0; i < this.hooks.length; i++) {
          try {
            this.hooks[i]();
          } catch (err) {
            console.error('[pulo scheduler hook error]', err);
          }
        }
      } finally {
        this.running = false;
        this.lastRunAt = performance.now();
      }
    },

    scheduleRun() {
      if (this.running) return;
      const now = performance.now();
      const elapsed = now - this.lastRunAt;

      if (elapsed < this.minIntervalMs) {
        if (!this.timerId) {
          this.timerId = window.setTimeout(() => {
            this.timerId = 0;
            this.scheduleRun();
          }, Math.ceil(this.minIntervalMs - elapsed));
        }
        return;
      }

      if (this.rafQueued) return;
      this.rafQueued = true;
      requestAnimationFrame(() => {
        this.rafQueued = false;
        this.runAll();
      });
    },

    mountObserver() {
      if (this.observing || !document.body) return;
      this.observing = true;
      const observer = new MutationObserver((mutations) => {
        if (this.running) return;
        const hasExternalChange = mutations.some((m) => {
          if (m.type === 'childList' || m.type === 'characterData') return true;
          if (m.type === 'attributes') {
            const t = m.target;
            if (!t) return false;
            if (t.id === 'filter-bar' || t.id === 'menu-bar') return false;
            if (t.hasAttribute && t.hasAttribute('data-pulo-clipboard-card')) return false;
            return true;
          }
          return false;
        });
        if (hasExternalChange) this.scheduleRun();
      });
      observer.observe(document.body, {
        childList: true,
        subtree: true,
        characterData: true,
        attributes: true,
        attributeFilter: ['class', 'style']
      });
    }
  };

  window.__puloScheduler = puloMaintenanceScheduler;

  function releaseButtonFocusBeforeAriaHidden(e) {
    const el = e.target && e.target.closest ? e.target.closest('#delete-button, .dialog-trigger, [aria-haspopup="dialog"]') : null;
    if (!el) return;
    if (e.type === 'click') {
      queueMicrotask(() => {
        if (document.activeElement === el && typeof el.blur === 'function') {
          el.blur();
        }
      });
    }
  }

  document.addEventListener('click', releaseButtonFocusBeforeAriaHidden, true);

  document.addEventListener(
    'pointerdown',
    (e) => {
      const el = e.target && e.target.closest ? e.target.closest('#delete-button') : null;
      if (!el) return;
      if (typeof el.blur === 'function') {
        el.blur();
      }
    },
    true
  );

  window.addEventListener('resize', () => puloMaintenanceScheduler.scheduleRun(), { passive: true });
  window.addEventListener('scroll', centerSpinnerInVisibleList, { passive: true, capture: true });

  function bootPuloBaseEngine() {
    puloMaintenanceScheduler.runAll();
    puloMaintenanceScheduler.mountObserver();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootPuloBaseEngine, { once: true });
  } else {
    bootPuloBaseEngine();
  }
  window.addEventListener('load', bootPuloBaseEngine, { once: true });
})();

/* ============================================================================
 * 二、磁磚縮放控制器（桌機 Ctrl + 滾輪／右鍵 + 滾輪／手機與平板雙指捏合）
 * ============================================================================ */
(() => {
  if (window.__puloTileZoomControllerInit) return;
  window.__puloTileZoomControllerInit = true;

  const TILE_STORAGE_KEY = 'pulo-theme-tile-size';
  const LIST_STORAGE_KEY = 'pulo-theme-list-scale';
  const ZOOM_BADGE_ID = 'pulo-zoom-badge';

  const DEFAULT_TILE_SIZE = 2;
  const MAX_TILE_SIZE = 9.5;
  const TILE_STEP = 0.25;

  const DEFAULT_LIST_SCALE = 1.0;
  const MIN_LIST_SCALE = 0.25;
  const MAX_LIST_SCALE = 2.75;
  const LIST_SCALE_STEP = 0.05;

  const PINCH_STEP_PX = 28;

  let zoomBadgeTimer = 0;

  function showZoomBadge(text) {
    const parent = document.body || document.documentElement;
    if (!parent) return;

    let badge = document.getElementById(ZOOM_BADGE_ID);
    if (!badge) {
      badge = document.createElement('div');
      badge.id = ZOOM_BADGE_ID;
      badge.setAttribute('aria-live', 'polite');
      parent.appendChild(badge);
    }

    badge.textContent = text;
    badge.classList.add('is-visible');

    if (zoomBadgeTimer) clearTimeout(zoomBadgeTimer);
    zoomBadgeTimer = window.setTimeout(() => {
      zoomBadgeTimer = 0;
      badge.classList.remove('is-visible');
    }, 850);
  }

  function getEffectiveMinTileSize() {
    if (typeof window !== 'undefined' && window.innerWidth <= 720) {
      return -5.5;
    }
    return -2.0;
  }

  function clampTileSize(val) {
    const n = Number(val);
    if (Number.isNaN(n)) return DEFAULT_TILE_SIZE;
    const effMin = getEffectiveMinTileSize();
    return Math.min(MAX_TILE_SIZE, Math.max(effMin, Number(n.toFixed(2))));
  }

  function clampListScale(val) {
    const n = Number(val);
    if (Number.isNaN(n)) return DEFAULT_LIST_SCALE;
    return Math.min(MAX_LIST_SCALE, Math.max(MIN_LIST_SCALE, Number(n.toFixed(3))));
  }

  function loadTileSize() {
    try {
      const raw = localStorage.getItem(TILE_STORAGE_KEY);
      if (raw !== null && raw !== '') {
        const saved = parseFloat(raw);
        if (!Number.isNaN(saved)) return clampTileSize(saved);
      }
    } catch (_) {}
    return DEFAULT_TILE_SIZE;
  }

  function loadListScale() {
    try {
      const raw = localStorage.getItem(LIST_STORAGE_KEY);
      if (raw !== null && raw !== '') {
        const saved = parseFloat(raw);
        if (!Number.isNaN(saved)) return clampListScale(saved);
      }
    } catch (_) {}
    return DEFAULT_LIST_SCALE;
  }

  let currentTileSize = loadTileSize();
  let currentListScale = loadListScale();

  function saveTileSize(val) {
    try { localStorage.setItem(TILE_STORAGE_KEY, String(val)); } catch (_) {}
  }

  function saveListScale(val) {
    try { localStorage.setItem(LIST_STORAGE_KEY, String(val)); } catch (_) {}
  }

  function findTilesWrapper() {
    return (
      document.querySelector('.list-wrapper.tiles-mode') ||
      document.querySelector('.tiles-mode .list-wrapper') ||
      document.querySelector('.tiles-mode')
    );
  }

  function findListWrapper() {
    return document.querySelector('.list-wrapper');
  }

  function isTilesModeActive() {
    return Boolean(findTilesWrapper());
  }

  function findZoomTargetContainer() {
    return findTilesWrapper() || document.querySelector('ul.dir') || findListWrapper();
  }

  function applyZoomToDom(tileVal = currentTileSize, listScaleVal = currentListScale) {
    const clampedTile = clampTileSize(tileVal);
    const clampedList = clampListScale(listScaleVal);
    currentTileSize = clampedTile;
    currentListScale = clampedList;

    const tilesWrapper = findTilesWrapper();
    const listWrapper = findListWrapper();
    const dirList = document.querySelector('ul.dir');
    const isTiles = Boolean(tilesWrapper);

    if (tilesWrapper) {
      document.documentElement.style.setProperty('--tile-size', String(clampedTile));
      tilesWrapper.style.setProperty('--tile-size', String(clampedTile));
      if (dirList) dirList.style.setProperty('--tile-size', String(clampedTile));
      tilesWrapper.style.removeProperty('--pulo-list-scale');
    } else {
      document.documentElement.style.removeProperty('--tile-size');
      if (dirList) dirList.style.removeProperty('--tile-size');
    }

    if (listWrapper && !isTiles) {
      listWrapper.style.setProperty('--pulo-list-scale', String(clampedList));
      if (dirList) dirList.style.setProperty('--pulo-list-scale', String(clampedList));
    } else {
      if (listWrapper) listWrapper.style.removeProperty('--pulo-list-scale');
      if (dirList) dirList.style.removeProperty('--pulo-list-scale');
    }

    const optionInput = document.querySelector('#option-tile-size');
    if (optionInput && document.activeElement !== optionInput) {
      const nextStr = String(clampedTile);
      if (optionInput.value !== nextStr) optionInput.value = nextStr;
    }
  }

  const LIST_BADGE_STEP = 0.25;

  function formatOffsetScore(val) {
    const snapped = Math.round(Number(val) / LIST_BADGE_STEP) * LIST_BADGE_STEP;
    const rounded = Number(snapped.toFixed(2));
    if (Object.is(rounded, -0) || rounded === 0) return '0';
    const clean = rounded.toFixed(2).replace(/\.?0+$/, '');
    return rounded > 0 ? `+${clean}` : clean;
  }

  function notifyZoomChanged() {
    if (isTilesModeActive()) {
      showZoomBadge(`磁磚 ${currentTileSize}`);
    } else {
      const listOffset = currentListScale - DEFAULT_LIST_SCALE;
      showZoomBadge(`列表 ${formatOffsetScore(listOffset)}`);
    }
  }

  function updateCurrentModeZoom(deltaSteps) {
    if (!deltaSteps) return;
    if (isTilesModeActive()) {
      const nextTile = clampTileSize(currentTileSize + deltaSteps * TILE_STEP);
      currentTileSize = nextTile;
      saveTileSize(nextTile);
    } else {
      const nextScale = clampListScale(currentListScale + deltaSteps * LIST_SCALE_STEP);
      currentListScale = nextScale;
      saveListScale(nextScale);
    }
    applyZoomToDom(currentTileSize, currentListScale);
    notifyZoomChanged();
  }

  function isInDirectoryArea(target) {
    if (!target || !target.closest) return false;
    if (target.closest('header, #menu-bar, .dialog-backdrop, .dialog, .toast, .toasts')) {
      return false;
    }
    const dirEl = document.querySelector('ul.dir');
    const listWrap = findListWrapper();
    const tilesWrap = findTilesWrapper();
    return Boolean(
      (dirEl && dirEl.contains(target)) ||
      (tilesWrap && tilesWrap.contains(target)) ||
      (listWrap && listWrap.contains(target))
    );
  }

  const BAR_SELECTOR = 'header, header.header, #menu-bar, .bottom-bar-stack-positioner';
  window.addEventListener(
    'wheel',
    (e) => {
      if (!e.ctrlKey && !e.metaKey) return;
      if (!e.target || !e.target.closest || !e.target.closest(BAR_SELECTOR)) return;
      e.preventDefault();
      e.stopPropagation();
    },
    { capture: true, passive: false }
  );

  /* ===== 2.1 桌機端：Ctrl + 滾輪 ===== */
  window.addEventListener(
    'wheel',
    (e) => {
      if (!e.ctrlKey) return;
      if (!isInDirectoryArea(e.target)) return;

      e.preventDefault();
      e.stopPropagation();
      if (typeof e.stopImmediatePropagation === 'function') e.stopImmediatePropagation();

      if (e.deltaY < 0) updateCurrentModeZoom(1);
      else if (e.deltaY > 0) updateCurrentModeZoom(-1);
    },
    { passive: false, capture: true }
  );

  /* ===== 2.1b 桌機／大電視端：按住右鍵 + 滾輪縮放 ===== */
  let isRightMouseDown = false;
  let rightWheelZoomed = false;
  let clearRightZoomTimer = 0;

  function clearRightMouseState() {
    isRightMouseDown = false;
    if (clearRightZoomTimer) {
      clearTimeout(clearRightZoomTimer);
      clearRightZoomTimer = 0;
    }
    if (rightWheelZoomed) {
      clearRightZoomTimer = window.setTimeout(() => {
        rightWheelZoomed = false;
        clearRightZoomTimer = 0;
      }, 120);
    }
  }

  window.addEventListener(
    'mousedown',
    (e) => {
      if (e.button !== 2) return;
      if (!isInDirectoryArea(e.target)) {
        isRightMouseDown = false;
        rightWheelZoomed = false;
        return;
      }
      isRightMouseDown = true;
      rightWheelZoomed = false;
    },
    { capture: true, passive: true }
  );

  window.addEventListener(
    'wheel',
    (e) => {
      if (!isRightMouseDown || e.ctrlKey || e.metaKey || e.altKey) return;
      if (!isInDirectoryArea(e.target)) return;

      e.preventDefault();
      e.stopPropagation();
      if (typeof e.stopImmediatePropagation === 'function') e.stopImmediatePropagation();

      rightWheelZoomed = true;
      if (e.deltaY < 0) updateCurrentModeZoom(1);
      else if (e.deltaY > 0) updateCurrentModeZoom(-1);
    },
    { passive: false, capture: true }
  );

  window.addEventListener(
    'contextmenu',
    (e) => {
      if (rightWheelZoomed || isRightMouseDown) {
        e.preventDefault();
        e.stopPropagation();
        if (typeof e.stopImmediatePropagation === 'function') e.stopImmediatePropagation();
        rightWheelZoomed = false;
        isRightMouseDown = false;
      }
    },
    { capture: true, passive: false }
  );

  window.addEventListener('mouseup', clearRightMouseState, { capture: true, passive: true });
  window.addEventListener('blur', () => {
    isRightMouseDown = false;
    rightWheelZoomed = false;
  }, { passive: true });

  /* ===== 2.2 手機與平板端：雙指捏合單一通道 ===== */
  const pinchState = {
    active: false,
    startDist: 0,
    accumulatedSteps: 0,
    lockedEl: null,
    savedTouchAction: '',

    setLock(lock) {
      if (lock) {
        const el = document.querySelector('ul.dir') || findZoomTargetContainer();
        if (!el) return;
        if (this.lockedEl && this.lockedEl !== el) {
          this.lockedEl.style.touchAction = this.savedTouchAction;
        }
        if (this.lockedEl !== el) {
          this.lockedEl = el;
          this.savedTouchAction = el.style.touchAction || '';
        }
        el.style.setProperty('touch-action', 'none', 'important');
        return;
      }

      if (this.lockedEl) {
        this.lockedEl.style.touchAction = this.savedTouchAction;
        this.lockedEl = null;
      }
      this.savedTouchAction = '';
    },

    reset() {
      if (this.active) this.setLock(false);
      this.active = false;
      this.startDist = 0;
      this.accumulatedSteps = 0;
    },

    begin(touches) {
      const dist = Math.hypot(touches[0].clientX - touches[1].clientX, touches[0].clientY - touches[1].clientY);
      if (dist <= 0) return;
      this.startDist = dist;
      this.accumulatedSteps = 0;
      this.active = true;
      this.setLock(true);
    },

    step(touches, event) {
      if (!this.active || !this.startDist) return;
      const dist = Math.hypot(touches[0].clientX - touches[1].clientX, touches[0].clientY - touches[1].clientY);
      if (dist <= 0) return;

      const diffPx = dist - this.startDist;
      if (Math.abs(diffPx) >= 8 && event.cancelable) {
        event.preventDefault();
      }

      const targetSteps = Math.trunc(diffPx / PINCH_STEP_PX);
      const deltaSteps = targetSteps - this.accumulatedSteps;
      if (deltaSteps !== 0) {
        this.accumulatedSteps = targetSteps;
        updateCurrentModeZoom(deltaSteps);
      }
    }
  };

  function handlePinchTouch(e) {
    const count = e.touches ? e.touches.length : 0;
    if (e.type === 'touchstart') {
      if (count === 2 && isInDirectoryArea(e.target)) pinchState.begin(e.touches);
      else if (count < 2) pinchState.reset();
      return;
    }

    if (e.type === 'touchmove') {
      if (pinchState.active && count === 2) pinchState.step(e.touches, e);
      return;
    }

    if (count < 2) pinchState.reset();
  }

  window.addEventListener('touchstart', handlePinchTouch, { passive: true, capture: true });
  window.addEventListener('touchmove', handlePinchTouch, { passive: false, capture: true });
  window.addEventListener('touchend', handlePinchTouch, { passive: true, capture: true });
  window.addEventListener('touchcancel', handlePinchTouch, { passive: true, capture: true });

  if (window.__puloScheduler) {
    window.__puloScheduler.registerHook(() => applyZoomToDom(currentTileSize, currentListScale));
  }

  window.addEventListener('pulo:view-mode-changed', () => {
    requestAnimationFrame(() => applyZoomToDom(currentTileSize, currentListScale));
  });

  const boot = () => {
    currentTileSize = loadTileSize();
    currentListScale = loadListScale();
    applyZoomToDom(currentTileSize, currentListScale);
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
})();
/* ============================================================================
 * 三、登入／登出通知強化（優先鎖定帳號欄位，避免誤抓其他輸入框）
 * ============================================================================ */
(() => {
  if (window.__puloAuthToastUsernameInit) return;
  window.__puloAuthToastUsernameInit = true;

  const STORAGE_KEY = 'pulo-theme-last-username';
  const SEPARATOR = ' ';

  let cachedUsername = '';
  try {
    cachedUsername = (localStorage.getItem(STORAGE_KEY) || sessionStorage.getItem(STORAGE_KEY) || '').trim();
  } catch (_) {}

  function saveUsername(name) {
    const cleaned = String(name || '').trim();
    if (!cleaned || cleaned.length > 64) return;
    if (/^(已登入|已登出|登入|登出|login|logout|繼續|continue|密碼|password|使用者名稱|username)$/i.test(cleaned)) {
      return;
    }
    cachedUsername = cleaned;
    try {
      sessionStorage.setItem(STORAGE_KEY, cleaned);
      localStorage.setItem(STORAGE_KEY, cleaned);
    } catch (_) {}
  }

  function clearUsername() {
    cachedUsername = '';
    try {
      sessionStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(STORAGE_KEY);
    } catch (_) {}
  }

  function isCandidateAccountInput(inp) {
    if (!inp || inp.tagName !== 'INPUT') return false;
    const type = (inp.type || 'text').toLowerCase();
    if (['password', 'hidden', 'checkbox', 'radio', 'search', 'file', 'number', 'range'].includes(type)) {
      return false;
    }
    if (inp.closest('#filter-bar')) return false;
    return true;
  }

  function scoreAccountInput(inp) {
    const hints = [
      inp.name || '',
      inp.id || '',
      inp.autocomplete || '',
      inp.placeholder || '',
      inp.getAttribute('aria-label') || ''
    ].join(' ');
    if (/user|account|login|auth|帳號|使用者/i.test(hints)) return 2;
    if (inp.closest('.dialog, .dialog-backdrop, form')) return 1;
    return 0;
  }

  function harvestUsername() {
    const candidates = Array.from(document.querySelectorAll('input'))
      .filter(isCandidateAccountInput)
      .map((inp) => ({ inp, score: scoreAccountInput(inp), val: (inp.value || '').trim() }))
      .filter((item) => item.val.length > 0)
      .sort((a, b) => b.score - a.score);

    if (candidates.length > 0) {
      saveUsername(candidates[0].val);
      return cachedUsername;
    }

    try {
      for (const store of [sessionStorage, localStorage]) {
        for (let i = 0; i < store.length; i++) {
          const k = store.key(i) || '';
          if (k === STORAGE_KEY) continue;
          if (/user|account|login|auth/i.test(k)) {
            const v = (store.getItem(k) || '').trim();
            if (v && v.length <= 40 && !v.startsWith('{') && !v.startsWith('[')) {
              saveUsername(v);
              return cachedUsername;
            }
          }
        }
      }
    } catch (_) {}

    return cachedUsername;
  }

  document.addEventListener(
    'input',
    (e) => {
      const inp = e.target;
      if (!isCandidateAccountInput(inp)) return;
      const val = (inp.value || '').trim();
      if (val) saveUsername(val);
    },
    true
  );

  document.addEventListener('click', () => harvestUsername(), true);
  document.addEventListener(
    'keydown',
    (e) => { if (e.key === 'Enter') harvestUsername(); },
    true
  );

  let isUpdatingToast = false;
  function processToasts() {
    if (isUpdatingToast) return;
    isUpdatingToast = true;

    try {
      const user = harvestUsername();
      const toasts = document.querySelectorAll('.toasts .toast, .toast');

      toasts.forEach((toast) => {
        if (toast.dataset.puloAuthDone === '1') return;

        const walker = document.createTreeWalker(toast, NodeFilter.SHOW_TEXT);
        let node;
        while ((node = walker.nextNode())) {
          const raw = node.nodeValue;
          if (!raw) continue;
          const trimmed = raw.trim();
          if (trimmed === '已登入' || trimmed === '已登出') {
            const finalText = user ? `${user}${SEPARATOR}${trimmed}` : trimmed;

            const span = document.createElement('span');
            span.textContent = finalText;
            span.style.display = 'block';
            span.style.width = '100%';
            span.style.textAlign = 'center';
            span.style.marginTop = '0.35em';
            span.style.fontSize = '1.5rem';

            if (node.parentNode) {
              node.parentNode.replaceChild(span, node);
            }
            toast.dataset.puloAuthDone = '1';

            if (trimmed === '已登出') {
              clearUsername();
            }
            break;
          }
        }
      });
    } finally {
      isUpdatingToast = false;
    }
  }

  if (window.__puloScheduler) {
    window.__puloScheduler.registerHook(processToasts);
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', processToasts, { once: true });
  } else {
    processToasts();
  }
})();

/* ============================================================================
 * 四、HFS 自訂資料夾圖示事件掛載
 * ============================================================================ */
(() => {
  if (window.__puloFolderIconInit) return;
  window.__puloFolderIconInit = true;
  if (typeof HFS === 'undefined' || typeof HFS.onEvent !== 'function') return;

  const { h } = HFS;
  const prefixUrl = HFS.prefixUrl || '';
  const endpoint = `${prefixUrl}/?puloFolderIcon=1`;
  const STATE_KEY = '__puloFolderIconAvailable';

  let available = sessionStorage.getItem(STATE_KEY) === '1';
  let probing = false;

  function triggerScheduler() {
    if (window.__puloScheduler && typeof window.__puloScheduler.scheduleRun === 'function') {
      window.__puloScheduler.scheduleRun();
    }
  }

  async function probeIconEndpoint(force = false) {
    if (probing) return;
    if (!force && sessionStorage.getItem(STATE_KEY) === '0') return;
    probing = true;
    try {
      const res = await fetch(endpoint, { cache: 'no-store' });
      const ct = (res.headers.get('content-type') || '').toLowerCase();
      const ok = res.status === 200 && ct.startsWith('image/');
      available = ok;
      sessionStorage.setItem(STATE_KEY, ok ? '1' : '0');
    } catch (_) {
      available = false;
      sessionStorage.setItem(STATE_KEY, '0');
    } finally {
      probing = false;
      triggerScheduler();
    }
  }

  HFS.onEvent('entryIcon', ({ entry }) => {
    if (!entry || !entry.isFolder) return;
    if (!available) return;

    return h('img', {
      src: endpoint,
      className: 'icon custom-icon pulo-custom-folder-icon',
      alt: '',
      onError: (e) => {
        available = false;
        sessionStorage.setItem(STATE_KEY, '0');
        const img = e && e.currentTarget;
        if (img && img.parentNode) img.remove();
        triggerScheduler();
      },
    });
  });

  probeIconEndpoint(true);
  window.addEventListener('focus', () => probeIconEndpoint(true), { passive: true });
})();

/* ============================================================================
 * 五、磚列切換鈕（強制中英均接在最右 + 綠色發光樣式）
 * ============================================================================ */
(() => {
  if (window.__puloRightViewToggleInit) return;
  window.__puloRightViewToggleInit = true;

  const VIEW_MODE_KEY = 'pulo-theme-view-mode';
  const TILE_SIZE_KEY = 'pulo-theme-tile-size';
  const BTN_ID = 'pulo-view-toggle-btn';

  const LIST_SVG =
    '<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true" style="display:block;flex-shrink:0;">' +
    '<rect x="2" y="4.5" width="20" height="3.4" rx="1.4"></rect>' +
    '<rect x="2" y="10.3" width="20" height="3.4" rx="1.4"></rect>' +
    '<rect x="2" y="16.1" width="20" height="3.4" rx="1.4"></rect>' +
    '</svg>';

  const TILES_SVG =
    '<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true" style="display:block;flex-shrink:0;">' +
    '<circle cx="5" cy="5.5" r="2.5"></circle>' +
    '<circle cx="12" cy="5.5" r="2.5"></circle>' +
    '<circle cx="19" cy="5.5" r="2.5"></circle>' +
    '<circle cx="5" cy="12" r="2.5"></circle>' +
    '<circle cx="12" cy="12" r="2.5"></circle>' +
    '<circle cx="19" cy="12" r="2.5"></circle>' +
    '<circle cx="5" cy="18.5" r="2.5"></circle>' +
    '<circle cx="12" cy="18.5" r="2.5"></circle>' +
    '<circle cx="19" cy="18.5" r="2.5"></circle>' +
    '</svg>';

  function isEnglishUi() {
    const lang = (document.documentElement.getAttribute('lang') || '').toLowerCase();
    if (lang.startsWith('en')) return true;
    if (lang.startsWith('zh')) return false;
    const txt = Array.from(document.querySelectorAll('header button, #menu-bar button'))
      .map((el) => (el.textContent || '').trim())
      .join(' ');
    return /\b(Upload|Search|Options|Select)\b/i.test(txt) && !/上傳|搜尋|選項|選擇/.test(txt);
  }

  function readSavedMode() {
    try {
      const v = localStorage.getItem(VIEW_MODE_KEY);
      if (v === 'tiles' || v === 'list') return v;
    } catch (_) {}
    return null;
  }

  function saveMode(mode) {
    try { localStorage.setItem(VIEW_MODE_KEY, mode); } catch (_) {}
  }

  function readSavedPositiveTileSize() {
    try {
      const raw = localStorage.getItem(TILE_SIZE_KEY);
      if (raw !== null && raw !== '') {
        const n = parseFloat(raw);
        if (!Number.isNaN(n) && n > 0) return n;
      }
    } catch (_) {}
    return 2;
  }

  function readHfsTileSize() {
    try {
      if (typeof HFS === 'undefined' || !HFS.state) return null;
      const ts = HFS.state.tile_size;
      if (typeof ts === 'number') return ts;
      if (ts && typeof ts === 'object') {
        if (typeof ts.get === 'function') return Number(ts.get());
        if ('value' in ts) return Number(ts.value);
      }
    } catch (_) {}
    return null;
  }

  function writeHfsTileSize(val) {
    try {
      if (typeof HFS === 'undefined' || !HFS.state) return;
      const ts = HFS.state.tile_size;
      if (ts && typeof ts === 'object' && typeof ts.set === 'function') {
        ts.set(val);
        return;
      }
      if (ts && typeof ts === 'object' && 'value' in ts) {
        ts.value = val;
        return;
      }
      HFS.state.tile_size = val;
    } catch (_) {}
  }

  function isCurrentlyTiles() {
    const hfsVal = readHfsTileSize();
    if (typeof hfsVal === 'number' && !Number.isNaN(hfsVal)) {
      return hfsVal > 0;
    }
    return Boolean(
      document.querySelector('.list-wrapper.tiles-mode') ||
      document.querySelector('ul.dir.tiles-mode')
    );
  }

  function applyModeClass(wantTiles) {
    document.querySelectorAll('.list-wrapper, ul.dir').forEach((el) => {
      el.classList.toggle('tiles-mode', wantTiles);
    });
  }

  function styleGreenButton(btn) {
    btn.style.setProperty('order', '998', 'important');
    btn.style.setProperty('margin-left', '4px', 'important');
    btn.style.setProperty('margin-right', '4px', 'important');
    btn.style.setProperty('flex-shrink', '0', 'important');
    btn.style.setProperty('display', 'inline-flex', 'important');
    btn.style.setProperty('align-items', 'center', 'important');
    btn.style.setProperty('justify-content', 'center', 'important');
    btn.style.setProperty('border-radius', '10px', 'important');
    btn.style.setProperty('border', '1.5px solid rgba(52, 211, 102, 0.85)', 'important');
    btn.style.setProperty('background', 'linear-gradient(180deg, rgba(24, 78, 42, 0.72) 0%, rgba(14, 48, 26, 0.85) 100%)', 'important');
    btn.style.setProperty('color', '#38e06c', 'important');
    btn.style.setProperty('box-shadow', '0 0 10px rgba(52, 211, 102, 0.42), inset 0 0 8px rgba(52, 211, 102, 0.22)', 'important');
    btn.style.setProperty('visibility', 'visible', 'important');
    btn.style.setProperty('opacity', '1', 'important');

    const svg = btn.querySelector('svg');
    if (svg) {
      svg.style.setProperty('color', '#38e06c', 'important');
      svg.style.setProperty('fill', 'currentColor', 'important');
      svg.style.setProperty('filter', 'drop-shadow(0 0 4px rgba(56, 224, 108, 0.55))', 'important');
    }
  }

  function placeAtRightEnd(btn) {
    const header = document.querySelector('header');
    if (!header) return;

    const stats = header.querySelector('#folder-stats, .pulo-stats-right');
    if (stats) {
      stats.style.setProperty('order', '999', 'important');
      stats.style.setProperty('margin-left', 'auto', 'important');
      if (btn.nextElementSibling !== stats) {
        header.insertBefore(btn, stats);
      }
    } else if (header.lastElementChild !== btn) {
      header.appendChild(btn);
    }

    styleGreenButton(btn);
  }

  function onToggleClick(e) {
    e.preventDefault();
    e.stopPropagation();

    const nextIsTiles = !isCurrentlyTiles();
    const nextTileSize = nextIsTiles ? readSavedPositiveTileSize() : 0;

    saveMode(nextIsTiles ? 'tiles' : 'list');
    writeHfsTileSize(nextTileSize);
    applyModeClass(nextIsTiles);
    renderToggleButton();

    const notifyZoom = () => {
      applyModeClass(nextIsTiles);
      window.dispatchEvent(new CustomEvent('pulo:view-mode-changed', { detail: { isTiles: nextIsTiles } }));
    };

    notifyZoom();
    requestAnimationFrame(notifyZoom);
    setTimeout(notifyZoom, 80);
  }

  function renderToggleButton() {
    const header = document.querySelector('header');
    if (!header) return;

    const isTiles = isCurrentlyTiles();
    const en = isEnglishUi();
    let btn = document.getElementById(BTN_ID);

    if (!btn) {
      btn = document.createElement('button');
      btn.id = BTN_ID;
      btn.type = 'button';
      btn.className = 'pulo-view-toggle-btn';
      btn.addEventListener('click', onToggleClick);
    }

    const nextMode = isTiles ? 'list' : 'tiles';
    const nextLang = en ? 'en' : 'zh';
    if (btn.dataset.mode !== nextMode || btn.dataset.lang !== nextLang || !btn.innerHTML) {
      btn.dataset.mode = nextMode;
      btn.dataset.lang = nextLang;
      btn.innerHTML = isTiles ? LIST_SVG : TILES_SVG;
      const label = en
        ? (isTiles ? 'Switch to list view' : 'Switch to tiles view')
        : (isTiles ? '切換為列表檢視' : '切換為磁磚檢視');
      btn.title = label;
      btn.setAttribute('aria-label', label);
    }

    placeAtRightEnd(btn);
  }

  if (window.__puloScheduler) {
    window.__puloScheduler.registerHook(renderToggleButton);
  }

  function init() {
    const saved = readSavedMode();
    if (saved) {
      const wantTiles = saved === 'tiles';
      if (isCurrentlyTiles() !== wantTiles) {
        writeHfsTileSize(wantTiles ? readSavedPositiveTileSize() : 0);
      }
      applyModeClass(wantTiles);
    }
    renderToggleButton();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();

/* ============================================================================
 * 六、回上一層鍵與主頁鍵各自格內上下置中
 * ============================================================================ */
(() => {
  if (window.__puloNavIconsCenterInit) return;
  window.__puloNavIconsCenterInit = true;

  const BACK_ICON_Y_OFFSET_PX = -1.8;
  const HOME_ICON_Y_OFFSET_PX = 0;

  function centerNavActionIcons() {
    const candidates = Array.from(document.querySelectorAll('button, a, [role="button"]')).filter((el) => {
      if (!el.isConnected || el.id === 'pulo-view-toggle-btn') return false;
      if (el.closest('#menu-bar, ul.dir, .dialog, .dialog-backdrop')) return false;
      const cs = getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden') return false;
      const rect = el.getBoundingClientRect();
      return rect.height >= 16 && rect.height <= 72 && rect.width >= 16 && rect.width <= 180;
    });

    let homeRefRect = null;
    for (const el of candidates) {
      const txt = (el.textContent || '').trim();
      const aria = (el.getAttribute('aria-label') || '').trim();
      const title = (el.getAttribute('title') || '').trim();
      const href = (el.getAttribute('href') || '').trim();
      const hint = `${txt} ${aria} ${title} ${href}`.toLowerCase();
      const isHome =
        /主頁|首頁|home|root/.test(hint) ||
        Boolean(el.querySelector('svg[data-icon="home"], .fa-home, .icon-home, [class*="home"]'));
      if (isHome) {
        homeRefRect = el.getBoundingClientRect();
        break;
      }
    }

    for (const el of candidates) {
      const rect = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      const txt = (el.textContent || '').trim();
      const aria = (el.getAttribute('aria-label') || '').trim();
      const title = (el.getAttribute('title') || '').trim();
      const href = (el.getAttribute('href') || '').trim();
      const cls = typeof el.className === 'string' ? el.className : '';
      const innerHint = Array.from(el.querySelectorAll('svg, use, i, span'))
        .map((n) => `${n.getAttribute('href') || ''} ${n.getAttribute('xlink:href') || ''} ${n.getAttribute('data-icon') || ''} ${typeof n.className === 'string' ? n.className : ''}`)
        .join(' ');
      const hint = `${txt} ${aria} ${title} ${href} ${cls} ${innerHint}`.toLowerCase();

      const isHome =
        /主頁|首頁|home|root/.test(hint) ||
        Boolean(el.querySelector('svg[data-icon="home"], .fa-home, .icon-home, [class*="home"]'));

      const sameRowLeftOfHome =
        !isHome &&
        homeRefRect &&
        Math.abs((rect.top + rect.height / 2) - (homeRefRect.top + homeRefRect.height / 2)) < 28 &&
        rect.right <= homeRefRect.left + 12 &&
        rect.width <= 96;

      const isBack =
        !isHome &&
        (/回上|上一|back|previous|prev|arrow-left|arrow_left|chevron-left|left/.test(hint) ||
          txt === '←' ||
          txt === '‹' ||
          sameRowLeftOfHome);

      if (!isBack && !isHome) continue;

      const yOffsetPx = isBack ? BACK_ICON_Y_OFFSET_PX : HOME_ICON_Y_OFFSET_PX;

      if (cs.display.includes('flex') || cs.display.includes('grid')) {
        el.style.setProperty('align-items', 'center', 'important');
      }

      const iconTargets = Array.from(el.querySelectorAll('svg, i, span.icon, img'));
      if (iconTargets.length > 0) {
        iconTargets.forEach((icon) => {
          const prevTransform = icon.style.transform || '';
          const cleaned = prevTransform.replace(/\s*translateY\([^)]*\)/g, '').replace(/^none$/i, '').trim();
          if (cleaned !== prevTransform) {
            icon.style.setProperty('transform', cleaned || 'none', 'important');
          }

          const box = icon.getBoundingClientRect();
          const hostBox = (icon.closest('button, a, [role="button"]') || el).getBoundingClientRect();
          if (!box.height || !hostBox.height) return;

          const iconCenterY = box.top + box.height / 2;
          const btnCenterY = hostBox.top + hostBox.height / 2 + yOffsetPx;
          const deltaY = Math.round((btnCenterY - iconCenterY) * 10) / 10;

          const nextBase = cleaned || '';
          const nextTransform =
            Math.abs(deltaY) >= 0.1
              ? `${nextBase} translateY(${deltaY}px)`.trim()
              : (nextBase || 'none');

          icon.style.setProperty('transform', nextTransform, 'important');
          icon.style.setProperty('display', 'inline-flex', 'important');
          icon.style.setProperty('align-items', 'center', 'important');
          icon.style.setProperty('justify-content', 'center', 'important');
          icon.style.setProperty('vertical-align', 'middle', 'important');
        });
      } else if (txt) {
        const prevTransform = el.style.transform || '';
        const cleaned = prevTransform.replace(/\s*translateY\([^)]*\)/g, '').replace(/^none$/i, '').trim();
        if (cleaned !== prevTransform) {
          el.style.setProperty('transform', cleaned || 'none', 'important');
        }
        const curRect = el.getBoundingClientRect();
        const range = document.createRange();
        range.selectNodeContents(el);
        const tRect = range.getBoundingClientRect();
        if (curRect.height && tRect.height) {
          const deltaY = Math.round(((curRect.top + curRect.height / 2 + yOffsetPx) - (tRect.top + tRect.height / 2)) * 10) / 10;
          if (Math.abs(deltaY) >= 0.1) {
            const nextTransform = cleaned ? `${cleaned} translateY(${deltaY}px)` : `translateY(${deltaY}px)`;
            el.style.setProperty('transform', nextTransform, 'important');
          }
        }
      }
    }
  }

  if (window.__puloScheduler) {
    window.__puloScheduler.registerHook(centerNavActionIcons);
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', centerNavActionIcons, { once: true });
  } else {
    centerNavActionIcons();
  }
})();

/* ============================================================================
 * 七、多選輔助：拖曳框選 ＋ 選取模式下點項目切換
 * ============================================================================ */
(() => {
  if (window.__puloMultiSelectHelperInit) return;
  window.__puloMultiSelectHelperInit = true;

  try {
    const DRAG_THRESHOLD_PX = 5;
    const PREVIEW_ATTR = 'data-pulo-box-hit';

    let lastAnchorLi = null;
    let dragState = null;
    let selectionBoxEl = null;

    function toElement(target) {
      if (!target) return null;
      return target.nodeType === 1 ? target : (target.parentElement || null);
    }

    function getItems() {
      return Array.from(document.querySelectorAll('ul.dir > li')).filter((li) => {
        if (!li || !li.isConnected) return false;
        const rect = li.getBoundingClientRect();
        return rect.width > 0 && rect.height > 0;
      });
    }

    function getCheckboxes() {
      return getItems()
        .map((li) => li.querySelector('input[type="checkbox"]'))
        .filter((cb) => cb && !cb.disabled);
    }

    function getItemCheckbox(li) {
      return li ? li.querySelector('input[type="checkbox"]') : null;
    }

    function setCheckboxState(li, checked) {
      const cb = getItemCheckbox(li);
      if (!cb || cb.disabled) return;
      const targetChecked = Boolean(checked);
      if (targetChecked) {
        cb.style.setProperty('opacity', '1', 'important');
        cb.style.setProperty('visibility', 'visible', 'important');
      }
      if (Boolean(cb.checked) === targetChecked) return;

      cb.checked = targetChecked;
      cb.dispatchEvent(new Event('input', { bubbles: true }));
      cb.dispatchEvent(new Event('change', { bubbles: true }));
    }

    function toggleCheckboxState(li) {
      const cb = getItemCheckbox(li);
      if (!cb || cb.disabled) return;
      setCheckboxState(li, !cb.checked);
    }

    function setItemBoxPreview(li, hit) {
      if (!li) return;
      if (hit) {
        if (li.getAttribute(PREVIEW_ATTR) !== '1') {
          li.setAttribute(PREVIEW_ATTR, '1');
          li.style.setProperty('outline', '2px solid rgba(56, 189, 248, 0.9)', 'important');
          li.style.setProperty('outline-offset', '-2px', 'important');
        }
      } else if (li.hasAttribute(PREVIEW_ATTR)) {
        li.removeAttribute(PREVIEW_ATTR);
        li.style.removeProperty('outline');
        li.style.removeProperty('outline-offset');
      }
    }

    function clearAllBoxPreviews() {
      document.querySelectorAll(`ul.dir > li[${PREVIEW_ATTR}]`).forEach((li) => {
        setItemBoxPreview(li, false);
      });
    }

    function isSelectionModeActive() {
      if (
        document.querySelector(
          '.list-wrapper.selecting, .list-wrapper.selection-mode, ul.dir.selecting, ul.dir.selection-mode, .pulo-selection-mode'
        )
      ) {
        return true;
      }
      const cbs = getCheckboxes();
      if (cbs.some((cb) => Boolean(cb.checked))) return true;
      return cbs.some((cb) => {
        const rect = cb.getBoundingClientRect();
        const style = window.getComputedStyle(cb);
        return rect.width > 0 && rect.height > 0 && style.display !== 'none' && style.visibility !== 'hidden';
      });
    }

    function isExcludedFromDragStart(rawTarget) {
      const el = toElement(rawTarget);
      if (!el || !el.closest) return true;
      return Boolean(
        el.closest(
          'header, #menu-bar, .dialog-backdrop, .dialog, .toast, .toasts, .bottom-bar-stack-positioner, input, select, textarea, button, [role="button"]'
        )
      );
    }

    function isInsideDirArea(rawTarget) {
      const el = toElement(rawTarget);
      if (!el || !el.closest) return false;
      if (el.closest('header, #menu-bar, .dialog-backdrop, .dialog, .toast, .toasts, .bottom-bar-stack-positioner')) {
        return false;
      }
      return Boolean(document.querySelector('ul.dir'));
    }

    function ensureSelectionBox() {
      if (selectionBoxEl && selectionBoxEl.isConnected) return selectionBoxEl;
      const parent = document.body || document.documentElement;
      if (!parent) return null;
      const box = document.createElement('div');
      box.id = 'pulo-drag-selection-box';
      box.style.setProperty('position', 'fixed', 'important');
      box.style.setProperty('z-index', '2147483647', 'important');
      box.style.setProperty('pointer-events', 'none', 'important');
      box.style.setProperty('display', 'none', 'important');
      box.style.setProperty('border', '2px solid #38bdf8', 'important');
      box.style.setProperty('background', 'rgba(56, 189, 248, 0.22)', 'important');
      box.style.setProperty('border-radius', '4px', 'important');
      box.style.setProperty('box-shadow', '0 0 12px rgba(56, 189, 248, 0.4)', 'important');
      box.style.setProperty('box-sizing', 'border-box', 'important');
      parent.appendChild(box);
      selectionBoxEl = box;
      return box;
    }

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => ensureSelectionBox(), { once: true });
    } else {
      ensureSelectionBox();
    }

    function rectsIntersect(a, b) {
      return !(a.right < b.left || a.left > b.right || a.bottom < b.top || a.top > b.bottom);
    }

    function computeBoxRect(startX, startY, curX, curY) {
      const left = Math.min(startX, curX);
      const top = Math.min(startY, curY);
      const width = Math.abs(curX - startX);
      const height = Math.abs(curY - startY);
      return { left, top, right: left + width, bottom: top + height, width, height };
    }

    function beginDrag(clientX, clientY, target, button, ctrlKey, metaKey, altKey) {
      if (button !== 0 || ctrlKey || metaKey || altKey) return;
      if (!isInsideDirArea(target) || isExcludedFromDragStart(target)) return;

      clearAllBoxPreviews();
      ensureSelectionBox();
      dragState = {
        startX: clientX,
        startY: clientY,
        curX: clientX,
        curY: clientY,
        active: false,
        initialCheckedMap: new WeakMap()
      };

      getItems().forEach((li) => {
        const cb = getItemCheckbox(li);
        dragState.initialCheckedMap.set(li, Boolean(cb && cb.checked));
      });
    }

    function moveDrag(clientX, clientY) {
      if (!dragState) return;
      dragState.curX = clientX;
      dragState.curY = clientY;

      const dist = Math.hypot(dragState.curX - dragState.startX, dragState.curY - dragState.startY);
      if (!dragState.active && dist >= DRAG_THRESHOLD_PX) {
        dragState.active = true;
        if (document.body) document.body.style.setProperty('user-select', 'none', 'important');
        try { window.getSelection()?.removeAllRanges?.(); } catch (_) {}
      }

      if (!dragState.active) return;

      const rect = computeBoxRect(dragState.startX, dragState.startY, dragState.curX, dragState.curY);
      const box = ensureSelectionBox();
      if (box) {
        box.style.setProperty('display', 'block', 'important');
        box.style.setProperty('left', `${rect.left}px`, 'important');
        box.style.setProperty('top', `${rect.top}px`, 'important');
        box.style.setProperty('width', `${rect.width}px`, 'important');
        box.style.setProperty('height', `${rect.height}px`, 'important');
      }

      getItems().forEach((li) => {
        const liRect = li.getBoundingClientRect();
        const hit = rectsIntersect(rect, liRect);
        setItemBoxPreview(li, hit);
        const wasChecked = Boolean(dragState.initialCheckedMap.get(li));
        const nextChecked = hit ? !wasChecked : wasChecked;
        setCheckboxState(li, nextChecked);
      });
    }

    function endDrag(evType) {
      if (!dragState) return;
      const wasActive = dragState.active;

      if (selectionBoxEl) {
        selectionBoxEl.style.setProperty('display', 'none', 'important');
      }
      clearAllBoxPreviews();
      if (document.body) {
        document.body.style.removeProperty('user-select');
      }

      if (wasActive) {
        const rect = computeBoxRect(dragState.startX, dragState.startY, dragState.curX, dragState.curY);
        const firstHit = getItems().find((li) => rectsIntersect(rect, li.getBoundingClientRect()));
        if (firstHit) lastAnchorLi = firstHit;
        if (evType === 'mouseup' || evType === 'pointerup') {
          const suppressClick = (ev) => {
            ev.preventDefault();
            ev.stopPropagation();
            if (typeof ev.stopImmediatePropagation === 'function') ev.stopImmediatePropagation();
          };
          window.addEventListener('click', suppressClick, { capture: true, once: true });
          setTimeout(() => window.removeEventListener('click', suppressClick, { capture: true }), 220);
        }
      }

      dragState = null;
    }

    document.addEventListener(
      'click',
      (e) => {
        const el = toElement(e.target);
        const cb = el && el.closest ? el.closest('ul.dir > li input[type="checkbox"]') : null;
        if (!cb) return;
        const li = cb.closest('ul.dir > li');
        if (li) lastAnchorLi = li;
      },
      true
    );

    document.addEventListener(
      'click',
      (e) => {
        if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey) return;
        const el = toElement(e.target);
        if (!el || !el.closest) return;
        if (el.closest('input[type="checkbox"], button, [role="button"], .menu-btn, .dropdown')) return;

        const li = el.closest('ul.dir > li');
        if (!li || !isInsideDirArea(li)) return;

        const allowByMode = isSelectionModeActive();
        const allowByAlt = Boolean(e.altKey);
        if (!allowByMode && !allowByAlt) return;

        e.preventDefault();
        e.stopPropagation();
        if (typeof e.stopImmediatePropagation === 'function') e.stopImmediatePropagation();

        toggleCheckboxState(li);
        lastAnchorLi = li;
      },
      true
    );

    if (window.PointerEvent) {
      document.addEventListener('pointerdown', (e) => {
        if (e.pointerType === 'mouse') beginDrag(e.clientX, e.clientY, e.target, e.button, e.ctrlKey, e.metaKey, e.altKey);
      }, true);
      window.addEventListener('pointermove', (e) => {
        if (e.pointerType === 'mouse' && dragState) moveDrag(e.clientX, e.clientY);
      }, true);
      window.addEventListener('pointerup', (e) => {
        if (e.pointerType === 'mouse' && dragState) endDrag(e.type);
      }, true);
      window.addEventListener('pointercancel', () => {
        if (dragState) endDrag('pointercancel');
      }, true);
    } else {
      document.addEventListener('mousedown', (e) => beginDrag(e.clientX, e.clientY, e.target, e.button, e.ctrlKey, e.metaKey, e.altKey), true);
      window.addEventListener('mousemove', (e) => moveDrag(e.clientX, e.clientY), true);
      window.addEventListener('mouseup', (e) => endDrag(e.type), true);
    }

    document.addEventListener('dragstart', (e) => {
      if (dragState && isInsideDirArea(e.target)) e.preventDefault();
    }, true);

    window.addEventListener('blur', () => endDrag('blur'), { passive: true });
  } catch (err) {
    console.error('[pulo multi-select helper error]', err);
  }
})();

/* ============================================================================
 * 八、單一篩選列同步（選擇模式下固定於底部工具列上方，剪貼簿卡片疊在篩選列上方）
 * ============================================================================ */
(() => {
  if (window.__puloSingleFilterBarInit) return;
  window.__puloSingleFilterBarInit = true;

  const ACTIVE_CLASS = 'pulo-selection-filter-active';
  const FALLBACK_ATTR = 'data-pulo-fallback-filter';
  const FILTER_PLACEHOLDER = '在此輸入以篩選下方清單';

  let manualSelectionMode = false;
  let wasActive = false;
  const lastStyleCache = new WeakMap();

  function setStyleIfChanged(el, prop, value, priority = 'important') {
    if (!el || !el.style) return;
    let map = lastStyleCache.get(el);
    if (!map) {
      map = new Map();
      lastStyleCache.set(el, map);
    }
    const key = `${prop}|${priority}`;
    if (map.get(key) === value) return;
    map.set(key, value);
    el.style.setProperty(prop, value, priority);
  }

  function isClipboardActive() {
    if (document.querySelector('[data-pulo-clipboard-card="1"]')) {
      return true;
    }

    const stack = document.querySelector('.bottom-bar-stack-positioner');
    const selector = [
      '[class*="clipboard" i]',
      '[id*="clip" i]',
      '[data-clipboard]',
      '[aria-label*="clipboard" i]',
      '[aria-label*="剪貼簿" i]'
    ].join(',');

    const roots = stack ? [stack] : [];
    for (let r = 0; r < roots.length; r++) {
      const root = roots[r];
      if (root.matches && root.matches(selector)) return true;
      const matches = root.querySelectorAll ? root.querySelectorAll(selector) : [];
      for (let i = 0; i < matches.length; i++) {
        const el = matches[i];
        const cs = getComputedStyle(el);
        const rect = el.getBoundingClientRect();
        if (cs.display !== 'none' && cs.visibility !== 'hidden' && rect.width > 0 && rect.height > 0) {
          return true;
        }
      }
    }

    const globalMatches = document.querySelectorAll(selector);
    for (let i = 0; i < globalMatches.length; i++) {
      const el = globalMatches[i];
      if (el.closest && el.closest('header, #menu-bar, .dialog-backdrop')) continue;
      const cs = getComputedStyle(el);
      const rect = el.getBoundingClientRect();
      if (cs.display !== 'none' && cs.visibility !== 'hidden' && rect.width > 0 && rect.height > 0) {
        return true;
      }
    }

    if (stack) {
      const candidates = stack.querySelectorAll('div, section, aside');
      for (let i = 0; i < candidates.length; i++) {
        const el = candidates[i];
        const t = (el.textContent || '').trim();
        if (t && t.length <= 260 && /剪貼簿\s*\(|返回來源資料夾|取消剪貼簿|前往目標資料夾|clipboard/i.test(t)) {
          return true;
        }
      }
    }

    const text = (document.body && document.body.innerText) || '';
    return /剪貼簿\s*\(|返回來源資料夾|取消剪貼簿/.test(text);
  }

  function hasSelectButtonActive() {
    const selectBtn = document.getElementById('select-button');
    if (!selectBtn) return false;
    if (
      selectBtn.getAttribute('aria-pressed') === 'true' ||
      selectBtn.classList.contains('toggled') ||
      selectBtn.classList.contains('active') ||
      selectBtn.classList.contains('selected')
    ) {
      return true;
    }
    const text = (selectBtn.textContent || '').trim();
    return /取消選擇|結束選擇|退出選擇|cancel selection|exit selection/i.test(text);
  }

  function isInSelectionMode() {
    if (isClipboardActive()) {
      manualSelectionMode = false;
      return false;
    }
    if (hasSelectButtonActive()) return true;

    const menuButtonsText = Array.from(document.querySelectorAll('#menu-bar button, .bottom-bar-stack-positioner button'))
      .map((b) => (b.textContent || '').trim())
      .join(' ');
    if (/全部選擇|全部取消|全選|取消全選|反選|Select all|Deselect all|Invert/i.test(menuButtonsText)) {
      return true;
    }

    const cbs = document.querySelectorAll('ul.dir > li input[type="checkbox"]');
    for (let i = 0; i < cbs.length; i++) {
      const cb = cbs[i];
      if (!cb || !cb.isConnected) continue;
      if (cb.checked) return true;
      const cs = getComputedStyle(cb);
      if (cs.display !== 'none' && cs.visibility !== 'hidden' && parseFloat(cs.opacity || '1') > 0) {
        return true;
      }
    }

    return manualSelectionMode;
  }

  function applyFallbackFilter(query) {
    const q = String(query || '').trim().toLowerCase();
    const items = document.querySelectorAll('ul.dir > li');
    for (let i = 0; i < items.length; i++) {
      const li = items[i];
      if (!li || !li.isConnected) continue;
      if (!q) {
        if (li.style.display === 'none') li.style.removeProperty('display');
        continue;
      }
      const nameEl = li.querySelector('.entry-name') || li;
      const text = (nameEl.textContent || '').toLowerCase();
      if (text.includes(q)) {
        if (li.style.display === 'none') li.style.removeProperty('display');
      } else {
        setStyleIfChanged(li, 'display', 'none');
      }
    }
  }

  function getClipboardNoticeOverlay() {
    const nodes = Array.from(document.querySelectorAll('div, section, aside')).filter((el) => {
      if (!el || !el.isConnected) return false;
      if (el.id === 'filter-bar' || el.id === 'menu-bar') return false;
      if (el.closest('#menu-bar, header')) return false;
      const t = (el.textContent || '').trim();
      if (!t || t.length > 260) return false;
      if (!/剪貼簿|前往目標資料夾|已剪下|貼上|clipboard|paste/i.test(t)) return false;
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      return r.height > 24 && r.height < 220 && cs.display !== 'none' && cs.visibility !== 'hidden';
    });
    return nodes[0] || null;
  }

  function getBottomBarHeightPx() {
    const menuBar = document.getElementById('menu-bar');
    const menuRect = menuBar && menuBar.isConnected ? menuBar.getBoundingClientRect() : null;
    const menuBottomOffset = menuRect && menuRect.height > 20 && menuRect.height < 140
      ? Math.round(window.innerHeight - menuRect.top)
      : 44;
    return menuBottomOffset + 10;
  }

  function ensureOrDeduplicateFilterBar(active) {
    const bars = Array.from(document.querySelectorAll('#filter-bar'));
    if (bars.length > 1) {
      const nativeBar = bars.find((b) => !b.hasAttribute(FALLBACK_ATTR)) || bars[0];
      bars.forEach((b) => { if (b !== nativeBar) b.remove(); });
    }

    let bar = document.getElementById('filter-bar');

    if (!bar && active && document.body) {
      bar = document.createElement('div');
      bar.id = 'filter-bar';
      bar.setAttribute(FALLBACK_ATTR, '1');

      const inp = document.createElement('input');
      inp.type = 'search';
      inp.placeholder = FILTER_PLACEHOLDER;
      inp.setAttribute('aria-label', FILTER_PLACEHOLDER);
      inp.addEventListener('input', () => applyFallbackFilter(inp.value));
      inp.addEventListener('change', () => applyFallbackFilter(inp.value));

      bar.appendChild(inp);
      document.body.appendChild(bar);
    }

    if (bar && active && bar.hasAttribute(FALLBACK_ATTR) && document.body && bar.parentElement !== document.body) {
      document.body.appendChild(bar);
    }

    if (!bar) return null;

    Array.from(bar.querySelectorAll('input[type="checkbox"]')).slice(1).forEach((el) => el.remove());
    Array.from(bar.querySelectorAll('input[type="search"], input[type="text"]')).slice(1).forEach((el) => el.remove());

    return bar;
  }

  function syncSingleFilterBar() {
    const active = isInSelectionMode();
    const bar = ensureOrDeduplicateFilterBar(active);
    if (!bar) {
      wasActive = false;
      return;
    }

    const isFallback = bar.hasAttribute(FALLBACK_ATTR);
    const inp = bar.querySelector('input[type="search"], input[type="text"]');

    if (!active) {
      if (wasActive && inp && inp.value) {
        inp.value = '';
        inp.dispatchEvent(new Event('input', { bubbles: true }));
        inp.dispatchEvent(new Event('change', { bubbles: true }));
      }
      if (isFallback) {
        applyFallbackFilter('');
        bar.remove();
        wasActive = false;
        return;
      }
      wasActive = false;
      bar.classList.remove(ACTIVE_CLASS);
      return;
    }

    wasActive = true;
    bar.classList.add(ACTIVE_CLASS);
    const bottomOffsetPx = getBottomBarHeightPx();

    setStyleIfChanged(bar, 'position', 'fixed');
    setStyleIfChanged(bar, 'left', '50%');
    setStyleIfChanged(bar, 'right', 'auto');
    setStyleIfChanged(bar, 'bottom', `${bottomOffsetPx}px`);
    setStyleIfChanged(bar, 'top', 'auto');
    setStyleIfChanged(bar, 'transform', 'translateX(-50%)');
    setStyleIfChanged(bar, 'display', 'inline-flex');
    setStyleIfChanged(bar, 'justify-content', 'center');
    setStyleIfChanged(bar, 'align-items', 'center');
    setStyleIfChanged(bar, 'width', 'fit-content');
    setStyleIfChanged(bar, 'max-width', 'calc(100vw - 16px)');
    setStyleIfChanged(bar, 'min-height', '40px');
    setStyleIfChanged(bar, 'margin', '0');
    setStyleIfChanged(bar, 'padding', '6px 12px');
    setStyleIfChanged(bar, 'box-sizing', 'border-box');
    setStyleIfChanged(bar, 'opacity', '1');
    setStyleIfChanged(bar, 'visibility', 'visible');
    setStyleIfChanged(bar, 'z-index', getClipboardNoticeOverlay() ? '2147483630' : '2147483638');
    setStyleIfChanged(bar, 'pointer-events', 'auto');
    setStyleIfChanged(bar, 'flex-wrap', 'nowrap');

    if (inp) {
      if (!inp.placeholder) inp.placeholder = FILTER_PLACEHOLDER;
      const isMobile = window.innerWidth <= 720;
      const targetW = isMobile ? 'min(260px, 82vw)' : 'min(460px, 78vw)';
      const maxW = isMobile ? 'min(275px, 86vw)' : 'min(520px, 82vw)';
      setStyleIfChanged(inp, 'display', 'inline-block');
      setStyleIfChanged(inp, 'width', targetW);
      setStyleIfChanged(inp, 'max-width', maxW);
      setStyleIfChanged(inp, 'min-width', '0');
      setStyleIfChanged(inp, 'flex', `0 1 ${targetW}`);
      setStyleIfChanged(inp, 'opacity', '1');
      setStyleIfChanged(inp, 'visibility', 'visible');
      if (isFallback) applyFallbackFilter(inp.value);
    }

    Array.from(bar.children).forEach((child) => {
      if (child === inp) return;
      setStyleIfChanged(child, 'white-space', 'nowrap');
      setStyleIfChanged(child, 'flex-shrink', '0');
      setStyleIfChanged(child, 'writing-mode', 'horizontal-tb');
      child.querySelectorAll('*').forEach((sub) => {
        setStyleIfChanged(sub, 'white-space', 'nowrap');
        setStyleIfChanged(sub, 'writing-mode', 'horizontal-tb');
      });
    });
  }

  let syncTimerId = 0;
  let syncRafId = 0;
  function scheduleSync(delay = 30) {
    if (syncTimerId) clearTimeout(syncTimerId);
    syncTimerId = setTimeout(() => {
      syncTimerId = 0;
      if (syncRafId) return;
      syncRafId = requestAnimationFrame(() => {
        syncRafId = 0;
        syncSingleFilterBar();
      });
    }, delay);
  }

  document.addEventListener(
    'click',
    (e) => {
      const target = e.target && e.target.closest ? e.target.closest('#select-button, button, [role="button"]') : null;
      if (target && target.id === 'select-button') {
        const wasPressed =
          target.getAttribute('aria-pressed') === 'true' ||
          target.classList.contains('toggled') ||
          target.classList.contains('active') ||
          target.classList.contains('selected');
        if (wasPressed || manualSelectionMode) {
          manualSelectionMode = false;
          scheduleSync(40);
        } else {
          manualSelectionMode = true;
          syncSingleFilterBar();
          scheduleSync(80);
        }
        return;
      }
      if (target) {
        const txt = (target.textContent || '').trim();
        if (/取消選擇|結束選擇|退出選擇|全部取消|取消全選|cancel selection|deselect all/i.test(txt)) {
          manualSelectionMode = false;
        }
      }
      scheduleSync(60);
    },
    true
  );

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' || e.key === 'Esc' || e.keyCode === 27) {
      manualSelectionMode = false;
      scheduleSync(40);
    }
  }, true);

  document.addEventListener('change', () => scheduleSync(40), true);

  if (window.__puloScheduler) {
    window.__puloScheduler.registerHook(syncSingleFilterBar);
  }

  window.__puloSyncSingleFilterBar = syncSingleFilterBar;
  window.__puloResetSelectionFilter = () => {
    manualSelectionMode = false;
    wasActive = false;
    const bar = document.getElementById('filter-bar');
    if (bar) {
      bar.classList.remove(ACTIVE_CLASS);
      const inp = bar.querySelector('input[type="search"], input[type="text"]');
      if (inp && inp.value) {
        inp.value = '';
        inp.dispatchEvent(new Event('input', { bubbles: true }));
        inp.dispatchEvent(new Event('change', { bubbles: true }));
      }
      if (bar.hasAttribute(FALLBACK_ATTR)) {
        applyFallbackFilter('');
        bar.remove();
      }
    }
    scheduleSync(20);
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', syncSingleFilterBar, { once: true });
  } else {
    syncSingleFilterBar();
  }
})();

/* ============================================================================
 * 九、選單／彈窗／選擇模式 Esc 快捷退出
 * ============================================================================ */
(() => {
  if (window.__puloEscExitInit) return;
  window.__puloEscExitInit = true;

  function isTextEditingTarget(el) {
    if (!el || !el.closest) return false;
    return Boolean(el.closest('input:not([type="checkbox"]):not([type="radio"]):not([type="button"]):not([type="submit"]), textarea, [contenteditable="true"]'));
  }

  function isVisibleElement(el) {
    if (!el || !el.isConnected) return false;
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity || '1') <= 0) return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  }

  function findCloseButtonInContainer(container) {
    if (!container || !container.querySelectorAll) return null;
    const btns = Array.from(container.querySelectorAll('button, [role="button"]')).filter((b) => !b.disabled && isVisibleElement(b));
    if (btns.length === 0) return null;

    const explicitClose = btns.find((b) => {
      const label = `${b.getAttribute('aria-label') || ''} ${b.getAttribute('title') || ''} ${b.textContent || ''}`.trim();
      return /^(×|✕|✖|關閉|取消|close|cancel)$/i.test(label) || /關閉|取消|close|cancel/i.test(label);
    });
    if (explicitClose) return explicitClose;

    return btns.find((b) => {
      const label = `${b.getAttribute('aria-label') || ''} ${b.getAttribute('title') || ''} ${b.textContent || ''}`.trim();
      return label === '×' || label === '✕' || label === '✖';
    }) || null;
  }

  function releaseFocusIfNeeded(el) {
    try {
      const active = document.activeElement;
      if (active && active !== document.body && (!el || el === active || el.contains(active))) {
        if (typeof active.blur === 'function') active.blur();
      }
    } catch (_) {}
  }

  function tryExitSelectionMode() {
    const selectBtn = document.getElementById('select-button');
    const isPressed = Boolean(
      selectBtn &&
      (
        selectBtn.getAttribute('aria-pressed') === 'true' ||
        selectBtn.classList.contains('toggled') ||
        selectBtn.classList.contains('active') ||
        selectBtn.classList.contains('selected')
      )
    );
    const checkedBoxes = Array.from(document.querySelectorAll('ul.dir > li input[type="checkbox"]')).filter((cb) => cb && cb.checked);
    const hasCheckedBox = checkedBoxes.length > 0;
    const hasVisibleBox = Array.from(document.querySelectorAll('ul.dir > li input[type="checkbox"]')).some(isVisibleElement);

    let handled = false;
    if (hasCheckedBox) {
      checkedBoxes.forEach((cb) => {
        cb.checked = false;
        cb.dispatchEvent(new Event('input', { bubbles: true }));
        cb.dispatchEvent(new Event('change', { bubbles: true }));
      });
      handled = true;
    }

    if (selectBtn && isVisibleElement(selectBtn) && (isPressed || hasCheckedBox || hasVisibleBox)) {
      selectBtn.click();
      releaseFocusIfNeeded(selectBtn);
      handled = true;
    }

    if (handled && typeof window.__puloResetSelectionFilter === 'function') {
      window.__puloResetSelectionFilter();
      setTimeout(() => window.__puloResetSelectionFilter?.(), 60);
    }

    return handled;
  }

  function dismissFloatingMenu(menuEl) {
    if (!menuEl) return;
    const closeBtn = findCloseButtonInContainer(menuEl);
    if (closeBtn) {
      closeBtn.click();
      releaseFocusIfNeeded(menuEl);
      return;
    }

    const targets = [document.activeElement, menuEl].filter(Boolean);
    for (const t of targets) {
      try {
        t.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', keyCode: 27, which: 27, bubbles: true, cancelable: true }));
        t.dispatchEvent(new KeyboardEvent('keyup', { key: 'Escape', code: 'Escape', keyCode: 27, which: 27, bubbles: true, cancelable: true }));
      } catch (_) {}
    }
    releaseFocusIfNeeded(menuEl);

    requestAnimationFrame(() => {
      if (isVisibleElement(menuEl) && document.body) {
        try {
          document.body.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true, view: window }));
          document.body.click();
        } catch (_) {}
      }
    });
  }

  function handleEscKey(e) {
    if (e.key !== 'Escape' && e.key !== 'Esc' && e.keyCode !== 27) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;

    const picker = document.getElementById('pulo-theme-picker');
    if (picker && picker.isConnected) {
      e.preventDefault();
      e.stopPropagation();
      if (typeof window.__puloCloseThemePicker === 'function') {
        window.__puloCloseThemePicker();
      } else {
        picker.remove();
      }
      return;
    }

    const activeEl = document.activeElement;
    if (isTextEditingTarget(activeEl)) {
      const isFilterInput = Boolean(activeEl && activeEl.closest && activeEl.closest('#filter-bar'));
      if (!isFilterInput) return;
      const val = String(activeEl.value || '').trim();
      if (val) {
        activeEl.value = '';
        activeEl.dispatchEvent(new Event('input', { bubbles: true }));
        activeEl.dispatchEvent(new Event('change', { bubbles: true }));
        e.preventDefault();
        e.stopPropagation();
        return;
      }
      releaseFocusIfNeeded(activeEl);
    }

    const backdrops = Array.from(document.querySelectorAll('.dialog-backdrop')).filter(isVisibleElement);
    if (backdrops.length > 0) {
      const topBackdrop = backdrops[backdrops.length - 1];
      const closeBtn = findCloseButtonInContainer(topBackdrop);
      if (closeBtn) {
        e.preventDefault();
        e.stopPropagation();
        closeBtn.click();
        releaseFocusIfNeeded(topBackdrop);
        return;
      }
    }

    const menuSelectors = [
      '[role="menu"]:not(header *):not(#menu-bar *)',
      '[role="listbox"]:not(header *):not(#menu-bar *)',
      '[role="dialog"]:not(header *):not(#menu-bar *)',
      '.popup-menu',
      '.context-menu',
      '.dropdown-menu',
      '.menu-popup',
      '.pulo-context-menu',
      '[class*="popup"]:not(header *):not(#menu-bar *):not(.list-wrapper):not(ul.dir):not(ul.dir *)',
      '[class*="context-menu"]:not(header *):not(#menu-bar *)',
      '[class*="dropdown"]:not(header *):not(#menu-bar *):not(select)'
    ];

    const openMenus = Array.from(document.querySelectorAll(menuSelectors.join(','))).filter((el) => {
      if (!isVisibleElement(el)) return false;
      return !el.closest('#menu-bar, header, ul.dir');
    });

    if (openMenus.length > 0) {
      e.preventDefault();
      e.stopPropagation();
      dismissFloatingMenu(openMenus[openMenus.length - 1]);
      return;
    }

    if (tryExitSelectionMode()) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }

    if (activeEl && activeEl !== document.body && activeEl.matches && activeEl.matches('button, [role="button"]')) {
      releaseFocusIfNeeded(activeEl);
    }
  }

  document.addEventListener('keydown', handleEscKey, true);
  window.addEventListener('keydown', handleEscKey, true);
})();

/* ============================================================================
 * 十、通知浮卡＋純結果通知視窗自動消失與點擊秒關（桌機＋手機）
 * ============================================================================ */
(() => {
  if (window.__puloToastAutoDismissInit) return;
  window.__puloToastAutoDismissInit = true;

  const AUTO_DISMISS_MS = 2500;
  const DIALOG_AUTO_DISMISS_MS = 2500;
  const ALERT_ARC_DURATION_MS = 1200; // 動畫時長(ms)：越大越慢，越小越快
  const ALERT_ARC_DEPTH_Y = 28;      // 弧度深度(px)：往下繞半圓的幅度（建議 18~44）
  const ALERT_ARC_CURVE_X = 10;      // 弧度側擺(px)：左右彎曲感（建議 0~18）
  const ALERT_ARC_START_OFFSET = 86; // 桌機起點距右邊界扣掉的寬度(px)：避開右上 X 鈕
  const MOBILE_ARC_START_OFFSET = 92; // 手機起點距右邊界扣掉的寬度(px)：避開右上 X 鈕
  const MOBILE_DIALOG_SIDE_MARGIN = 24; // 手機彈窗左右留白(px)：越大越窄，看得到左右邊框（建議 20~40）
  const MOBILE_BREAKPOINT_PX = 900;  // 手機寬度判定上限(px)
  const ARC_START_WAIT_MAX_MS = 100; // 等待彈窗真正顯示的上限(ms)，避免停頓太久

  const CLOSE_LABEL_RE = /^(×|✕|✖|x|X|關閉|close)$/i;
  const ALERT_CHECK_STYLE_ID = 'pulo-alert-check-anim-style';

  function ensureAlertCheckAnimStyle() {
    const mobileMaxW = `calc(100vw - ${MOBILE_DIALOG_SIDE_MARGIN * 2}px)`;
    let style = document.getElementById(ALERT_CHECK_STYLE_ID);
    if (!style) {
      style = document.createElement('style');
      style.id = ALERT_CHECK_STYLE_ID;
      (document.head || document.documentElement).appendChild(style);
    }
    style.textContent = `
      body .dialog-backdrop.dialog-alert-info .dialog {
        position: relative !important;
      }
      body .dialog-backdrop.dialog-alert-info .dialog .dialog-icon:not(.pulo-alert-check-wrap):not(.dialog-closer),
      body .dialog-backdrop.dialog-alert-info .dialog [class*="icon"]:not(.pulo-alert-check-wrap):not(.pulo-alert-check-box):not(.dialog-closer):not(svg) {
        display: none !important;
      }
      .pulo-alert-check-wrap {
        position: absolute !important;
        top: 14px !important;
        left: 16px !important;
        z-index: 6 !important;
        margin: 0 !important;
        padding: 0 !important;
        background: transparent !important;
        border: none !important;
        box-shadow: none !important;
        pointer-events: none !important;
      }
      .pulo-alert-check-box {
        width: 22px;
        height: 22px;
        border-radius: 5px;
        border: 1.5px solid var(--card-hover-border, rgba(154, 212, 230, 0.95));
        background: var(--button-bg, rgba(20, 44, 56, 0.92));
        color: var(--text, #eef9fc);
        display: inline-flex;
        align-items: center;
        justify-content: center;
        transform: translate3d(0px, 0px, 0);
        opacity: 1;
      }
      @media (max-width: ${MOBILE_BREAKPOINT_PX}px) {
        body .dialog-backdrop.dialog-alert-info {
          display: flex !important;
          align-items: center !important;
          justify-content: center !important;
          inset: 0 !important;
          width: 100vw !important;
          max-width: 100vw !important;
          padding: 0 ${MOBILE_DIALOG_SIDE_MARGIN}px !important;
          overflow: hidden !important;
          box-sizing: border-box !important;
        }
        body .dialog-backdrop.dialog-alert-info .dialog {
          position: relative !important;
          inset: auto !important;
          left: auto !important;
          right: auto !important;
          transform: none !important;
          width: ${mobileMaxW} !important;
          max-width: ${mobileMaxW} !important;
          min-width: 0 !important;
          margin: 0 auto !important;
          box-sizing: border-box !important;
        }
        .pulo-alert-check-wrap {
          top: 12px !important;
          left: 14px !important;
        }
      }
    `;
  }

  function applyMobileDialogBounds(backdrop, dialog) {
    if (!dialog) return;
    const isMobile = window.innerWidth <= MOBILE_BREAKPOINT_PX;
    if (!isMobile) {
      ['width', 'max-width', 'min-width', 'margin-left', 'margin-right', 'left', 'right'].forEach((prop) => {
        dialog.style.removeProperty(prop);
      });
      return;
    }

    const mobileMaxW = `calc(100vw - ${MOBILE_DIALOG_SIDE_MARGIN * 2}px)`;
    if (backdrop) {
      backdrop.style.setProperty('box-sizing', 'border-box', 'important');
      backdrop.style.setProperty('overflow-x', 'clip', 'important');
    }
    dialog.style.setProperty('box-sizing', 'border-box', 'important');
    dialog.style.setProperty('width', mobileMaxW, 'important');
    dialog.style.setProperty('max-width', mobileMaxW, 'important');
    dialog.style.setProperty('min-width', '0', 'important');
    dialog.style.setProperty('margin-left', 'auto', 'important');
    dialog.style.setProperty('margin-right', 'auto', 'important');
    dialog.style.setProperty('left', 'auto', 'important');
    dialog.style.setProperty('right', 'auto', 'important');
  }

  function hideNativeAlertBang(dialog) {
    if (!dialog) return;
    dialog.querySelectorAll('div, span, i').forEach((el) => {
      if (el.closest('.pulo-alert-check-wrap') || el.classList.contains('dialog-closer')) return;
      if (el.children.length === 0 && (el.textContent || '').trim() === '!') {
        el.style.setProperty('display', 'none', 'important');
      }
    });
  }

  function getArcMetrics(dialog) {
    const isMobile = window.innerWidth <= MOBILE_BREAKPOINT_PX;
    const dialogW = dialog.clientWidth || (isMobile ? 320 : 360);
    const startOffset = isMobile ? MOBILE_ARC_START_OFFSET : ALERT_ARC_START_OFFSET;
    const minStartX = isMobile ? 44 : 56;
    const startX = Math.max(minStartX, dialogW - startOffset);
    const endX = 0;
    const arcDepthY = isMobile ? Math.min(ALERT_ARC_DEPTH_Y, 24) : ALERT_ARC_DEPTH_Y;
    return { startX, endX, arcDepthY };
  }

  function cleanupArcTimers(dialog) {
    if (!dialog) return;
    const box = dialog.querySelector('.pulo-alert-check-box');
    if (!box) return;
    if (box._puloArcRaf) {
      cancelAnimationFrame(box._puloArcRaf);
      box._puloArcRaf = 0;
    }
    if (box._puloArcWaitTimer) {
      clearTimeout(box._puloArcWaitTimer);
      box._puloArcWaitTimer = 0;
    }
  }

  function runTopRightToTopLeftArc(dialog, box) {
    if (!dialog || !box) return;
    cleanupArcTimers(dialog);

    const { startX, endX, arcDepthY } = getArcMetrics(dialog);
    const duration = Math.max(120, ALERT_ARC_DURATION_MS);

    box.style.transform = `translate3d(${startX.toFixed(1)}px, 0px, 0)`;
    box.style.opacity = '0.92';

    let started = false;
    let lastNow = 0;
    box._puloElapsed = 0;

    const step = (now) => {
      if (!box.isConnected || !dialog.isConnected) return;
      if (!lastNow) lastNow = now;

      const frameDelta = Math.min(now - lastNow, 64);
      lastNow = now;

      box._puloElapsed += frameDelta;
      const rawT = Math.min(1, box._puloElapsed / duration);
      const t = rawT < 0.5 ? 4 * rawT * rawT * rawT : 1 - Math.pow(-2 * rawT + 2, 3) / 2;

      const theta = Math.PI * t;
      const linearX = startX + (endX - startX) * t;
      const y = Math.sin(theta) * arcDepthY;
      const x = linearX + Math.cos(theta) * ALERT_ARC_CURVE_X * (1 - t);

      box.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      box.style.opacity = '1';

      if (rawT < 1) {
        box._puloArcRaf = requestAnimationFrame(step);
      } else {
        box._puloElapsed = 0;
        box.style.transform = 'translate3d(0px, 0px, 0)';
        box.style.opacity = '1';
      }
    };

    const begin = () => {
      if (started || !box.isConnected || !dialog.isConnected) return;
      started = true;
      if (box._puloArcWaitTimer) {
        clearTimeout(box._puloArcWaitTimer);
        box._puloArcWaitTimer = 0;
      }
      box._puloArcRaf = requestAnimationFrame(step);
    };

    const isVisible = dialog.offsetParent !== null && getComputedStyle(dialog).opacity !== '0';
    if (isVisible) {
      box._puloArcRaf = requestAnimationFrame(begin);
    } else {
      box._puloArcWaitTimer = setTimeout(begin, ARC_START_WAIT_MAX_MS);
      box._puloArcRaf = requestAnimationFrame(() => {
        if (dialog.offsetParent !== null) begin();
      });
    }
  }

  function decorateAlertInfoCheckmark(targetEl) {
    if (!targetEl || !targetEl.matches || !targetEl.matches('.dialog-backdrop.dialog-alert-info')) return;
    const dialog = targetEl.querySelector('.dialog');
    if (!dialog) return;

    ensureAlertCheckAnimStyle();
    applyMobileDialogBounds(targetEl, dialog);
    hideNativeAlertBang(dialog);

    let wrap = dialog.querySelector('.pulo-alert-check-wrap');
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.className = 'pulo-alert-check-wrap';
      wrap.innerHTML = `
        <span class="pulo-alert-check-box" aria-hidden="true">
          <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="3.5 8.5 6.5 11.5 12.5 4.5"></polyline>
          </svg>
        </span>
      `;
      dialog.appendChild(wrap);
    }

    const box = wrap.querySelector('.pulo-alert-check-box');
    const { startX } = getArcMetrics(dialog);
    box.style.transform = `translate3d(${startX.toFixed(1)}px, 0px, 0)`;
    box.style.opacity = '0.92';
    runTopRightToTopLeftArc(dialog, box);
  }

  function isCloseControl(el) {
    if (!el || !el.matches) return false;
    if (el.matches('.dialog-closer, [data-dismiss]')) return true;
    const label = `${el.getAttribute('aria-label') || ''} ${el.getAttribute('title') || ''} ${el.textContent || ''}`.trim();
    return CLOSE_LABEL_RE.test(label);
  }

  function isPureNoticeDialog(el) {
    if (!el || el.nodeType !== 1) return false;
    if (el.classList && el.classList.contains('file-dialog')) return false;
    const dialog = el.matches('.dialog') ? el : (el.querySelector ? el.querySelector('.dialog') : null);
    if (!dialog) return false;
    if (dialog.closest && dialog.closest('.file-dialog')) return false;
    if (dialog.querySelector('input:not([type="checkbox"]):not([type="radio"]), textarea, select, form')) return false;
    if (dialog.querySelector('ul, ol, menu, [role="menu"], [role="menuitem"], .popup-menu-button')) return false;

    if (el.matches('.dialog-alert-info') || dialog.matches('.dialog-alert-info')) return true;

    const actionBtns = Array.from(dialog.querySelectorAll('button, [role="button"]')).filter((b) => !isCloseControl(b));
    return actionBtns.length === 0;
  }

  function isProtectedModal(el) {
    if (!el || !el.closest) return false;
    if (isPureNoticeDialog(el)) return false;
    return Boolean(el.closest('.file-dialog, .dialog, [role="alertdialog"]'));
  }

  function forceHide(el) {
    if (!el || !el.isConnected) return;
    cleanupArcTimers(el.querySelector ? el.querySelector('.dialog') : el);
    // 立刻切斷點擊穿透，避免關閉收尾期間誤擋下一次勾選
    el.style.setProperty('pointer-events', 'none', 'important');
    el.style.setProperty('visibility', 'hidden', 'important');
    el.style.setProperty('opacity', '0', 'important');
    el.style.setProperty('transition', 'opacity 0.14s ease', 'important');
    setTimeout(() => {
      if (el && el.isConnected) {
        el.style.setProperty('display', 'none', 'important');
      }
    }, 150);
  }

  function dismissElement(el) {
    if (!el || !el.isConnected) return;
    if (el.dataset.puloDismissing === '1') {
      forceHide(el);
      return;
    }
    el.dataset.puloDismissing = '1';

    if (el._puloDismissTimer) {
      clearTimeout(el._puloDismissTimer);
      el._puloDismissTimer = 0;
    }

    cleanupArcTimers(el.querySelector ? el.querySelector('.dialog') : el);
    el.style.setProperty('pointer-events', 'none', 'important');

    const closeBtn =
      el.querySelector('.dialog-closer') ||
      Array.from(el.querySelectorAll('button, [role="button"]')).find(isCloseControl);

    if (closeBtn) {
      try {
        closeBtn.click();
      } catch (_) {}
      setTimeout(() => {
        if (el && el.isConnected) forceHide(el);
      }, 120);
      return;
    }

    forceHide(el);
  }

  function armDismissible(targetEl, delayMs = AUTO_DISMISS_MS) {
    if (!targetEl || targetEl.nodeType !== 1) return;
    if (isProtectedModal(targetEl)) return;
    if (targetEl.dataset.puloToastArmed === '1') return;
    targetEl.dataset.puloToastArmed = '1';

    decorateAlertInfoCheckmark(targetEl);

    targetEl.style.setProperty('cursor', 'pointer', 'important');
    targetEl.addEventListener(
      'click',
      (e) => {
        if (targetEl.dataset.puloDismissing === '1') return;
        const btn = e.target && e.target.closest ? e.target.closest('button, a[href], [role="button"]') : null;
        if (btn && !isCloseControl(btn)) return;
        e.stopPropagation();
        dismissElement(targetEl);
      },
      true
    );

    targetEl._puloDismissTimer = window.setTimeout(() => dismissElement(targetEl), delayMs);
  }

  function scanDismissibles(root = document) {
    const scopes = [document];
    if (root && root.querySelectorAll && root !== document) scopes.push(root);

    scopes.forEach((scope) => {
      scope.querySelectorAll('.toasts .toast, .toasts > div, .toast').forEach((el) => {
        if (el.matches('.toasts')) return;
        armDismissible(el, AUTO_DISMISS_MS);
      });

      scope.querySelectorAll('.dialog-backdrop.dialog-alert-info, .dialog-backdrop').forEach((backdrop) => {
        if (backdrop.dataset && backdrop.dataset.puloDismissing === '1') return;
        if (isPureNoticeDialog(backdrop)) {
          armDismissible(backdrop, DIALOG_AUTO_DISMISS_MS);
        }
      });
    });
  }

  if (window.__puloScheduler) {
    window.__puloScheduler.registerHook(scanDismissibles);
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => scanDismissibles(document), { once: true });
  } else {
    scanDismissibles(document);
  }
})();

/* ============================================================================
 * 十一、前台色系燈箱切換（🫧青霧 Mist / 🟠琥珀 Amber / 🌊海藍 Deep Teal / 🩶冷灰 Cool Gray）
 * ============================================================================ */
(() => {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  if (window.__puloThemeSwitcherInit) return;
  window.__puloThemeSwitcherInit = true;

  const BTN_ID = 'pulo-theme-switch-btn';
  const PICKER_ID = 'pulo-theme-picker';
  const STORAGE_KEY = 'pulo-theme-color-scheme';
  const LONG_PRESS_MS = 500;
  const MOVE_CANCEL_PX = 8;
  const OPEN_GUARD_MS = 300;
  const THEMES = [
    { key: 'mist', icon: '🫧', zh: '青霧', en: 'Mist' },
    { key: 'amber', icon: '🟠', zh: '琥珀', en: 'Amber' },
    { key: 'teal', icon: '🌊', zh: '海藍', en: 'Deep Teal' },
    { key: 'slate', icon: '🩶', zh: '冷灰', en: 'Cool Gray' }
  ];

  let longPressTimer = 0;
  let suppressNextClick = false;
  let activeDocDownListener = null;
  let pickerOpenedAt = 0;
  let pointerStart = null;

  function closeThemePicker() {
    const picker = document.getElementById(PICKER_ID);
    if (picker) picker.remove();
    if (activeDocDownListener) {
      document.removeEventListener('pointerdown', activeDocDownListener, true);
      activeDocDownListener = null;
    }
    pickerOpenedAt = 0;
  }

  window.__puloCloseThemePicker = closeThemePicker;

  function openThemePicker(anchorBtn) {
    closeThemePicker();
    const en = isEnglishUi();
    const picker = document.createElement('div');
    picker.id = PICKER_ID;
    picker.setAttribute('role', 'menu');
    picker.style.setProperty('pointer-events', 'auto', 'important');
    picker.style.setProperty('z-index', '2147483647', 'important');

    THEMES.forEach((t) => {
      const itemBtn = document.createElement('button');
      itemBtn.type = 'button';
      const label = en ? t.en : t.zh;
      itemBtn.textContent = `${t.icon} ${label}`;
      itemBtn.dataset.active = t.key === currentTheme ? '1' : '0';
      itemBtn.addEventListener('pointerdown', (ev) => {
        ev.stopPropagation();
      });
      itemBtn.addEventListener('click', (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        applyTheme(t.key, true);
        closeThemePicker();
      });
      picker.appendChild(itemBtn);
    });

    (document.body || document.documentElement).appendChild(picker);
    pickerOpenedAt = Date.now();

    const rect = anchorBtn ? anchorBtn.getBoundingClientRect() : null;
    if (rect) {
      const pRect = picker.getBoundingClientRect();
      const left = Math.min(
        Math.max(12, rect.left + rect.width / 2 - pRect.width / 2),
        Math.max(12, window.innerWidth - pRect.width - 12)
      );
      const bottom = Math.max(56, window.innerHeight - rect.top + 8);
      picker.style.left = `${left}px`;
      picker.style.bottom = `${bottom}px`;
    }

    activeDocDownListener = (ev) => {
      if (Date.now() - pickerOpenedAt < OPEN_GUARD_MS) return;
      const target = ev.target;
      if (picker.contains(target)) return;
      if (anchorBtn && (target === anchorBtn || anchorBtn.contains(target))) return;
      closeThemePicker();
    };
    document.addEventListener('pointerdown', activeDocDownListener, true);
  }

  function normalizeTheme(val) {
    if (!val) return 'mist';
    const k = String(val).trim().toLowerCase();
    return THEMES.some((t) => t.key === k) ? k : 'mist';
  }

  function loadSavedTheme() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return normalizeTheme(raw);
    } catch (_) {}
    return 'mist';
  }

  function saveTheme(key) {
    try { localStorage.setItem(STORAGE_KEY, normalizeTheme(key)); } catch (_) {}
  }

  function isEnglishUi() {
    const lang = (document.documentElement.getAttribute('lang') || '').toLowerCase();
    if (lang.startsWith('en')) return true;
    if (lang.startsWith('zh')) return false;

    try {
      if (typeof HFS !== 'undefined' && HFS.state) {
        const l = String(HFS.state.lang || HFS.state.locale || '').toLowerCase();
        if (l.startsWith('en')) return true;
        if (l.startsWith('zh')) return false;
      }
    } catch (_) {}

    const statsText = ((document.getElementById('folder-stats') || {}).textContent || '').trim();
    if (/\b(folders?|files?|bytes?)\b/i.test(statsText) && !/資料夾|檔案|目錄/.test(statsText)) return true;

    const txt = Array.from(document.querySelectorAll('header button, #menu-bar button'))
      .map((el) => (el.textContent || '').trim())
      .join(' ');
    return /\b(Upload|Search|Options|Select|Delete|Cut|Zip|Login|Logout)\b/i.test(txt) &&
      !/上傳|搜尋|選項|選擇|刪除|剪下|登入|登出/.test(txt);
  }

  let currentTheme = loadSavedTheme();

  function applyTheme(key, persist = false) {
    currentTheme = normalizeTheme(key);
    if (persist) saveTheme(currentTheme);

    if (document.documentElement && document.documentElement.dataset.puloTheme !== currentTheme) {
      document.documentElement.dataset.puloTheme = currentTheme;
    }
    if (document.body && document.body.dataset.puloTheme !== currentTheme) {
      document.body.dataset.puloTheme = currentTheme;
    }
    updateButtonLabel();
  }

  function cycleNextTheme() {
    const idx = THEMES.findIndex((t) => t.key === currentTheme);
    const next = THEMES[(idx + 1) % THEMES.length] || THEMES[0];
    applyTheme(next.key, true);
  }

  function getThemeItem(themeKey) {
    return THEMES.find((t) => t.key === themeKey) || THEMES[0];
  }

  function updateButtonLabel() {
    const btn = document.getElementById(BTN_ID);
    if (!btn) return;
    const en = isEnglishUi();
    const item = getThemeItem(currentTheme);
    const label = en ? item.en : item.zh;

    btn.dataset.themeKey = currentTheme;

    let iconSpan = btn.querySelector('.pulo-theme-icon');
    if (!iconSpan) {
      iconSpan = document.createElement('span');
      iconSpan.className = 'pulo-theme-icon';
      iconSpan.setAttribute('aria-hidden', 'true');
      btn.insertBefore(iconSpan, btn.firstChild);
    }
    if (iconSpan.textContent !== item.icon) iconSpan.textContent = item.icon;

    let textSpan = btn.querySelector('.pulo-theme-label');
    if (!textSpan) {
      textSpan = document.createElement('span');
      textSpan.className = 'pulo-theme-label';
      btn.appendChild(textSpan);
    }
    if (textSpan.textContent !== label) textSpan.textContent = label;

    const title = en ? `Color theme: ${item.icon} ${label}` : `色系：${item.icon} ${label}`;
    btn.title = title;
    btn.setAttribute('aria-label', title);
  }

  function syncMenuBarSlots() {
    const menuBar = document.getElementById('menu-bar');
    if (!menuBar) return;

    let btn = document.getElementById(BTN_ID);
    if (!btn) {
      btn = document.createElement('button');
      btn.id = BTN_ID;
      btn.type = 'button';

      const cancelLongPress = () => {
        if (longPressTimer) {
          clearTimeout(longPressTimer);
          longPressTimer = 0;
        }
        pointerStart = null;
      };

      btn.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        e.stopPropagation();
        cancelLongPress();
        suppressNextClick = true;
        openThemePicker(btn);
      });

      btn.addEventListener('pointerdown', (e) => {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        cancelLongPress();
        suppressNextClick = false;
        pointerStart = { x: e.clientX, y: e.clientY };
        longPressTimer = window.setTimeout(() => {
          longPressTimer = 0;
          pointerStart = null;
          suppressNextClick = true;
          openThemePicker(btn);
        }, LONG_PRESS_MS);
      });

      btn.addEventListener('pointermove', (e) => {
        if (!longPressTimer || !pointerStart) return;
        if (Math.hypot(e.clientX - pointerStart.x, e.clientY - pointerStart.y) > MOVE_CANCEL_PX) {
          cancelLongPress();
        }
      });

      btn.addEventListener('pointerup', cancelLongPress);
      btn.addEventListener('pointercancel', cancelLongPress);

      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (suppressNextClick) {
          suppressNextClick = false;
          return;
        }
        closeThemePicker();
        cycleNextTheme();
      });
    }

    if (menuBar.firstElementChild !== btn) {
      menuBar.insertBefore(btn, menuBar.firstElementChild);
    }

    const host = btn.parentElement === menuBar ? btn : btn.parentElement;
    if (host && host.parentElement === menuBar) {
      if (menuBar.firstElementChild !== host) {
        menuBar.insertBefore(host, menuBar.firstElementChild);
      }
      host.style.setProperty('order', '-999', 'important');
      host.style.setProperty('flex', '1 1 0', 'important');
      host.style.setProperty('min-width', '0', 'important');
    }

    btn.style.setProperty('order', '-999', 'important');
    btn.style.setProperty('flex', '1 1 0', 'important');
    btn.style.setProperty('min-width', '0', 'important');
    btn.style.setProperty('width', '100%', 'important');

    Array.from(menuBar.children).forEach((child) => {
      if (child !== host) {
        child.style.setProperty('flex', '1 1 0', 'important');
        child.style.setProperty('min-width', '0', 'important');
      }
    });

    updateButtonLabel();
  }

  if (window.__puloScheduler) {
    window.__puloScheduler.registerHook(syncMenuBarSlots);
  }

  function boot() {
    applyTheme(currentTheme, false);
    syncMenuBarSlots();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
  window.addEventListener('load', boot, { once: true });
})();

/* ============================================================================
 * 十二、手機端對話框防掉下、剪貼簿／通知固定與殘留遮罩解鎖
 * ============================================================================ */
(() => {
  if (window.__puloMobileModalGuardInit) return;
  window.__puloMobileModalGuardInit = true;

  const STYLE_ID = 'pulo-mobile-clipboard-pin-style';
  const CARD_ATTR = 'data-pulo-clipboard-card';
  const MODAL_SELECTOR = [
    '.dialog-backdrop',
    '.dialog',
    '[role="dialog"]',
    '[role="alertdialog"]',
    '.modal-backdrop',
    '.confirm-dialog'
  ].join(',');

  const isAdminRoute =
    /\/~?(admin|config|manage|api)(?:\/|$)/i.test(location.pathname) ||
    /(?:^|[?#&])admin\b/i.test(location.hash);

  let cachedCard = null;
  let burstRafId = 0;
  let unlockTimers = [];
  const lastCssVar = new Map();
  const lastStyleMap = new WeakMap();

  function setCssVarIfChanged(name, value) {
    if (lastCssVar.get(name) === value) return;
    lastCssVar.set(name, value);
    document.documentElement.style.setProperty(name, value);
  }

  function setStyleIfChanged(el, prop, value, priority = 'important') {
    if (!el || !el.style) return;
    let map = lastStyleMap.get(el);
    if (!map) {
      map = new Map();
      lastStyleMap.set(el, map);
    }
    const key = `${prop}|${priority}`;
    if (map.get(key) === value) return;
    map.set(key, value);
    el.style.setProperty(prop, value, priority);
  }

  function ensureClipPinStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      @media (max-width: 720px) {
        .bottom-bar-stack-positioner {
          pointer-events: none !important;
        }
        #menu-bar {
          pointer-events: auto !important;
          z-index: 2147483635 !important;
        }
        .list-wrapper {
          padding-bottom: calc(var(--pulo-clip-bottom, 120px) + 125px) !important;
        }
        .toasts {
          position: fixed !important;
          top: var(--pulo-toast-top, 64px) !important;
          bottom: auto !important;
          left: 50% !important;
          right: auto !important;
          transform: translateX(-50%) !important;
          width: min(92vw, 420px) !important;
          max-width: calc(100vw - 16px) !important;
          display: flex !important;
          flex-direction: column !important;
          align-items: center !important;
          gap: 6px !important;
          z-index: 2147483646 !important;
          pointer-events: none !important;
        }
        .toasts .toast,
        .toasts > div,
        .toast {
          pointer-events: auto !important;
          position: relative !important;
          top: auto !important;
          bottom: auto !important;
          left: auto !important;
          right: auto !important;
          transform: none !important;
          max-width: 100% !important;
        }
        [${CARD_ATTR}="1"] {
          pointer-events: auto !important;
          position: fixed !important;
          top: auto !important;
          bottom: var(--pulo-clip-bottom, 66px) !important;
          left: 50% !important;
          right: auto !important;
          transform: translateX(-50%) !important;
          width: min(94vw, 420px) !important;
          max-width: calc(100vw - 16px) !important;
          min-height: 68px !important;
          max-height: 84px !important;
          overflow: hidden !important;
          display: flex !important;
          flex-direction: row !important;
          flex-wrap: wrap !important;
          align-items: center !important;
          justify-content: space-between !important;
          gap: 4px 6px !important;
          padding: 6px 8px !important;
          border-radius: 12px !important;
          box-sizing: border-box !important;
          z-index: 2147483640 !important;
          opacity: 1 !important;
          visibility: visible !important;
        }
        [${CARD_ATTR}="1"] > * {
          writing-mode: horizontal-tb !important;
          white-space: nowrap !important;
          flex: 0 0 auto !important;
          width: auto !important;
          max-width: none !important;
          margin: 0 !important;
        }
        [${CARD_ATTR}="1"] > :first-child {
          flex: 1 1 100% !important;
          min-width: 0 !important;
          font-size: 0.92rem !important;
          line-height: 1.2 !important;
          overflow: hidden !important;
          text-overflow: ellipsis !important;
        }
        [${CARD_ATTR}="1"] button,
        [${CARD_ATTR}="1"] [role="button"] {
          flex: 1 1 0 !important;
          min-width: 40px !important;
          height: 30px !important;
          padding: 0 6px !important;
          display: inline-flex !important;
          align-items: center !important;
          justify-content: center !important;
        }
      }
    `;
    (document.head || document.documentElement).appendChild(style);
  }

  function ensureBottomMenuBarVisible() {
    const menuBar = document.getElementById('menu-bar');
    if (!menuBar || !menuBar.isConnected) return;
    const cs = getComputedStyle(menuBar);
    if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity || '1') === 0) {
      setStyleIfChanged(menuBar, 'display', 'flex');
      setStyleIfChanged(menuBar, 'visibility', 'visible');
      setStyleIfChanged(menuBar, 'opacity', '1');
    }
    setStyleIfChanged(menuBar, 'pointer-events', 'auto');
    setStyleIfChanged(menuBar, 'z-index', '2147483635');
  }

  function getBarBottomOffset(id) {
    const el = document.getElementById(id);
    if (!el || !el.isConnected) return 0;
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden') return 0;
    const r = el.getBoundingClientRect();
    if (r.height < 14) return 0;
    return Math.round(window.innerHeight - r.top);
  }

  function isMenuBarOrAncestor(el) {
    if (!el) return true;
    if (el.id === 'menu-bar' || el.id === 'filter-bar' || el.id === 'pulo-drag-selection-box') return true;
    if (el.closest && el.closest('#menu-bar, header, #filter-bar, .dialog-backdrop')) return true;
    if (el.querySelector && el.querySelector('#menu-bar')) return true;
    return false;
  }

  function isClipboardText(text) {
    if (!text) return false;
    const t = text.trim();
    if (!t || t.length > 260) return false;
    return /剪貼簿\s*\(|返回來源資料夾|取消剪貼簿|前往目標資料夾|已剪下|clipboard/i.test(t);
  }

  function findClipboardCard() {
    const exact = document.getElementById('clipBar');
    if (exact && exact.isConnected && !exact.querySelector('#pulo-theme-switch-btn')) {
      cachedCard = exact;
      return exact;
    }

    if (
      cachedCard &&
      cachedCard.isConnected &&
      !isMenuBarOrAncestor(cachedCard) &&
      !cachedCard.querySelector('#pulo-theme-switch-btn') &&
      isClipboardText(cachedCard.textContent || '')
    ) {
      return cachedCard;
    }

    const stack = document.querySelector('.bottom-bar-stack-positioner');
    const pools = [
      ...(stack ? Array.from(stack.querySelectorAll('div, section, aside')) : []),
      ...Array.from(document.querySelectorAll('[class*="clipboard"], [id*="clip"], div, section, aside'))
    ];

    let best = null;
    let bestLen = Infinity;

    for (const el of pools) {
      if (!el || !el.isConnected || isMenuBarOrAncestor(el)) continue;
      if (el.id === 'pulo-view-toggle-btn' || el.id === 'pulo-theme-switch-btn') continue;
      if (el.querySelector && el.querySelector('#pulo-theme-switch-btn')) continue;
      if (el.classList && (el.classList.contains('toasts') || el.classList.contains('toast'))) continue;
      const t = (el.textContent || '').trim();
      if (!isClipboardText(t)) continue;
      const btnCount = el.querySelectorAll ? el.querySelectorAll('button, [role="button"]').length : 0;
      if (btnCount === 0 && !/剪貼簿\s*\(|返回來源資料夾|取消剪貼簿/i.test(t)) continue;
      if (t.length < bestLen) {
        best = el;
        bestLen = t.length;
      }
    }

    cachedCard = best;
    return best;
  }

  function getTopHeaderOffset() {
    const header = document.querySelector('header');
    if (!header || !header.isConnected) return 64;
    const r = header.getBoundingClientRect();
    if (r.height < 16) return 64;
    return Math.max(56, Math.round(r.bottom + 8));
  }

  function pinToastsConsistently() {
    const vh = window.innerHeight || document.documentElement.clientHeight || 0;
    const vw = window.innerWidth || document.documentElement.clientWidth || 0;
    if (!vh || !vw || vw > 720) return;

    const toastsEl = document.querySelector('.toasts');
    if (!toastsEl || !toastsEl.isConnected) return;

    const topOffset = getTopHeaderOffset();
    setCssVarIfChanged('--pulo-toast-top', `${topOffset}px`);

    setStyleIfChanged(toastsEl, 'position', 'fixed');
    setStyleIfChanged(toastsEl, 'top', `${topOffset}px`);
    setStyleIfChanged(toastsEl, 'bottom', 'auto');
    setStyleIfChanged(toastsEl, 'left', '50%');
    setStyleIfChanged(toastsEl, 'right', 'auto');
    setStyleIfChanged(toastsEl, 'transform', 'translateX(-50%)');
    setStyleIfChanged(toastsEl, 'width', 'min(92vw, 420px)');
    setStyleIfChanged(toastsEl, 'max-width', 'calc(100vw - 16px)');
    setStyleIfChanged(toastsEl, 'z-index', '2147483646');
    setStyleIfChanged(toastsEl, 'pointer-events', 'none');

    Array.from(toastsEl.children).forEach((child) => {
      if (!child || !child.isConnected) return;
      setStyleIfChanged(child, 'position', 'relative');
      setStyleIfChanged(child, 'top', 'auto');
      setStyleIfChanged(child, 'bottom', 'auto');
      setStyleIfChanged(child, 'left', 'auto');
      setStyleIfChanged(child, 'right', 'auto');
      setStyleIfChanged(child, 'transform', 'none');
      setStyleIfChanged(child, 'pointer-events', 'auto');
    });
  }

  function pinClipboardCardAboveMenuBar() {
    const vh = window.innerHeight || document.documentElement.clientHeight || 0;
    const vw = window.innerWidth || document.documentElement.clientWidth || 0;
    if (!vh || !vw || vw > 720) return;

    ensureClipPinStyle();
    ensureBottomMenuBarVisible();

    const menuOffset = getBarBottomOffset('menu-bar') || 54;
    const filterEl = document.getElementById('filter-bar');
    let filterBottomOffset = 0;
    if (filterEl && filterEl.isConnected && filterEl.classList.contains('pulo-selection-filter-active')) {
      const fr = filterEl.getBoundingClientRect();
      const fcs = getComputedStyle(filterEl);
      if (fr.height > 16 && fcs.display !== 'none' && fcs.visibility !== 'hidden') {
        filterBottomOffset = Math.round(window.innerHeight - fr.bottom) + fr.height;
      }
    }
    const targetBottom = (filterBottomOffset > menuOffset ? filterBottomOffset : menuOffset) + 10;
    setCssVarIfChanged('--pulo-clip-bottom', `${targetBottom}px`);

    const card = findClipboardCard();
    if (card) {
      if (card.getAttribute(CARD_ATTR) !== '1') card.setAttribute(CARD_ATTR, '1');
      setStyleIfChanged(card, 'position', 'fixed');
      setStyleIfChanged(card, 'top', 'auto');
      setStyleIfChanged(card, 'bottom', `${targetBottom}px`);
      setStyleIfChanged(card, 'left', '50%');
      setStyleIfChanged(card, 'right', 'auto');
      setStyleIfChanged(card, 'transform', 'translateX(-50%)');
      setStyleIfChanged(card, 'width', 'min(94vw, 420px)');
      setStyleIfChanged(card, 'max-width', 'calc(100vw - 16px)');
      setStyleIfChanged(card, 'min-height', '68px');
      setStyleIfChanged(card, 'max-height', '84px');
      setStyleIfChanged(card, 'overflow', 'hidden');
      setStyleIfChanged(card, 'display', 'flex');
      setStyleIfChanged(card, 'flex-direction', 'row');
      setStyleIfChanged(card, 'flex-wrap', 'wrap');
      setStyleIfChanged(card, 'align-items', 'center');
      setStyleIfChanged(card, 'justify-content', 'space-between');
      setStyleIfChanged(card, 'gap', '4px 6px');
      setStyleIfChanged(card, 'padding', '6px 8px');
      setStyleIfChanged(card, 'border-radius', '12px');
      setStyleIfChanged(card, 'box-sizing', 'border-box');
      setStyleIfChanged(card, 'z-index', '2147483640');
      setStyleIfChanged(card, 'opacity', '1');
      setStyleIfChanged(card, 'visibility', 'visible');
      setStyleIfChanged(card, 'pointer-events', 'auto');
    }

    pinToastsConsistently();
  }

  function getSafeBottomReserve() {
    const menuTopOffset = getBarBottomOffset('menu-bar') || 54;
    const filterTopOffset = getBarBottomOffset('filter-bar');
    return Math.max(84, menuTopOffset + 12, filterTopOffset + 12);
  }

  function isElementDead(el, cs) {
    const r = el.getBoundingClientRect();
    if (cs.display === 'none' || cs.visibility === 'hidden' || r.width === 0 || r.height === 0) {
      return true;
    }
    return Number(cs.opacity) <= 0.05 && cs.pointerEvents === 'none';
  }

  function isDeadBackdrop(el) {
    const cs = getComputedStyle(el);
    if (isElementDead(el, cs)) return true;

    const dlg = el.querySelector('.dialog');
    if (!dlg) return false;

    const dcs = getComputedStyle(dlg);
    return isElementDead(dlg, dcs);
  }

  function restoreBodyScroll() {
    const dialogState = window.__puloDialogState;
    const body = document.body;
    const html = document.documentElement;
    if (!body || !html) return;

    const fallbackTop = Math.abs(parseInt(body.style.top, 10) || 0);
    const lockedTop = dialogState && dialogState.isLocked
      ? (dialogState.savedScrollY || fallbackTop)
      : fallbackTop;

    if (dialogState) {
      dialogState.clearPending();
      if (typeof dialogState.setBackgroundLock === 'function') {
        if (!dialogState.isLocked) {
          dialogState.savedScrollY = lockedTop;
          dialogState.isLocked = true;
        }
        dialogState.setBackgroundLock(false);
      } else {
        dialogState.isLocked = false;
        dialogState.savedScrollY = 0;
      }
    }

    html.classList.remove('pulo-dialog-open');
    body.classList.remove('pulo-dialog-open');

    ['position', 'overflow', 'overflow-x', 'overflow-y', 'width', 'left', 'right', 'top'].forEach((prop) => {
      body.style.removeProperty(prop);
    });

    if (lockedTop > 0 && (window.scrollY || window.pageYOffset || 0) !== lockedTop) {
      requestAnimationFrame(() => window.scrollTo({ top: lockedTop, behavior: 'instant' }));
    }
  }

  function forceUnlockDialogScroll() {
    if (isAdminRoute) return;

    const allBackdrops = Array.from(document.querySelectorAll('.dialog-backdrop'));
    const fileBackdrops = allBackdrops.filter((el) => el.classList.contains('file-dialog'));
    const otherBackdrops = allBackdrops.filter((el) => !el.classList.contains('file-dialog'));

    if (otherBackdrops.some((el) => !isDeadBackdrop(el))) return;

    const aliveFiles = fileBackdrops.filter((el) => !isDeadBackdrop(el));
    const deadFiles = fileBackdrops.filter((el) => isDeadBackdrop(el));

    if (aliveFiles.length === 0 && deadFiles.length > 0) {
      deadFiles.forEach((el) => el.remove());
    }

    const remaining = Array.from(document.querySelectorAll('.dialog-backdrop'));
    const hasAnyAlive = remaining.some((el) => !isDeadBackdrop(el));
    const hasLock =
      document.documentElement.classList.contains('pulo-dialog-open') ||
      document.body.classList.contains('pulo-dialog-open') ||
      getComputedStyle(document.body).position === 'fixed';

    if (!hasAnyAlive && hasLock) {
      restoreBodyScroll();
    }
  }

  function clearUnlockTimers() {
    unlockTimers.forEach((id) => clearTimeout(id));
    unlockTimers = [];
  }

  function scheduleUnlock(delays = [80, 350, 900, 2650]) {
    clearUnlockTimers();
    unlockTimers = delays.map((ms) => setTimeout(forceUnlockDialogScroll, ms));
  }

  window.forceUnlockDialogScroll = forceUnlockDialogScroll;

  function guardModals() {
    const vh = window.innerHeight || document.documentElement.clientHeight || 0;
    const vw = window.innerWidth || document.documentElement.clientWidth || 0;
    if (!vh || !vw) return;

    ensureBottomMenuBarVisible();
    pinClipboardCardAboveMenuBar();

    const isMobile = vw <= 720;
    const bottomReserve = getSafeBottomReserve();

    document.querySelectorAll(MODAL_SELECTOR).forEach((el) => {
      if (!el || !el.isConnected || isMenuBarOrAncestor(el)) return;

      const isBackdrop =
        el.classList.contains('dialog-backdrop') ||
        el.classList.contains('modal-backdrop') ||
        Boolean(el.querySelector && el.querySelector('.dialog'));

      if (isBackdrop) {
        setStyleIfChanged(el, 'position', 'fixed');
        setStyleIfChanged(el, 'inset', '0');
        setStyleIfChanged(el, 'display', 'flex');
        setStyleIfChanged(el, 'justify-content', 'center');
        setStyleIfChanged(el, 'padding', isMobile ? `24px 14px ${bottomReserve}px 14px` : '16px');
        setStyleIfChanged(el, 'box-sizing', 'border-box');
        setStyleIfChanged(el, 'z-index', '2147483647');

        const inner = el.querySelector('.dialog, [role="dialog"], [role="alertdialog"]');
        if (inner) {
          const isOptions = Boolean(
            el.classList.contains('options-dialog') ||
            (el.closest && el.closest('.options-dialog')) ||
            (inner.closest && inner.closest('.options-dialog'))
          );
          const baseMaxH = Math.max(200, vh - bottomReserve - 40);
          const targetMaxH = (!isMobile && isOptions) ? Math.min(baseMaxH, 520) : baseMaxH;

          setStyleIfChanged(inner, 'position', 'relative');
          setStyleIfChanged(inner, 'top', 'auto');
          setStyleIfChanged(inner, 'bottom', 'auto');
          setStyleIfChanged(inner, 'left', 'auto');
          setStyleIfChanged(inner, 'right', 'auto');
          setStyleIfChanged(inner, 'transform', 'none');
          setStyleIfChanged(inner, 'max-height', `${targetMaxH}px`);
          setStyleIfChanged(inner, 'overflow', 'auto');
          setStyleIfChanged(inner, 'z-index', '2147483647');
        }
      }
    });

    forceUnlockDialogScroll();
  }

  function burstGuard() {
    cachedCard = null;
    if (burstRafId) return;
    burstRafId = requestAnimationFrame(() => {
      burstRafId = 0;
      guardModals();
    });
  }

  document.addEventListener('click', (e) => {
    const btn = e.target && e.target.closest ? e.target.closest('button, a, [role="button"]') : null;
    if (btn) {
      const txt = `${btn.title || ''} ${btn.getAttribute('aria-label') || ''} ${btn.textContent || ''}`;
      if (/剪貼簿|cut|選擇|select|回上|上一|主頁|首頁|home|back/i.test(txt) || btn.closest('ul.dir')) {
        burstGuard();
      }
    }

    const inFileDialog = e.target && e.target.closest ? e.target.closest('.dialog-backdrop.file-dialog') : null;
    if (!inFileDialog) return;
    const closeBtn = e.target.closest('.close, [aria-label*="close" i], button');
    const isClose =
      closeBtn &&
      (closeBtn.matches('.close') || ['x', '✕', '×'].includes((closeBtn.textContent || '').trim().toLowerCase()));
    scheduleUnlock(isClose ? [80, 350, 900, 2650] : [220, 850]);
  }, true);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') scheduleUnlock([80, 350, 900]);
  });

  document.addEventListener('transitionend', (e) => {
    if (e.target && e.target.closest && e.target.closest('.dialog-backdrop.file-dialog')) {
      scheduleUnlock([60, 300]);
    }
  }, true);

  window.addEventListener('popstate', burstGuard, { passive: true });
  window.addEventListener('hashchange', burstGuard, { passive: true });

  ensureClipPinStyle();
  guardModals();

  if (window.__puloScheduler) {
    window.__puloScheduler.registerHook(guardModals);
  }
})();

/* ============================================================================
 * 十三、除錯小工具：一鍵重置 Pulo 偏好設定
 * ============================================================================ */
(() => {
  if (window.__puloPrefsResetInit) return;
  window.__puloPrefsResetInit = true;

  const LOCAL_KEYS = [
    'pulo-theme-tile-size',
    'pulo-theme-list-scale',
    'pulo-theme-view-mode',
    'pulo-theme-color-scheme',
    'pulo-theme-last-username'
  ];
  const SESSION_KEYS = [
    'pulo-theme-last-username',
    '__puloFolderIconAvailable'
  ];

  function resetPuloPrefs({ reload = false } = {}) {
    LOCAL_KEYS.forEach((k) => {
      try { localStorage.removeItem(k); } catch (_) {}
    });
    SESSION_KEYS.forEach((k) => {
      try { sessionStorage.removeItem(k); } catch (_) {}
    });
    if (typeof window.__puloCloseThemePicker === 'function') {
      try { window.__puloCloseThemePicker(); } catch (_) {}
    }
    console.info('[pulo] 已清除偏好設定:', LOCAL_KEYS);
    if (reload) {
      location.reload();
    }
  }

  window.resetPuloPrefs = resetPuloPrefs;
})();

/**
 * ============================================================================
 * 十四、 內建右鍵檔案選單模組（免另掛插件）
 * 行為設計：
 *   1. 主區空白處右鍵：放行，維持瀏覽器原生右鍵選單
 *   2. 目錄項目（資料夾 / 檔案）右鍵：攔截並觸發 HFS 檔案選單
 *   3. 保留逃生口：Shift / Alt / Ctrl 組合鍵、輸入框、彈窗、播放器內放行
 * ============================================================================ */
(function () {
  if (window.__puloRightClickFileMenuV2) return;
  window.__puloRightClickFileMenuV2 = true;

  let busy = false;

  function isBypass(target) {
    return !!target.closest(
      'input, textarea, select, [contenteditable="true"], .dialog, .dialog-backdrop, #menu-bar, header, .toasts'
    );
  }

  function openFolderMenu(row, ev) {
    const btn = row.querySelector('.popup-menu-button, .file-menu-button');
    if (!btn) return false;
    btn.dispatchEvent(new MouseEvent('click', {
      bubbles: true,
      cancelable: true,
      clientX: ev.clientX,
      clientY: ev.clientY
    }));
    return true;
  }

  function tryDispatchSequence(el, ev) {
    if (!el) return;
    const opts = {
      bubbles: true,
      cancelable: true,
      view: window,
      clientX: ev.clientX,
      clientY: ev.clientY,
      button: 0
    };
    try { el.dispatchEvent(new PointerEvent('pointerdown', opts)); } catch (_) {}
    el.dispatchEvent(new MouseEvent('mousedown', opts));
    el.dispatchEvent(new MouseEvent('mouseup', opts));
    el.dispatchEvent(new MouseEvent('click', opts));
  }

  document.addEventListener('contextmenu', function (ev) {
    if (ev.shiftKey || ev.altKey || ev.ctrlKey) return;
    if (isBypass(ev.target)) return;

    const row = ev.target.closest('ul.dir > li');
    if (!row) return;

    if (busy) {
      ev.preventDefault();
      return;
    }

    if (row.classList.contains('folder') && openFolderMenu(row, ev)) {
      ev.preventDefault();
      ev.stopPropagation();
      busy = true;
      setTimeout(() => { busy = false; }, 140);
      return;
    }

    const link = row.querySelector('a[href]');
    if (!link) return;

    ev.preventDefault();
    ev.stopPropagation();
    busy = true;

    const beforeCount = document.querySelectorAll('.dialog-backdrop.file-dialog').length;
    tryDispatchSequence(row.querySelector('.entry-name') || link, ev);

    setTimeout(() => {
      const afterCount = document.querySelectorAll('.dialog-backdrop.file-dialog').length;
      if (afterCount === beforeCount) {
        busy = false;
      } else {
        busy = false;
      }
    }, 140);
  }, true);
})();
