using System.Diagnostics;
using System.Drawing;
using System.Windows.Forms;
using Microsoft.Win32;
using System.Text;
using System.Text.Json;
using System.Text.RegularExpressions;

namespace SchneckeSchneck.SchleimBrowser;

internal static class Program
{
    [STAThread]
    private static void Main(string[] args)
    {
        if (args.Any(x => string.Equals(x, "--unregister-native-host", StringComparison.OrdinalIgnoreCase)))
        {
            UnregisterNativeMessagingHost();
            return;
        }

        ApplicationConfiguration.Initialize();

        if (!OperatingSystem.IsWindows())
        {
            MessageBox.Show("Schleim Browser ist für Windows vorgesehen.", "Schleim Browser",
                MessageBoxButtons.OK, MessageBoxIcon.Error);
            return;
        }

        var paths = LauncherPaths.Create(args);
        if (!FirstRunConsent.EnsureAccepted(paths))
        {
            return;
        }

        Application.Run(new ProfileManagerForm(paths, FindRequestedUrl(args)));
    }

    private static void UnregisterNativeMessagingHost()
    {
        const string registryPath = @"Software\Mozilla\NativeMessagingHosts\schleim-browser";
        try
        {
            string? manifestPath;
            using (var key = Registry.CurrentUser.OpenSubKey(registryPath, writable: false))
                manifestPath = key?.GetValue(string.Empty) as string;
            Registry.CurrentUser.DeleteSubKeyTree(registryPath, throwOnMissingSubKey: false);
            if (!string.IsNullOrWhiteSpace(manifestPath) && File.Exists(manifestPath))
            {
                try { File.Delete(manifestPath); } catch { }
                var directory = Path.GetDirectoryName(manifestPath);
                if (!string.IsNullOrWhiteSpace(directory))
                {
                    try { if (Directory.Exists(directory) && !Directory.EnumerateFileSystemEntries(directory).Any()) Directory.Delete(directory); } catch { }
                }
            }

            Registry.CurrentUser.DeleteSubKeyTree(@"Software\Clients\StartMenuInternet\SchleimBrowser", throwOnMissingSubKey: false);
            Registry.CurrentUser.DeleteSubKeyTree(@"Software\Classes\SchleimBrowserURL", throwOnMissingSubKey: false);
            using var registeredApps = Registry.CurrentUser.OpenSubKey(@"Software\RegisteredApplications", writable: true);
            registeredApps?.DeleteValue("Schleim Browser", throwOnMissingValue: false);
        }
        catch
        {
            // Uninstallation must continue even if a stale native-host key cannot be removed.
        }
    }

    private static string FindRequestedUrl(IEnumerable<string> args)
    {
        foreach (var item in args)
        {
            var value = item.StartsWith("--url=", StringComparison.OrdinalIgnoreCase)
                ? item[6..]
                : item;
            if (Uri.TryCreate(value, UriKind.Absolute, out var uri) &&
                (uri.Scheme == Uri.UriSchemeHttp || uri.Scheme == Uri.UriSchemeHttps))
            {
                return uri.AbsoluteUri;
            }
        }

        return "about:home";
    }
}

internal sealed record LauncherPaths(
    string BaseDirectory,
    string DataDirectory,
    string ProfilesDirectory,
    string ProfilesFile,
    string ConsentFile,
    string FirefoxExecutable,
    bool IsPortable)
{
    public static LauncherPaths Create(string[] args)
    {
        var baseDirectory = AppContext.BaseDirectory;
        var isPortable = args.Any(x => string.Equals(x, "--portable", StringComparison.OrdinalIgnoreCase)) ||
                         File.Exists(Path.Combine(baseDirectory, "portable.flag"));
        var dataDirectory = isPortable
            ? Path.Combine(baseDirectory, "Data")
            : Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
                "SchleimBrowser");

        Directory.CreateDirectory(dataDirectory);
        var profilesDirectory = Path.Combine(dataDirectory, "Profiles");
        Directory.CreateDirectory(profilesDirectory);

        return new LauncherPaths(
            baseDirectory,
            dataDirectory,
            profilesDirectory,
            Path.Combine(dataDirectory, "profiles.json"),
            Path.Combine(dataDirectory, "first-run-consent.json"),
            Path.Combine(baseDirectory, "Firefox", "firefox.exe"),
            isPortable);
    }
}

