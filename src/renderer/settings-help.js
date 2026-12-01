// ==========================================
// ★ 設定画面の補助：説明が切れている項目の全文表示・ショートカットキーの一覧・使い方ガイドへの入口
// ==========================================

// ---------- 説明が「…」で切れている項目は、マウスを乗せると全文を出す ----------
const settingTip = document.createElement('div');
settingTip.className = 'setting-tip';
settingTip.setAttribute('role', 'tooltip');
document.body.appendChild(settingTip);
let settingTipFor = null;
function isClipped(el) { return !!el && (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1); }
function showSettingTip(row) {
    const title = row.querySelector('.tab-title, .theme-name'), sub = row.querySelector('.setting-sub');
    if (!isClipped(title) && !isClipped(sub)) { hideSettingTip(); return; }
    settingTip.innerHTML = '';
    const t = document.createElement('b'); t.textContent = (title?.textContent || '').trim(); settingTip.appendChild(t);
    if (sub) { const s = document.createElement('span'); s.textContent = sub.textContent.trim(); settingTip.appendChild(s); }
    settingTip.classList.add('show');
    const r = row.getBoundingClientRect(), w = settingTip.offsetWidth, h = settingTip.offsetHeight;
    let x = r.left + 8, y = r.bottom + 6;
    if (y + h > innerHeight - 8) y = r.top - h - 6;
    x = Math.max(8, Math.min(innerWidth - w - 8, x));
    settingTip.style.left = x + 'px'; settingTip.style.top = y + 'px';
    settingTipFor = row;
}
function hideSettingTip() { settingTip.classList.remove('show'); settingTipFor = null; }
document.querySelector('.command-center')?.addEventListener('mouseover', (e) => {
    const row = e.target.closest('.panel-content .tab-card, .panel-content .theme-card');
    if (row === settingTipFor) return;
    if (row) showSettingTip(row); else hideSettingTip();
});
document.querySelector('.command-center')?.addEventListener('mouseleave', hideSettingTip);
document.addEventListener('scroll', hideSettingTip, true);
document.addEventListener('click', hideSettingTip, true);

