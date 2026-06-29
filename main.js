const { app, BrowserWindow, globalShortcut, clipboard, ipcMain, shell } = require('electron');
const path = require('path');

let mainWindow;
let isQuiting = false;

// 德语词典源配置
const DICTIONARY_SOURCES = {
  leo: {
    name: 'LEO德语词典',
    url: (word) => `https://dict.leo.org/chinesisch-deutsch/${encodeURIComponent(word)}`,
    icon: '📚'
  },
  dictcc: {
    name: 'dict.cc',
    url: (word) => `https://www.dict.cc/?s=${encodeURIComponent(word)}`,
    icon: '📖'
  },
  fodian: {
    name: '德语助手',
    url: (word) => `https://www.godic.net/dicts/de/${encodeURIComponent(word)}`,
    icon: '📕'
  },
  youdao: {
    name: '有道词典',
    url: (word) => `https://www.youdao.com/result?word=${encodeURIComponent(word)}&lang=de`,
    icon: '📗'
  },
  google: {
    name: 'Google翻译',
    url: (word) => `https://translate.google.com/?sl=de&tl=zh-CN&text=${encodeURIComponent(word)}`,
    icon: '🌐'
  }
};

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 500,
    height: 600,
    frame: false,
    transparent: true,
    resizable: true,
    skipTaskbar: false,
    alwaysOnTop: true,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    }
  });

  mainWindow.loadFile('index.html');
  mainWindow.on('close', (e) => {
    if (!isQuiting) {
      e.preventDefault();
      mainWindow.hide();
    }
  });
}

// 注册全局快捷键
function registerShortcuts() {
  // Ctrl+Shift+D 呼出/隐藏窗口
  globalShortcut.register('CommandOrControl+Shift+D', () => {
    if (mainWindow.isVisible()) {
      mainWindow.hide();
    } else {
      mainWindow.show();
      mainWindow.focus();
      // 获取剪贴板内容
      const clipboardText = clipboard.readText();
      if (clipboardText && isGermanWord(clipboardText)) {
        mainWindow.webContents.send('clipboard-word', clipboardText);
      }
    }
  });

  // Esc 隐藏窗口
  globalShortcut.register('Escape', () => {
    mainWindow.hide();
  });
}

// 简单判断是否为德语单词
function isGermanWord(text) {
  return /^[a-zA-ZäöüÄÖÜß\s-]{1,50}$/.test(text.trim());
}

// IPC 处理
ipcMain.handle('get-dictionary-sources', () => DICTIONARY_SOURCES);

ipcMain.handle('search-word', async (event, word, source) => {
  const dict = DICTIONARY_SOURCES[source];
  if (dict) {
    shell.openExternal(dict.url(word));
    return { success: true, source: dict.name };
  }
  return { success: false, error: '未知词典源' };
});

ipcMain.handle('search-all', async (event, word) => {
  Object.keys(DICTIONARY_SOURCES).forEach(key => {
    shell.openExternal(DICTIONARY_SOURCES[key].url(word));
  });
  return { success: true };
});

ipcMain.handle('save-history', async (event, word) => {
  // 这里可以扩展为保存到文件
  return { success: true };
});

ipcMain.handle('quit-app', () => {
  isQuiting = true;
  app.quit();
});

app.whenReady().then(() => {
  createWindow();
  registerShortcuts();
});

app.on('will-quit', () => {
  globalShortcut.unregisterAll();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
