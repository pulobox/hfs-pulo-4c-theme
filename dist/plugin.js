/**
* ============================================================================
* PULO THEME FOR HFS 3 — 青霧 琥珀 海藍 冷灰 璃窗介面 Pulo 4c Theme
* 統籌構思・UI 體驗規劃・提示詞工程：Pulo (pulobox)
* 全新架構操刀・智慧核心與介面精雕：Google Gemini
* ============================================================================
*/

const fs = require('fs');

exports.version = '1.0';
exports.description = 'Pulo 4c Theme — 青霧 琥珀 海藍 冷灰 璃窗介面，支援 Ctrl + 滾輪與雙指縮放磁磚/A 4-theme glass interface (Mist, Amber, Deep Teal, Cool Gray) with Ctrl + wheel and pinch zoom.';
exports.apiRequired = 1;
exports.repo = 'pulobox/hfs-pulo-4c-theme';
exports.frontend_css = 'style.css';
exports.frontend_js = ['client.js'];

exports.changelog = [
    { "version": 1.1, "message": "- Fix desktop file menu auto-expansion squeezing right-side info" }
];

const imageFileMask = '*.png|*.ico|*.jpg|*.jpeg|*.gif|*.svg';

exports.config = {
  folderIcon: {
    frontend: true,
    type: 'real_path',
    fileMask: imageFileMask,
    label: '資料夾圖示',
    helperText: '點右側 ▲ 選擇本機圖示檔案（留空則使用預設圖示）',
    defaultValue: '',
  },
};

function getFileStat(filePath) {
  try {
    const stat = fs.statSync(filePath);
    return stat.isFile() ? stat : null;
  } catch (_) {
    return null;
  }
}

exports.init = (api) => {
  const { serveFile } = api.require('./serveFile');

  return {
    async middleware(ctx) {
      if (ctx.query?.puloFolderIcon !== '1') return;

      const iconPath = String(api.getConfig('folderIcon') || '').trim();
      const stat = iconPath ? getFileStat(iconPath) : null;
      if (!stat) {
        ctx.status = 204;
        ctx.set('Cache-Control', 'no-store');
        ctx.set('X-Pulo-Folder-Icon', 'none');
        ctx.body = null;
        return true;
      }

      ctx.state.considerAsGui = true;
      ctx.set('Cache-Control', 'no-store');
      ctx.set('X-Pulo-Folder-Icon', `${stat.size}:${stat.mtimeMs}`);
      return serveFile(ctx, iconPath);
    },
  };
};