// ---------- ショートカットキーの一覧 ----------
// main/shortcuts.js の割り当てと同じ内容。Chrome・Edge などのブラウザと同じキーにそろえている
const SHORTCUT_HELP = [
    ['タブとウィンドウ', [
        ['Ctrl + T', '新しいタブ'], ['Ctrl + Shift + N', '新しいシークレットタブ'], ['Ctrl + N', '新しいウィンドウ'],
        ['Ctrl + W', 'タブを閉じる'], ['Ctrl + Shift + W', 'ウィンドウを閉じる'], ['Ctrl + Shift + T', '閉じたタブを開き直す'],
        ['Ctrl + Tab / Ctrl + PageDown', '次のタブ'], ['Ctrl + Shift + Tab / Ctrl + PageUp', '前のタブ'],
        ['Ctrl + 1〜8', 'その番号のタブへ'], ['Ctrl + 9', '最後のタブへ'], ['Ctrl + \\', '分割表示'],
    ]],
    ['ページの移動', [
        ['Alt + ← / マウスの戻るボタン', '戻る'], ['Alt + → / マウスの進むボタン', '進む'],
        ['F5 / Ctrl + R', '再読み込み'], ['Ctrl + F5 / Ctrl + Shift + R', 'キャッシュを使わずに再読み込み'],
        ['Alt + Home', 'ホーム（新しいタブのページ）'], ['Ctrl + L / Alt + D / Ctrl + E', 'アドレスバーを選ぶ'],
    ]],
    ['ページの操作', [
        ['Ctrl + F', 'ページ内を検索'], ['F3 / Ctrl + G', '次を検索'], ['Shift + F3 / Ctrl + Shift + G', '前を検索'],
        ['Ctrl + + / Ctrl + - / Ctrl + 0', '拡大 / 縮小 / 100% に戻す'], ['F11', '全画面表示'], ['F9', 'リーダーモード'],
        ['Ctrl + P', '印刷'], ['Ctrl + U', 'ページのソースを表示'], ['Ctrl + Shift + S', 'ページのスクリーンショットをコピー'],
    ]],
    ['パネルとツール', [
        ['Ctrl + D', 'ブックマークに追加'], ['Ctrl + Shift + O / Ctrl + Shift + B', 'ブックマーク'], ['Ctrl + H', '履歴'],
        ['Ctrl + J', 'ダウンロード'], ['Ctrl + Shift + E', 'メモ'], ['Ctrl + K / Ctrl + Shift + P', 'コマンドパレット'],
        ['Ctrl + Shift + A', 'タブを検索'], ['Ctrl + Shift + Delete', 'サイトのデータの削除（設定）'],
        ['F12 / Ctrl + Shift + I / Ctrl + Shift + J', '開発者ツール'],
    ]],
];
// ▼ 追加：マウスの戻る・進むボタンの確認（どの合図が届いたかを表示する。うまく動かない時の調査用）
function onNavSignalLogged() {
    const box = document.getElementById('nav-test-log');
    if (!box) return;
    const fmt = (d) => new Date(d).toLocaleTimeString('ja-JP', { hour12: false });
    box.innerHTML = navSignalLog.length
        ? navSignalLog.map(l => `<div><b>${l.dir === 'back' ? '← 戻る' : '進む →'}</b><span>${escapeHtml(l.source)}</span><time>${fmt(l.at)}</time></div>`).join('')
        : '<div class="nav-test-empty">ここにマウスを乗せて、戻る・進むボタンを押してください</div>';
}
function renderShortcutList() {
    const box = document.getElementById('shortcut-list');
    if (!box || box.childElementCount) return;
    box.innerHTML = `<div class="nav-test"><div class="setting-subhead">マウスの戻る・進むボタンの確認</div><div class="nav-test-log" id="nav-test-log"></div></div>` + SHORTCUT_HELP.map(([group, rows]) =>
        `<div class="setting-subhead">${group}</div>` +
        rows.map(([keys, label]) => `<div class="shortcut-row"><span class="sc-label">${label}</span><span class="sc-keys">${
            keys.split(' / ').map(k => k.split(' + ').map(x => `<kbd>${x.replace('\\\\', '\\')}</kbd>`).join('<i>+</i>')).join('<em>または</em>')
        }</span></div>`).join('')
    ).join('');
    onNavSignalLogged();
}

// ---------- 使い方ガイド ----------
function renderGuideOptions() {
    const box = document.getElementById('guide-options');
    if (!box) return;
    const G = [
        ['♪', 'lyrics', '歌詞を表示する', '歌詞カード・カラオケ表示・タイミング合わせ・候補・アドレスバーの下の 1 行'],
        ['✎', 'my-lyrics', '自分の歌詞を書く（マイ歌詞）', '歌詞エディタで、歌詞とタイミングを自分で付ける'],
        ['文', 'translate', 'ページを翻訳する', '英語のページを、この PC の中だけで日本語に'],
        ['▭', 'subtitles', '動画の字幕を翻訳する', '字幕に日本語の訳を並べる'],
        ['▶', 'music', '音楽プレイヤーを使う', 'サイドパネルのプレイヤー・再生中の曲ボタン・ミニプレイヤー'],
        ['▦', 'work-focus', 'Work / Focus を使う', 'よく使うサイトをフォルダに並べる・サイトを足す'],
        ['✦', 'effects', 'タブの演出を変える', '雪・桜・雨・落ち葉のオン・オフや量'],
    ];
    box.innerHTML = G.map(([icon, id, label, sub]) => settingRow({ icon, label, sub, attrs: `data-guide="${id}"` })).join('');
}
document.getElementById('guide-options')?.addEventListener('click', (e) => {
    const g = e.target.closest('[data-guide]'); if (!g) return;
    openNewTab(`archyndium://newtab/guide.html#${g.dataset.guide}`);
});
document.querySelector('.tool-icon[data-panel="panel-settings"]')?.addEventListener('click', () => { renderShortcutList(); renderGuideOptions(); });
renderShortcutList(); renderGuideOptions();
