const { app, BrowserWindow, WebContentsView, ipcMain, shell } = require("electron");
const path = require("node:path");
const config = require("./app-config.json");

let mainWindow;
let pageView;

function normalizeWebUrl(input) {
  const raw = String(input || "").trim();
  if (!raw) throw new Error("Enter a web address.");
  const candidate = /^[a-zA-Z][a-zA-Z\d+.-]*:/.test(raw) ? raw : `https://${raw}`;
  const parsed = new URL(candidate);
  if (!["http:", "https:"].includes(parsed.protocol)) {
    throw new Error("Only HTTP and HTTPS addresses are allowed.");
  }
  return parsed.href;
}

function updatePageBounds() {
  if (!mainWindow || !pageView) return;
  const [width, height] = mainWindow.getContentSize();
  pageView.setBounds({ x: 0, y: 58, width, height: Math.max(0, height - 58) });
}

async function navigate(input) {
  const url = normalizeWebUrl(input);
  await pageView.webContents.loadURL(url);
  return url;
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: config.window?.width || 1280,
    height: config.window?.height || 800,
    backgroundColor: config.window?.backgroundColor || "#202020",
    title: config.productName || "My Browser",
    webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true
    }
  });

  pageView = new WebContentsView({
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true
    }
  });
  mainWindow.contentView.addChildView(pageView);
  pageView.webContents.setWindowOpenHandler(({ url }) => {
    try {
      const parsed = new URL(url);
      if (["http:", "https:"].includes(parsed.protocol)) shell.openExternal(parsed.href);
    } catch {}
    return { action: "deny" };
  });
  pageView.webContents.on("will-navigate", (event, url) => {
    try {
      if (!["http:", "https:"].includes(new URL(url).protocol)) event.preventDefault();
    } catch {
      event.preventDefault();
    }
  });

  mainWindow.loadFile("browser.html");
  mainWindow.on("resize", updatePageBounds);
  mainWindow.on("closed", () => {
    mainWindow = null;
    pageView = null;
  });
  mainWindow.webContents.once("did-finish-load", async () => {
    updatePageBounds();
    try { await navigate(config.homepage || "https://example.com"); } catch {}
  });
}

ipcMain.handle("browser:navigate", (_event, input) => navigate(input));
ipcMain.handle("browser:home", () => navigate(config.homepage || "https://example.com"));

app.whenReady().then(() => {
  createWindow();
  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});
app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