internal static class FirstRunConsent
{
    public static bool EnsureAccepted(LauncherPaths paths)
    {
        try
        {
            if (File.Exists(paths.ConsentFile))
            {
                using var document = JsonDocument.Parse(File.ReadAllText(paths.ConsentFile));
                if (document.RootElement.TryGetProperty("accepted", out var accepted) &&
                    accepted.ValueKind == JsonValueKind.True)
                {
                    return true;
                }
            }
        }
        catch
        {
            // A damaged consent record is treated as no consent and shown again.
        }

        var answer = MessageBox.Show(
            "Schleim Browser verwendet die offizielle Firefox-Laufzeit mit dem Schleim-Browser-Design und einer eigenen lokalen Profilverwaltung. " +
            "Die Gecko-Engine stammt aus den unveränderten, von Mozilla signierten Release-Binärdateien.\n\n" +
            "Möchtest du das Schleim-Design und die lokale Profilverwaltung verwenden?",
            "Schleim Browser – Ersteinrichtung",
            MessageBoxButtons.YesNo,
            MessageBoxIcon.Question,
            MessageBoxDefaultButton.Button2);

        if (answer != DialogResult.Yes)
        {
            MessageBox.Show(
                "Schleim Browser wurde geschlossen. Es wurde nichts automatisch entfernt. " +
                "Eine reguläre Deinstallation findest du unter Windows-Einstellungen > Apps > Installierte Apps.",
                "Schleim Browser",
                MessageBoxButtons.OK,
                MessageBoxIcon.Information);
            return false;
        }

        Directory.CreateDirectory(paths.DataDirectory);
        var record = JsonSerializer.Serialize(new
        {
            accepted = true,
            acceptedAtUtc = DateTimeOffset.UtcNow,
            design = "Schleim Browser"
        }, JsonOptions);
        AtomicWrite(paths.ConsentFile, record);
        return true;
    }

    private static readonly JsonSerializerOptions JsonOptions = new() { WriteIndented = true };

    private static void AtomicWrite(string file, string content)
    {
        var temporary = file + ".tmp";
        File.WriteAllText(temporary, content, new UTF8Encoding(false));
        File.Move(temporary, file, true);
    }
}

internal sealed record BrowserProfile(Guid Id, string Name, DateTimeOffset CreatedAtUtc)
{
    public override string ToString() => Name;
}

internal sealed class ProfileStore
{
    private readonly LauncherPaths _paths;
    private static readonly JsonSerializerOptions JsonOptions = new() { WriteIndented = true };

    public ProfileStore(LauncherPaths paths) => _paths = paths;

    public List<BrowserProfile> Load()
    {
        try
        {
            var stored = JsonSerializer.Deserialize<List<BrowserProfile>>(
                File.ReadAllText(_paths.ProfilesFile), JsonOptions);
            if (stored is { Count: > 0 })
            {
                var validProfiles = stored
                    .Where(x => x.Id != Guid.Empty && !string.IsNullOrWhiteSpace(x.Name) && x.Name.Length <= 32)
                    .Take(12)
                    .ToList();
                if (validProfiles.Count > 0) return validProfiles;
            }
        }
        catch
        {
            // Recover by creating a fresh default profile below.
        }

        var defaults = new List<BrowserProfile>
        {
            new(Guid.NewGuid(), "Standard", DateTimeOffset.UtcNow)
        };
        Save(defaults);
        return defaults;
    }

    public void Save(IReadOnlyCollection<BrowserProfile> profiles)
    {
        Directory.CreateDirectory(_paths.DataDirectory);
        var temporary = _paths.ProfilesFile + ".tmp";
        File.WriteAllText(temporary, JsonSerializer.Serialize(profiles, JsonOptions), new UTF8Encoding(false));
        File.Move(temporary, _paths.ProfilesFile, true);
    }

