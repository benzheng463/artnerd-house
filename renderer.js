const { ipcRenderer } = require('electron');

// 状态管理
let currentDict = 'leo';
let history = JSON.parse(localStorage.getItem('germanDictHistory') || '[]');

// DOM 元素
const searchInput = document.getElementById('searchInput');
const historyList = document.getElementById('historyList');
const status = document.getElementById('status');

// 初始化
document.addEventListener('DOMContentLoaded', () => {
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
  setStatus(`已选择: ${btn.textContent.trim()}`);
}

// 搜索单词
async function searchWord() {
  const word = searchInput.value.trim();
  if (!word) {
    setStatus('请输入德语单词');
    searchInput.focus();
    return;
  }

  setStatus('正在查询...');
  try {
    const result = await ipcRenderer.invoke('search-word', word, currentDict);
    if (result.success) {
      setStatus(`已在 ${result.source} 中查询: ${word}`);
      addToHistory(word);
    } else {
      setStatus(`查询失败: ${result.error}`);
    }
  } catch (err) {
    setStatus(`错误: ${err.message}`);
  }
}

// 全部词典查询
async function searchAll() {
  const word = searchInput.value.trim();
  if (!word) {
    setStatus('请输入德语单词');
    searchInput.focus();
    return;
  }

  setStatus('正在打开所有词典...');
  try {
    await ipcRenderer.invoke('search-all', word);
    setStatus(`已在全部词典中查询: ${word}`);
    addToHistory(word);
  } catch (err) {
    setStatus(`错误: ${err.message}`);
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
    historyList.innerHTML = '<div class="empty-hint">暂无查询记录</div>';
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
  setStatus('历史记录已清空');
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
