const { ipcRenderer } = require('electron');
const i18n = require('./i18n');

// 状态管理
let currentDict = 'leo';
let currentLang = localStorage.getItem('germanDictLang') || 'zh';
let history = JSON.parse(localStorage.getItem('germanDictHistory') || '[]');

// DOM 元素
const searchInput = document.getElementById('searchInput');
const historyList = document.getElementById('historyList');
const status = document.getElementById('status');

// 初始化
document.addEventListener('DOMContentLoaded', () => {
  applyLang(currentLang);
  renderHistory();
  searchInput.focus();

  // 监听剪贴板单词
  ipcRenderer.on('clipboard-word', (event, word) => {
    searchInput.value = word;
    searchInput.select();
  });

  // 快捷键监听
  searchInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      searchWord();
    }
  });
});

// 选择词典
function selectDict(btn) {
  document.querySelectorAll('.dict-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  currentDict = btn.dataset.source;
  setStatus(`${i18n[currentLang].statusSelected}: ${btn.textContent.trim()}`);
}

// 搜索单词
async function searchWord() {
  const word = searchInput.value.trim();
  if (!word) {
    setStatus(i18n[currentLang].statusEnterWord);
    searchInput.focus();
    return;
  }

  setStatus(i18n[currentLang].statusSearching);
  try {
    const result = await ipcRenderer.invoke('search-word', word, currentDict);
    if (result.success) {
      setStatus(`${result.source}: ${word}`);
      addToHistory(word);
    } else {
      setStatus(`${i18n[currentLang].statusFailed}: ${result.error}`);
    }
  } catch (err) {
    setStatus(`${i18n[currentLang].statusError}: ${err.message}`);
  }
}

// 全部词典查询
async function searchAll() {
  const word = searchInput.value.trim();
  if (!word) {
    setStatus(i18n[currentLang].statusEnterWord);
    searchInput.focus();
    return;
  }

  setStatus(i18n[currentLang].statusOpening);
  try {
    await ipcRenderer.invoke('search-all', word);
    setStatus(`${word} - all dictionaries`);
    addToHistory(word);
  } catch (err) {
    setStatus(`${i18n[currentLang].statusError}: ${err.message}`);
  }
}

// 添加到历史记录
function addToHistory(word) {
  // 去重
  history = history.filter(item => item.word !== word);
  // 添加到开头
  history.unshift({
    word: word,
    time: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
  });
  // 限制数量
  if (history.length > 50) {
    history = history.slice(0, 50);
  }
  // 保存
  localStorage.setItem('germanDictHistory', JSON.stringify(history));
  renderHistory();
}

// 渲染历史记录
function renderHistory() {
  if (history.length === 0) {
    historyList.innerHTML = `<div class="empty-hint">${i18n[currentLang].emptyHistory}</div>`;
    return;
  }

  historyList.innerHTML = history.map((item, index) => `
    <div class="history-item" onclick="searchFromHistory('${escapeHtml(item.word)}')">
      <span class="history-word">${escapeHtml(item.word)}</span>
      <span class="history-time">${item.time}</span>
    </div>
  `).join('');
}

// 从历史记录搜索
function searchFromHistory(word) {
  searchInput.value = word;
  searchInput.select();
  searchWord();
}

// 清空历史记录
function clearHistory() {
  history = [];
  localStorage.removeItem('germanDictHistory');
  renderHistory();
  setStatus(i18n[currentLang].statusCleared);
}

// 设置状态
function setStatus(text) {
  status.textContent = text;
}

// HTML 转义
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// 窗口控制
function minimizeWindow() {
  // 通过 IPC 发送最小化命令
  const { BrowserWindow } = require('electron').remote || require('@electron/remote');
  if (BrowserWindow) {
    BrowserWindow.getFocusedWindow()?.minimize();
  }
}

function closeWindow() {
  ipcRenderer.invoke('quit-app');
}

// 切换语言
function switchLang() {
  currentLang = currentLang === 'zh' ? 'en' : 'zh';
  localStorage.setItem('germanDictLang', currentLang);
  applyLang(currentLang);
}

// 应用语言
function applyLang(lang) {
  const texts = i18n[lang];

  // 更新文本内容
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.dataset.i18n;
    if (texts[key]) {
      el.textContent = texts[key];
    }
  });

  // 更新 placeholder
  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
    const key = el.dataset.i18nPlaceholder;
    if (texts[key]) {
      el.placeholder = texts[key];
    }
  });
}