    public BrowserProfile Add(IReadOnlyCollection<BrowserProfile> profiles, string proposedName)
    {
        var name = Regex.Replace(proposedName ?? string.Empty, @"[\x00-\x1f]", string.Empty).Trim();
        if (name.Length is < 1 or > 32)
            throw new InvalidOperationException("Der Profilname muss zwischen 1 und 32 Zeichen lang sein.");
        if (profiles.Count >= 12)
            throw new InvalidOperationException("Es können höchstens zwölf Profile angelegt werden.");
        if (profiles.Any(x => string.Equals(x.Name, name, StringComparison.CurrentCultureIgnoreCase)))
            throw new InvalidOperationException("Dieser Profilname ist bereits vorhanden.");

        return new BrowserProfile(Guid.NewGuid(), name, DateTimeOffset.UtcNow);
    }

    public string GetProfileDirectory(BrowserProfile profile) =>
        Path.Combine(_paths.ProfilesDirectory, profile.Id.ToString("N"));
}

internal sealed class ProfileManagerForm : Form
{
    private readonly LauncherPaths _paths;
    private readonly ProfileStore _store;
    private readonly string _requestedUrl;
    private readonly ListBox _profiles = new();
    private readonly Label _status = new();
    private readonly Dictionary<Guid, Process> _running = new();
    private readonly NotifyIcon _notificationIcon = new() { Icon = SystemIcons.Information, Visible = false };

    public ProfileManagerForm(LauncherPaths paths, string requestedUrl)
    {
        _paths = paths;
        _store = new ProfileStore(paths);
        _requestedUrl = requestedUrl;

        Text = "Schleim Browser – Profile";
        StartPosition = FormStartPosition.CenterScreen;
        MinimumSize = new Size(560, 440);
        Size = new Size(640, 500);
        BackColor = ColorTranslator.FromHtml("#251205");
        ForeColor = Color.White;
        Font = new Font("Segoe UI", 10F);
        BuildLayout();
        RefreshProfiles();
    }

    private void BuildLayout()
    {
        var root = new TableLayoutPanel
        {
            Dock = DockStyle.Fill,
            ColumnCount = 1,
            RowCount = 4,
            Padding = new Padding(18),
            BackColor = BackColor
        };
        root.RowStyles.Add(new RowStyle(SizeType.AutoSize));
        root.RowStyles.Add(new RowStyle(SizeType.Percent, 100));
        root.RowStyles.Add(new RowStyle(SizeType.AutoSize));
        root.RowStyles.Add(new RowStyle(SizeType.AutoSize));
        Controls.Add(root);

        var heading = new Label
        {
            Text = "Schleim Browser",
            AutoSize = true,
            Font = new Font("Segoe UI Semibold", 18F),
            ForeColor = Color.White,
            Margin = new Padding(0, 0, 0, 14)
        };
        root.Controls.Add(heading, 0, 0);

        _profiles.Dock = DockStyle.Fill;
        _profiles.BackColor = ColorTranslator.FromHtml("#3a2110");
        _profiles.ForeColor = Color.White;
        _profiles.BorderStyle = BorderStyle.FixedSingle;
        _profiles.IntegralHeight = false;
        root.Controls.Add(_profiles, 0, 1);

        var actions = new FlowLayoutPanel
        {
            Dock = DockStyle.Fill,
            AutoSize = true,
            FlowDirection = FlowDirection.LeftToRight,
            WrapContents = true,
            Padding = new Padding(0, 14, 0, 8),
            BackColor = BackColor
        };
        actions.Controls.Add(CreateButton("Öffnen", LaunchSelected));
        actions.Controls.Add(CreateButton("Neues Profil", CreateProfile));
        actions.Controls.Add(CreateButton("Profil löschen", DeleteSelected));
        actions.Controls.Add(CreateButton("Gastmodus", LaunchGuest));
        actions.Controls.Add(CreateButton("Standardbrowser", RegisterAsDefaultBrowser));
        actions.Controls.Add(CreateButton("Testbenachrichtigung", ShowTestNotification));
        root.Controls.Add(actions, 0, 2);

        _status.Dock = DockStyle.Fill;
        _status.AutoSize = true;
        _status.ForeColor = ColorTranslator.FromHtml("#d8c6b3");
        _status.Text = _paths.IsPortable
            ? "Portable Datenablage: Data"
            : "Profile werden lokal unter AppData gespeichert.";
        root.Controls.Add(_status, 0, 3);

        _profiles.DoubleClick += (_, _) => LaunchSelected();
        AcceptButton = actions.Controls[0] as Button;
    }

    private Button CreateButton(string label, Action action)
    {
        var button = new Button
        {
            Text = label,
            AutoSize = true,
            Height = 38,
            FlatStyle = FlatStyle.Flat,
            BackColor = ColorTranslator.FromHtml("#59351d"),
            ForeColor = Color.White,
            Margin = new Padding(0, 0, 8, 0),
            Padding = new Padding(10, 4, 10, 4)
        };
        button.FlatAppearance.BorderColor = ColorTranslator.FromHtml("#8c684b");
        button.Click += (_, _) => action();
        return button;
    }

    private void RefreshProfiles(Guid? selected = null)
    {
        var profiles = _store.Load();
        _profiles.BeginUpdate();
        _profiles.Items.Clear();
        foreach (var profile in profiles)
        {
            _profiles.Items.Add(profile);
            if (selected == profile.Id) _profiles.SelectedItem = profile;
        }

        if (_profiles.SelectedIndex < 0 && _profiles.Items.Count > 0)
            _profiles.SelectedIndex = 0;
        _profiles.EndUpdate();
        UpdateStatus();
    }

    private BrowserProfile? SelectedProfile() => _profiles.SelectedItem as BrowserProfile;

    private void CreateProfile()
    {
        using var dialog = new NewProfileDialog();
        if (dialog.ShowDialog(this) != DialogResult.OK) return;

        try
        {
            var profiles = _store.Load();
            var profile = _store.Add(profiles, dialog.ProfileName);
            profiles.Add(profile);
            _store.Save(profiles);
            RefreshProfiles(profile.Id);
        }
        catch (Exception exception)
        {
            MessageBox.Show(this, exception.Message, "Profil konnte nicht erstellt werden",
                MessageBoxButtons.OK, MessageBoxIcon.Warning);
        }
    }

    private void DeleteSelected()
    {
        var profile = SelectedProfile();
        if (profile is null) return;
        if (_running.TryGetValue(profile.Id, out var process) && !process.HasExited)
        {
            MessageBox.Show(this, "Dieses Profil ist noch geöffnet. Schließe zuerst das Firefox-Fenster.",
                "Profil wird verwendet", MessageBoxButtons.OK, MessageBoxIcon.Information);
            return;
        }

        var answer = MessageBox.Show(this,
            $"Soll das Profil „{profile.Name}“ einschließlich seiner lokalen Browserdaten gelöscht werden?",
            "Profil löschen", MessageBoxButtons.YesNo, MessageBoxIcon.Warning, MessageBoxDefaultButton.Button2);
        if (answer != DialogResult.Yes) return;

        var profiles = _store.Load();
        profiles.RemoveAll(x => x.Id == profile.Id);
        if (profiles.Count == 0)
            profiles.Add(new BrowserProfile(Guid.NewGuid(), "Standard", DateTimeOffset.UtcNow));
        _store.Save(profiles);
        TryDeleteDirectory(_store.GetProfileDirectory(profile));
        TryDeleteDirectory(Path.Combine(_paths.DataDirectory, "NativeHost", profile.Id.ToString("N")));
        TryDeleteDirectory(Path.Combine(_paths.DataDirectory, "NativeHost", "Profiles", profile.Id.ToString("N")));
        RefreshProfiles();
    }

    private void LaunchSelected()
    {
        var profile = SelectedProfile();
        if (profile is null) return;
        if (_running.TryGetValue(profile.Id, out var current) && !current.HasExited)
        {
            MessageBox.Show(this, "Dieses Profil läuft bereits. Schließe das vorhandene Fenster, bevor du es erneut startest.",
                "Profil bereits geöffnet", MessageBoxButtons.OK, MessageBoxIcon.Information);
            return;
        }

        var profileDirectory = _store.GetProfileDirectory(profile);
        LaunchFirefox(profileDirectory, _requestedUrl, isGuest: false, profile.Id);
    }

    private void LaunchGuest()
    {
        var guestDirectory = Path.Combine(Path.GetTempPath(), "SchleimBrowser-Guest-" + Guid.NewGuid().ToString("N"));
        LaunchFirefox(guestDirectory, "about:privatebrowsing", isGuest: true, null);
    }

    private void LaunchFirefox(string profileDirectory, string url, bool isGuest, Guid? profileId)
    {
        if (!File.Exists(_paths.FirefoxExecutable))
        {
            MessageBox.Show(this,
                "Die Firefox-Laufzeit fehlt im Paket.\n\n" +
                "Bitte installiere ein vollständiges Schleim-Browser-Paket mit dem enthaltenen Firefox-Ordner.",
                "Firefox-Laufzeit fehlt", MessageBoxButtons.OK, MessageBoxIcon.Error);
            return;
        }

        try
        {
            Directory.CreateDirectory(profileDirectory);
            InstallSchleimProfileTheme(profileDirectory);
            RegisterNativeMessagingHost();
            var startInfo = new ProcessStartInfo
            {
                FileName = _paths.FirefoxExecutable,
                WorkingDirectory = Path.GetDirectoryName(_paths.FirefoxExecutable)!,
                UseShellExecute = false
            };
            startInfo.Environment["SCHLEIM_BASE_DIR"] = _paths.BaseDirectory;
            startInfo.Environment["SCHLEIM_PROFILE_DIR"] = profileDirectory;
            startInfo.Environment["SCHLEIM_PROFILE_ID"] = profileId?.ToString("N") ?? "guest";
            startInfo.Environment["SCHLEIM_PROFILE_NAME"] = isGuest ? "Gast" : SelectedProfile()?.Name ?? "Standard";
            startInfo.Environment["SCHLEIM_GUEST"] = isGuest ? "1" : "0";
            startInfo.Environment["SCHLEIM_DATA_ROOT"] = _paths.DataDirectory;
            startInfo.ArgumentList.Add("-no-remote");
            startInfo.ArgumentList.Add("-profile");
            startInfo.ArgumentList.Add(profileDirectory);
            if (isGuest)
                startInfo.ArgumentList.Add("-private-window");
            else
                startInfo.ArgumentList.Add("-new-window");
            startInfo.ArgumentList.Add(url);

            var browser = Process.Start(startInfo);
            if (browser is null) throw new InvalidOperationException("Windows konnte Firefox nicht starten.");
            if (profileId.HasValue) _running[profileId.Value] = browser;

            browser.EnableRaisingEvents = true;
            browser.Exited += (_, _) =>
            {
                if (isGuest)
                {
                    TryDeleteDirectory(profileDirectory);
                    TryDeleteDirectory(Path.Combine(_paths.DataDirectory, "NativeHost", "guest"));
                    TryDeleteDirectory(Path.Combine(_paths.DataDirectory, "NativeHost", "Profiles", "guest"));
                }
                if (!IsDisposed && IsHandleCreated)
                {
                    try
                    {
                        BeginInvoke(new Action(() =>
                        {
                            if (profileId.HasValue) _running.Remove(profileId.Value);
                            UpdateStatus();
                        }));
                    }
                    catch (InvalidOperationException) { }
                }
                browser.Dispose();
            };

            _status.Text = isGuest
                ? "Gastmodus geöffnet. Die temporären Gastdaten werden nach Ende der Firefox-Sitzung gelöscht."
                : $"Firefox-Profil „{_profiles.SelectedItem}“ wurde geöffnet.";
        }
        catch (Exception exception)
        {
            MessageBox.Show(this, exception.Message, "Firefox konnte nicht gestartet werden",
                MessageBoxButtons.OK, MessageBoxIcon.Error);
        }
    }

    private void InstallSchleimProfileTheme(string profileDirectory)
    {
        var themeSource = Path.Combine(_paths.BaseDirectory, "BrowserTheme", "browser-chrome.css");
        if (!File.Exists(themeSource))
        {
            throw new FileNotFoundException(
                "Die Schleim-Browser-Designressource fehlt im Installationsordner.",
                themeSource);
        }

        var chromeDirectory = Path.Combine(profileDirectory, "chrome");
        Directory.CreateDirectory(chromeDirectory);
        var userChromePath = Path.Combine(chromeDirectory, "userChrome.css");
        const string startMarker = "/* SCHLEIM-BROWSER-THEME-START */";
        const string endMarker = "/* SCHLEIM-BROWSER-THEME-END */";
        var existingCss = File.Exists(userChromePath) ? File.ReadAllText(userChromePath) : string.Empty;
        var startIndex = existingCss.IndexOf(startMarker, StringComparison.Ordinal);
        if (startIndex >= 0)
        {
            var endIndex = existingCss.IndexOf(endMarker, startIndex, StringComparison.Ordinal);
            if (endIndex >= 0)
                existingCss = existingCss.Remove(startIndex, endIndex + endMarker.Length - startIndex);
        }

        var themeCss = File.ReadAllText(themeSource).Trim();
        var brandedSection = startMarker + Environment.NewLine + themeCss + Environment.NewLine + endMarker;
        var mergedCss = string.IsNullOrWhiteSpace(existingCss)
            ? brandedSection + Environment.NewLine
            : existingCss.TrimEnd() + Environment.NewLine + brandedSection + Environment.NewLine;
        File.WriteAllText(userChromePath, mergedCss, new UTF8Encoding(false));

        var userJsPath = Path.Combine(profileDirectory, "user.js");
        var userJsLines = File.Exists(userJsPath) ? File.ReadAllLines(userJsPath).ToList() : new List<string>();
        const string preferenceName = "toolkit.legacyUserProfileCustomizations.stylesheets";
        const string preferenceLine = "user_pref(\"toolkit.legacyUserProfileCustomizations.stylesheets\", true);";
        var preferenceIndex = userJsLines.FindIndex(line => line.Contains(preferenceName, StringComparison.Ordinal));
        if (preferenceIndex >= 0) userJsLines[preferenceIndex] = preferenceLine;
        else userJsLines.Add(preferenceLine);
        File.WriteAllLines(userJsPath, userJsLines, new UTF8Encoding(false));
    }

    private void RegisterNativeMessagingHost()
    {
        var hostPath = Path.Combine(_paths.BaseDirectory, "NativeHost", "SchleimBrowser.NativeHost.exe");
        if (!File.Exists(hostPath))
            throw new FileNotFoundException("Der Firefox-Native-Host für Cloud, Passwortmanager und WireGuard fehlt.", hostPath);

        var manifestDirectory = Path.Combine(_paths.DataDirectory, "NativeMessaging");
        Directory.CreateDirectory(manifestDirectory);
        var manifestPath = Path.Combine(manifestDirectory, "schleim-browser.json");
        var manifest = new
        {
            name = "schleim-browser",
            description = "Schleim Browser Windows Native Host",
            path = hostPath,
            type = "stdio",
            allowed_extensions = new[] { "schleim-browser@schnecke-schneck" }
        };
        File.WriteAllText(manifestPath, JsonSerializer.Serialize(manifest, new JsonSerializerOptions { WriteIndented = true }),
            new UTF8Encoding(false));

        using var key = Registry.CurrentUser.CreateSubKey(@"Software\Mozilla\NativeMessagingHosts\schleim-browser", writable: true);
        if (key is null) throw new InvalidOperationException("Der Firefox-Native-Host konnte nicht in der Windows-Benutzerregistrierung eingetragen werden.");
        key.SetValue(string.Empty, manifestPath, RegistryValueKind.String);
    }

    private void RegisterAsDefaultBrowser()
    {
        try
        {
            var executable = Application.ExecutablePath;
            using var startMenu = Registry.CurrentUser.CreateSubKey(@"Software\Clients\StartMenuInternet\SchleimBrowser", writable: true)
                ?? throw new InvalidOperationException("Windows konnte den Standardbrowser-Eintrag nicht anlegen.");
            startMenu.SetValue(string.Empty, "Schleim Browser", RegistryValueKind.String);
            using (var capabilities = startMenu.CreateSubKey("Capabilities", writable: true))
            {
                capabilities?.SetValue("ApplicationName", "Schleim Browser", RegistryValueKind.String);
                capabilities?.SetValue("ApplicationDescription", "Eigenständig gebrandeter Firefox-Browser mit Gecko-Engine von Schnecke Schneck.", RegistryValueKind.String);
                using var urls = capabilities?.CreateSubKey("URLAssociations", writable: true);
                urls?.SetValue("http", "SchleimBrowserURL", RegistryValueKind.String);
                urls?.SetValue("https", "SchleimBrowserURL", RegistryValueKind.String);
            }

            using (var openCommand = startMenu.CreateSubKey(@"shell\open\command", writable: true))
                openCommand?.SetValue(string.Empty, $"\"{executable}\"", RegistryValueKind.String);

            using (var protocolCommand = Registry.CurrentUser.CreateSubKey(@"Software\Classes\SchleimBrowserURL\shell\open\command", writable: true))
                protocolCommand?.SetValue(string.Empty, $"\"{executable}\" --url=\"%1\"", RegistryValueKind.String);

            using (var registered = Registry.CurrentUser.CreateSubKey(@"Software\RegisteredApplications", writable: true))
                registered?.SetValue("Schleim Browser", @"Software\Clients\StartMenuInternet\SchleimBrowser\Capabilities", RegistryValueKind.String);

            Process.Start(new ProcessStartInfo
            {
                FileName = "ms-settings:defaultapps",
                UseShellExecute = true
            });
            MessageBox.Show(this,
                "Schleim Browser wurde als Browseroption registriert. Wähle ihn in den Windows-Einstellungen unter „Webbrowser“ als Standard aus.",
                "Standardbrowser",
                MessageBoxButtons.OK,
                MessageBoxIcon.Information);
        }
        catch (Exception exception)
        {
            MessageBox.Show(this, exception.Message, "Standardbrowser konnte nicht registriert werden",
                MessageBoxButtons.OK, MessageBoxIcon.Error);
        }
    }

    private void ShowTestNotification()
    {
        _notificationIcon.Visible = true;
        _notificationIcon.BalloonTipTitle = "Schleim Browser";
        _notificationIcon.BalloonTipText = "Die Windows-Benachrichtigungsintegration funktioniert.";
        _notificationIcon.BalloonTipIcon = ToolTipIcon.Info;
        _notificationIcon.ShowBalloonTip(4000);
    }

    protected override void OnFormClosed(FormClosedEventArgs e)
    {
        _notificationIcon.Visible = false;
        _notificationIcon.Dispose();
        base.OnFormClosed(e);
    }

    private void UpdateStatus()
    {
        var active = _running.Count(x => !x.Value.HasExited);
        _status.Text = $"{_profiles.Items.Count} Profile · {active} laufende Firefox-Sitzungen";
    }

    private static void TryDeleteDirectory(string directory)
    {
        try
        {
            if (Directory.Exists(directory)) Directory.Delete(directory, recursive: true);
        }
        catch
        {
            // Firefox/Windows may still hold temporary files briefly; cleanup is best effort.
        }
    }
}

internal sealed class NewProfileDialog : Form
{
    private readonly TextBox _name = new();

    public string ProfileName => _name.Text;

    public NewProfileDialog()
    {
        Text = "Neues Browserprofil";
        FormBorderStyle = FormBorderStyle.FixedDialog;
        StartPosition = FormStartPosition.CenterParent;
        MinimizeBox = false;
        MaximizeBox = false;
        ShowInTaskbar = false;
        ClientSize = new Size(360, 132);
        BackColor = ColorTranslator.FromHtml("#251205");
        ForeColor = Color.White;
        Font = new Font("Segoe UI", 9.5F);

        var label = new Label
        {
            Text = "Name des neuen Profils",
            AutoSize = true,
            Location = new Point(14, 14),
            ForeColor = Color.White
        };
        _name.Location = new Point(14, 42);
        _name.Width = 330;
        _name.MaxLength = 32;

        var create = new Button
        {
            Text = "Erstellen",
            DialogResult = DialogResult.OK,
            Location = new Point(164, 84),
            Width = 85
        };
        var cancel = new Button
        {
            Text = "Abbrechen",
            DialogResult = DialogResult.Cancel,
            Location = new Point(259, 84),
            Width = 85
        };

        Controls.AddRange([label, _name, create, cancel]);
        AcceptButton = create;
        CancelButton = cancel;
    }
}
