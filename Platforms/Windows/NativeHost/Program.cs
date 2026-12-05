using System.Buffers.Binary;
using System.Collections.Concurrent;
using System.Diagnostics;
using System.IO.Compression;
using System.Net;
using System.Net.Http.Headers;
using System.Security.Cryptography;
using System.Globalization;
using System.Text;
using System.Text.Json;
using System.Text.Json.Serialization;
using System.Text.RegularExpressions;

namespace SchneckeSchneck.SchleimBrowser.NativeHost;

internal static class Program
{
    private static readonly JsonSerializerOptions JsonOptions = new()
    {
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
        PropertyNameCaseInsensitive = true,
        WriteIndented = false
    };

    private static async Task Main()
    {
        if (!OperatingSystem.IsWindows()) return;
        var input = Console.OpenStandardInput();
        var output = Console.OpenStandardOutput();
        var header = new byte[4];
        try
        {
            if (!await ReadExactlyAsync(input, header)) return;
            var length = BinaryPrimitives.ReadInt32LittleEndian(header);
            if (length is <= 0 or > 4_000_000) return;
            var payload = new byte[length];
            if (!await ReadExactlyAsync(input, payload)) return;

            object response;
            try
            {
                using var document = JsonDocument.Parse(payload);
                var host = new NativeHostService();
                response = await host.ExecuteAsync(document.RootElement);
            }
            catch (Exception exception)
            {
                response = new { ok = false, error = SafeError(exception) };
            }

            var bytes = JsonSerializer.SerializeToUtf8Bytes(response, JsonOptions);
            BinaryPrimitives.WriteInt32LittleEndian(header, bytes.Length);
            await output.WriteAsync(header);
            await output.WriteAsync(bytes);
            await output.FlushAsync();
        }
        catch
        {
            // Native Messaging protocol uses stdout only. Never write diagnostics to stdout.
        }
    }

    private static string SafeError(Exception exception)
    {
        var value = exception.Message;
        if (string.IsNullOrWhiteSpace(value)) value = "Unbekannter Fehler im Schleim Browser Native Host.";
        return value.Length > 800 ? value[..800] : value;
    }

    private static async Task<bool> ReadExactlyAsync(Stream stream, byte[] buffer)
    {
        var offset = 0;
        while (offset < buffer.Length)
        {
            var read = await stream.ReadAsync(buffer.AsMemory(offset, buffer.Length - offset));
            if (read == 0) return false;
            offset += read;
        }
        return true;
    }
}

internal sealed class NativeHostService
{
    private const string AppName = "Schleim Browser";
    private const string GitHubAppClientId = "Iv23lihfJBU95UVCrVt1";
    private const string GitHubAppSlug = "schleim-os-account";
    private const string RepositoryName = "schleim-os-cloud";
    private const string GitHubApi = "https://api.github.com";
    private const string DeviceCodeUrl = "https://github.com/login/device/code";
    private const string TokenUrl = "https://github.com/login/oauth/access_token";
    private const string DeviceGrant = "urn:ietf:params:oauth:grant-type:device_code";
    private const string ApiVersion = "2022-11-28";
    private const string BackupFormat = "schleim-browser-encrypted-profile";
    private const string BackupKdf = "PBKDF2WithHmacSHA256";
    private const int BackupIterations = 180000;
    private const int MaxBackupBytes = 45 * 1024 * 1024;
    private const int MaxVaultEntries = 500;
    private const int MaxVpnProfiles = 100;
    private static readonly HttpClient Http = new() { Timeout = TimeSpan.FromSeconds(60) };
    private static readonly byte[] DpapiEntropy = Encoding.UTF8.GetBytes("SchleimBrowser.NativeHost.v1");
    private readonly string _baseDirectory;
    private readonly string _profileDirectory;
    private readonly string _profileId;
    private readonly string _profileName;
    private readonly bool _guest;
    private readonly string _stateDirectory;
    private readonly string _sessionFile;
    private readonly string _deviceFile;
    private readonly string _passphraseFile;
    private readonly string _vaultFile;
    private readonly string _vpnFile;
    private Session? _sessionCache;

    public NativeHostService()
    {
        _guest = string.Equals(Environment.GetEnvironmentVariable("SCHLEIM_GUEST"), "1", StringComparison.Ordinal);
        _baseDirectory = Environment.GetEnvironmentVariable("SCHLEIM_BASE_DIR") ?? AppContext.BaseDirectory;
        _profileId = Environment.GetEnvironmentVariable("SCHLEIM_PROFILE_ID") ?? "default";
        _profileName = Environment.GetEnvironmentVariable("SCHLEIM_PROFILE_NAME") ?? "Standard";
        _profileDirectory = _guest
            ? Path.GetTempPath()
            : ValidateProfileDirectory(Environment.GetEnvironmentVariable("SCHLEIM_PROFILE_DIR"), Environment.GetEnvironmentVariable("SCHLEIM_DATA_ROOT"));
        _stateDirectory = _guest
            ? Path.Combine(Path.GetTempPath(), "SchleimBrowser-Guest-NativeHost")
            : Path.Combine(_profileDirectory, "schleim-native");
        Directory.CreateDirectory(_stateDirectory);
        _sessionFile = Path.Combine(_stateDirectory, "github-session.dpapi");
        _deviceFile = Path.Combine(_stateDirectory, "github-device-flow.dpapi");
        _passphraseFile = Path.Combine(_stateDirectory, "cloud-passphrase.dpapi");
        _vaultFile = Path.Combine(_stateDirectory, "password-vault.dpapi");
        _vpnFile = Path.Combine(_stateDirectory, "wireguard-profiles.dpapi");
    }

    private static string ValidateProfileDirectory(string? candidate, string? dataRoot)
    {
        var local = Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData);
        var resolvedDataRoot = string.IsNullOrWhiteSpace(dataRoot)
            ? Path.Combine(local, "SchleimBrowser")
            : dataRoot;
        var trustedRoot = Path.GetFullPath(Path.Combine(resolvedDataRoot, "Profiles"));
        if (string.IsNullOrWhiteSpace(candidate))
            throw new InvalidOperationException("Firefox-Profilverzeichnis fehlt. Starte Firefox über den Schleim Browser Launcher.");
        var path = Path.GetFullPath(candidate);
        var prefix = trustedRoot.TrimEnd(Path.DirectorySeparatorChar) + Path.DirectorySeparatorChar;
        if (!path.StartsWith(prefix, StringComparison.OrdinalIgnoreCase))
            throw new InvalidOperationException("Der Native Host wurde außerhalb eines verwalteten Schleim-Browser-Profils gestartet.");
        return path;
    }

    public async Task<object> ExecuteAsync(JsonElement request)
    {
        var action = StringValue(request, "action");
        if (action == "profile.current")
        {
            return new
            {
                ok = true,
                profileId = _profileId,
                profileName = _profileName,
                guest = _guest,
                managed = true
            };
        }
        if (action == "ping") return new { ok = true, engine = "Gecko", host = AppName };
        if (action == "engine.status") return EngineStatus();

        EnsureNotGuest();
        return action switch
        {
            "account.status" => AccountStatus(),
            "account.begin-login" => await BeginDeviceFlowAsync(),
            "account.poll-login" => await PollDeviceFlowAsync(),
            "account.set-passphrase" => SetPassphrase(StringValue(request, "value")),
            "account.sign-out" => SignOut(),
            "cloud.backup" => await CreateCloudBackupAsync(request),
            "cloud.restore" => await RestoreCloudBackupAsync(),
            "cloud.backup-vpn" => await BackupVpnProfilesAsync(),
            "cloud.restore-vpn" => await RestoreVpnProfilesAsync(),
            "passwords.list" => new { ok = true, items = ListPasswords() },
            "passwords.save" => SavePassword(request),
            "passwords.get" => GetPassword(StringValue(request, "id")),
            "passwords.remove" => RemovePassword(StringValue(request, "id")),
            "vpn.list" => new { ok = true, profiles = ListVpnProfiles() },
            "vpn.import" => ImportVpnProfile(StringValue(request, "name"), StringValue(request, "config")),
            "vpn.connect" => await ConnectVpnAsync(StringValue(request, "id")),
            "vpn.disconnect" => await DisconnectVpnAsync(StringValue(request, "id")),
            "vpn.remove" => await RemoveVpnProfileAsync(StringValue(request, "id")),
            _ => throw new InvalidOperationException("Unbekannte Native-Messaging-Aktion: " + action)
        };
    }

    private object EngineStatus()
    {
        var path = Path.Combine(_baseDirectory, "Firefox", "firefox-runtime.json");
        if (!File.Exists(path))
            return new { ok = false, error = "Die Firefox-Laufzeit-Metadaten fehlen. Das Browserpaket ist unvollständig." };
        using var document = JsonDocument.Parse(File.ReadAllText(path));
        var root = document.RootElement;
        return new
        {
            ok = true,
            product = JsonText(root, "product", AppName),
            engine = JsonText(root, "engine", "Gecko"),
            version = JsonText(root, "version", "unbekannt"),
            architecture = JsonText(root, "architecture", "unbekannt"),
            sourceRevision = JsonText(root, "sourceRevision"),
            sourceRepository = JsonText(root, "sourceRepository"),
            releasePage = "https://github.com/Schnecke2007/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/releases"
        };
    }

    private void EnsureNotGuest()
    {
        if (_guest) throw new InvalidOperationException("Schleim-Konto, Cloud-Backup, Passwortmanager und VPN sind im Gastmodus deaktiviert.");
    }

    private static string StringValue(JsonElement source, string name, string fallback = "")
    {
        return source.ValueKind == JsonValueKind.Object &&
               source.TryGetProperty(name, out var value) &&
               value.ValueKind == JsonValueKind.String
            ? value.GetString() ?? fallback
            : fallback;
    }

    private static JsonElement Property(JsonElement source, string name)
    {
        return source.ValueKind == JsonValueKind.Object && source.TryGetProperty(name, out var value)
            ? value.Clone()
            : default;
    }

    private static byte[] Protect(byte[] value) =>
        ProtectedData.Protect(value, DpapiEntropy, DataProtectionScope.CurrentUser);

    private static byte[] Unprotect(byte[] value) =>
        ProtectedData.Unprotect(value, DpapiEntropy, DataProtectionScope.CurrentUser);

    private static void WriteProtected(string path, byte[] value)
    {
        Directory.CreateDirectory(Path.GetDirectoryName(path)!);
        var temp = path + ".tmp-" + Guid.NewGuid().ToString("N");
        try
        {
            File.WriteAllBytes(temp, Protect(value));
            File.Move(temp, path, true);
        }
        finally
        {
            try { File.Delete(temp); } catch { }
        }
    }

    private static byte[]? ReadProtected(string path)
    {
        if (!File.Exists(path)) return null;
        return Unprotect(File.ReadAllBytes(path));
    }

    private static T? ReadProtectedJson<T>(string path)
    {
        var bytes = ReadProtected(path);
        return bytes is null ? default : JsonSerializer.Deserialize<T>(bytes, SerializerOptions());
    }

    private static void WriteProtectedJson<T>(string path, T value) =>
        WriteProtected(path, JsonSerializer.SerializeToUtf8Bytes(value, new JsonSerializerOptions { PropertyNamingPolicy = JsonNamingPolicy.CamelCase }));

    private Session? LoadSession()
    {
        _sessionCache ??= ReadProtectedJson<Session>(_sessionFile);
        return _sessionCache;
    }

    private void SaveSession(Session session)
    {
        _sessionCache = session;
        WriteProtectedJson(_sessionFile, session);
    }

    private string? GetPassphrase()
    {
        var value = ReadProtectedJson<PassphraseSecret>(_passphraseFile);
        return value?.Value;
    }

    private object AccountStatus()
    {
        var session = LoadSession();
        var vpnCount = ReadVpnProfiles().Count;
        return new
        {
            ok = true,
            account = session is null ? null : new
            {
                login = session.Login,
                name = session.Name,
                email = session.Email,
                repository = session.Repository,
                repositoryUrl = session.RepositoryUrl,
                lastBackupAt = session.LastBackupAt
            },
            hasPassphrase = !string.IsNullOrEmpty(GetPassphrase()),
            profileId = _profileId,
            profileName = _profileName,
            vpnProfileCount = vpnCount
        };
    }

    private object SetPassphrase(string passphrase)
    {
        if (passphrase.Length is < 12 or > 1024)
            throw new InvalidOperationException("Das Schleim-Cloud-Passwort muss mindestens 12 Zeichen lang sein.");
        WriteProtectedJson(_passphraseFile, new PassphraseSecret { Value = passphrase });
        return new { ok = true, saved = true };
    }

    private object SignOut()
    {
        try { File.Delete(_sessionFile); } catch { }
        try { File.Delete(_deviceFile); } catch { }
        _sessionCache = null;
        return new { ok = true, signedOut = true };
    }

    private async Task<object> BeginDeviceFlowAsync()
    {
        var response = await OAuthPostAsync(DeviceCodeUrl, new Dictionary<string, string>
        {
            ["client_id"] = GitHubAppClientId,
            ["scope"] = "repo read:user user:email offline_access"
        });
        var flow = new DeviceFlow
        {
            DeviceCode = JsonText(response, "device_code"),
            UserCode = JsonText(response, "user_code"),
            VerificationUri = JsonText(response, "verification_uri", "https://github.com/login/device"),
            IntervalSeconds = Math.Max(5, JsonInt(response, "interval", 5)),
            ExpiresAt = DateTimeOffset.UtcNow.AddSeconds(Math.Max(60, JsonInt(response, "expires_in", 900))).ToUnixTimeMilliseconds()
        };
        if (string.IsNullOrWhiteSpace(flow.DeviceCode) || string.IsNullOrWhiteSpace(flow.UserCode))
            throw new InvalidOperationException(JsonText(response, "error_description", "GitHub-Geräteanmeldung konnte nicht gestartet werden."));
        WriteProtectedJson(_deviceFile, flow);
        return new
        {
            ok = true,
            userCode = flow.UserCode,
            verificationUri = flow.VerificationUri,
            intervalSeconds = flow.IntervalSeconds,
            expiresAt = flow.ExpiresAt
        };
    }

    private async Task<object> PollDeviceFlowAsync()
    {
        var flow = ReadProtectedJson<DeviceFlow>(_deviceFile);
        if (flow is null || flow.ExpiresAt <= DateTimeOffset.UtcNow.ToUnixTimeMilliseconds())
        {
            try { File.Delete(_deviceFile); } catch { }
            throw new InvalidOperationException("Der GitHub-Gerätecode ist abgelaufen. Bitte starte die Anmeldung erneut.");
        }
        var token = await OAuthPostAsync(TokenUrl, new Dictionary<string, string>
        {
            ["client_id"] = GitHubAppClientId,
            ["device_code"] = flow.DeviceCode,
            ["grant_type"] = DeviceGrant
        });
        var error = JsonText(token, "error");
        if (error == "authorization_pending") return new { ok = true, pending = true, intervalSeconds = flow.IntervalSeconds };
        if (error == "slow_down")
        {
            flow.IntervalSeconds += 5;
            WriteProtectedJson(_deviceFile, flow);
            return new { ok = true, pending = true, intervalSeconds = flow.IntervalSeconds };
        }
        if (!string.IsNullOrEmpty(error))
            throw new InvalidOperationException(JsonText(token, "error_description", "GitHub-Anmeldung fehlgeschlagen."));
        if (string.IsNullOrWhiteSpace(JsonText(token, "access_token")))
            throw new InvalidOperationException("GitHub hat kein Zugriffstoken zurückgegeben.");

        var account = await CompleteLoginAsync(token);
        try { File.Delete(_deviceFile); } catch { }
        return new { ok = true, pending = false, account };
    }

    private async Task<object> CompleteLoginAsync(JsonDocument token)
    {
        var session = new Session
        {
            AccessToken = JsonText(token, "access_token"),
            RefreshToken = JsonText(token, "refresh_token"),
            ExpiresAt = DateTimeOffset.UtcNow.AddSeconds(Math.Max(60, JsonInt(token, "expires_in", 28800))).ToUnixTimeMilliseconds(),
            RefreshExpiresAt = DateTimeOffset.UtcNow.AddSeconds(Math.Max(0, JsonInt(token, "refresh_token_expires_in", 0))).ToUnixTimeMilliseconds()
        };
        using var userDoc = await GitHubJsonAsync(session, "/user");
        var user = userDoc.RootElement;
        var login = JsonText(user, "login");
        var userId = JsonLong(user, "id");
        using var emailDoc = await GitHubJsonAsync(session, "/user/emails?per_page=100");
        var email = emailDoc.RootElement.ValueKind == JsonValueKind.Array
            ? emailDoc.RootElement.EnumerateArray().FirstOrDefault(item =>
                item.TryGetProperty("primary", out var primary) && primary.GetBoolean() &&
                item.TryGetProperty("verified", out var verified) && verified.GetBoolean())
            : default;
        var verifiedEmail = email.ValueKind == JsonValueKind.Object ? JsonText(email, "email") : "";
        if (string.IsNullOrWhiteSpace(login) || userId <= 0 || string.IsNullOrWhiteSpace(verifiedEmail))
            throw new InvalidOperationException("Dein GitHub-Konto benötigt eine verifizierte primäre E-Mail-Adresse.");

        using var installations = await GitHubJsonAsync(session, "/user/installations?per_page=100");
        var installed = installations.RootElement.TryGetProperty("installations", out var installationArray) &&
                        installationArray.ValueKind == JsonValueKind.Array &&
                        installationArray.EnumerateArray().Any(item => JsonText(item, "app_slug") == GitHubAppSlug);
        if (!installed)
            throw new InvalidOperationException("Installiere zuerst die GitHub-App „Schleim OS Account“ und starte die Anmeldung erneut.");

        JsonDocument repo;
        try
        {
            repo = await GitHubJsonAsync(session, "/repos/" + Uri.EscapeDataString(login) + "/" + RepositoryName);
        }
        catch (GitHubApiException exception) when (exception.StatusCode == HttpStatusCode.NotFound)
        {
            repo = await GitHubJsonAsync(session, "/user/repos", HttpMethod.Post, new
            {
                name = RepositoryName,
                description = "Private Schleim OS cloud repository for personal settings and encrypted browser profile backups.",
                @private = true,
                auto_init = true,
                has_issues = false,
                has_projects = false,
                has_wiki = false
            });
        }
        using (repo)
        {
            var owner = repo.RootElement.TryGetProperty("owner", out var ownerNode) ? ownerNode : default;
            if (!JsonBool(repo.RootElement, "private") || JsonLong(owner, "id") != userId)
                throw new InvalidOperationException("Das Schleim-Cloud-Repository muss privat sein und deinem GitHub-Konto gehören.");
            session.UserId = userId;
            session.Login = login;
            session.Name = JsonText(user, "name", login);
            session.Email = verifiedEmail;
            session.Repository = JsonText(repo.RootElement, "full_name");
            session.RepositoryUrl = JsonText(repo.RootElement, "html_url");
            session.DefaultBranch = JsonText(repo.RootElement, "default_branch", "main");
            session.LastBackupAt = "";
        }
        SaveSession(session);
        return new
        {
            login = session.Login,
            name = session.Name,
            email = session.Email,
            repository = session.Repository,
            repositoryUrl = session.RepositoryUrl,
            lastBackupAt = session.LastBackupAt
        };
    }

    private static async Task<JsonDocument> OAuthPostAsync(string url, Dictionary<string, string> values)
    {
        using var request = new HttpRequestMessage(HttpMethod.Post, url)
        {
            Content = new FormUrlEncodedContent(values)
        };
        request.Headers.Accept.Add(new MediaTypeWithQualityHeaderValue("application/json"));
        request.Headers.UserAgent.ParseAdd("Schleim-Browser-Windows");
        using var response = await Http.SendAsync(request);
        var text = await response.Content.ReadAsStringAsync();
        var document = JsonDocument.Parse(string.IsNullOrWhiteSpace(text) ? "{}" : text);
        if (!response.IsSuccessStatusCode)
        {
            var message = JsonText(document.RootElement, "error_description", JsonText(document.RootElement, "message", "GitHub-Anmeldung fehlgeschlagen."));
            document.Dispose();
            throw new InvalidOperationException(message);
        }
        return document;
    }

    private async Task<JsonDocument> GitHubJsonAsync(Session session, string path, HttpMethod? method = null, object? body = null)
    {
        await RefreshSessionIfNeededAsync(session);
        var uri = GitHubApi + (path.StartsWith('/') ? path : "/" + path);
        using var request = new HttpRequestMessage(method ?? HttpMethod.Get, uri);
        request.Headers.Accept.Add(new MediaTypeWithQualityHeaderValue("application/vnd.github+json"));
        request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", session.AccessToken);
        request.Headers.Add("X-GitHub-Api-Version", ApiVersion);
        request.Headers.UserAgent.ParseAdd("Schleim-Browser-Windows");
        if (body is not null) request.Content = new StringContent(JsonSerializer.Serialize(body), Encoding.UTF8, "application/json");
        using var response = await Http.SendAsync(request);
        var text = await response.Content.ReadAsStringAsync();
        var document = JsonDocument.Parse(string.IsNullOrWhiteSpace(text) ? "{}" : text);
        if (!response.IsSuccessStatusCode)
        {
            var message = JsonText(document.RootElement, "message", "GitHub API request failed.");
            document.Dispose();
            throw new GitHubApiException(response.StatusCode, "GitHub API HTTP " + (int)response.StatusCode + ": " + message);
        }
        return document;
    }

    private async Task RefreshSessionIfNeededAsync(Session session)
    {
        if (session.ExpiresAt == 0 || session.ExpiresAt > DateTimeOffset.UtcNow.AddMinutes(1).ToUnixTimeMilliseconds()) return;
        if (string.IsNullOrWhiteSpace(session.RefreshToken) || session.RefreshExpiresAt <= DateTimeOffset.UtcNow.AddMinutes(1).ToUnixTimeMilliseconds())
        {
            try { File.Delete(_sessionFile); } catch { }
            _sessionCache = null;
            throw new InvalidOperationException("Die GitHub-Anmeldung ist abgelaufen. Bitte verbinde dein Schleim-Konto erneut.");
        }
        var refreshed = await OAuthPostAsync(TokenUrl, new Dictionary<string, string>
        {
            ["client_id"] = GitHubAppClientId,
            ["grant_type"] = "refresh_token",
            ["refresh_token"] = session.RefreshToken
        });
        using (refreshed)
        {
            var root = refreshed.RootElement;
            session.AccessToken = JsonText(root, "access_token");
            session.RefreshToken = JsonText(root, "refresh_token", session.RefreshToken);
            session.ExpiresAt = DateTimeOffset.UtcNow.AddSeconds(Math.Max(60, JsonInt(root, "expires_in", 28800))).ToUnixTimeMilliseconds();
            session.RefreshExpiresAt = DateTimeOffset.UtcNow.AddSeconds(Math.Max(0, JsonInt(root, "refresh_token_expires_in", 15897600))).ToUnixTimeMilliseconds();
        }
        SaveSession(session);
    }

    private async Task VerifyPrivateRepositoryAsync(Session session)
    {
        if (string.IsNullOrWhiteSpace(session.Repository) ||
            !session.Repository.StartsWith(session.Login + "/", StringComparison.OrdinalIgnoreCase))
            throw new InvalidOperationException("Das Backup-Repository gehört nicht zum angemeldeten GitHub-Konto.");
        using var repo = await GitHubJsonAsync(session, "/repos/" + session.Repository);
        var owner = repo.RootElement.TryGetProperty("owner", out var ownerNode) ? ownerNode : default;
        if (!JsonBool(repo.RootElement, "private") || JsonLong(owner, "id") != session.UserId)
            throw new InvalidOperationException("Das Cloud-Repository ist nicht privat oder gehört nicht mehr zum angemeldeten Konto. Die Synchronisierung wurde gestoppt.");
    }

    private async Task<string?> GetContentsShaAsync(Session session, string path)
    {
        try
        {
            using var contents = await GitHubJsonAsync(session, ContentsPath(session, path) + "?ref=" + Uri.EscapeDataString(session.DefaultBranch));
            return JsonText(contents.RootElement, "sha");
        }
        catch (GitHubApiException exception) when (exception.StatusCode == HttpStatusCode.NotFound)
        {
            return null;
        }
    }

    private async Task<DateTimeOffset> UploadEnvelopeAsync(Session session, string path, byte[] envelopeBytes, string message)
    {
        if (!path.StartsWith("schleim-browser/", StringComparison.Ordinal) || path.Contains("..", StringComparison.Ordinal))
            throw new InvalidOperationException("Ungültiger Schleim-Cloud-Backup-Pfad.");
        await RefreshSessionIfNeededAsync(session);
        await VerifyPrivateRepositoryAsync(session);
        var sha = await GetContentsShaAsync(session, path);
        var body = new Dictionary<string, object?>
        {
            ["message"] = message,
            ["content"] = Convert.ToBase64String(envelopeBytes),
            ["branch"] = string.IsNullOrWhiteSpace(session.DefaultBranch) ? "main" : session.DefaultBranch
        };
        if (!string.IsNullOrWhiteSpace(sha)) body["sha"] = sha;
        using var response = await GitHubJsonAsync(session, ContentsPath(session, path), HttpMethod.Put, body);
        session.LastBackupAt = DateTimeOffset.UtcNow.ToString("O");
        SaveSession(session);
        return DateTimeOffset.Parse(session.LastBackupAt);
    }

    private async Task<JsonDocument> DownloadEnvelopeAsync(Session session, IEnumerable<string> paths)
    {
        await RefreshSessionIfNeededAsync(session);
        await VerifyPrivateRepositoryAsync(session);
        foreach (var path in paths.Distinct())
        {
            if (!path.StartsWith("schleim-browser/", StringComparison.Ordinal) || path.Contains("..", StringComparison.Ordinal))
                throw new InvalidOperationException("Ungültiger Schleim-Cloud-Backup-Pfad.");
            try
            {
                using var file = await GitHubJsonAsync(session, ContentsPath(session, path) + "?ref=" + Uri.EscapeDataString(session.DefaultBranch));
                var encoded = JsonText(file.RootElement, "content").Replace(" ", "").Replace("\r", "").Replace("\n", "");
                if (string.IsNullOrWhiteSpace(encoded)) continue;
                var bytes = Convert.FromBase64String(encoded);
                var parsed = JsonDocument.Parse(bytes);
                if (JsonText(parsed.RootElement, "format") == BackupFormat) return parsed;
                parsed.Dispose();
                throw new InvalidOperationException("Die Cloud-Datei enthält keine unterstützte AES-256-GCM-Verschlüsselungshülle.");
            }
            catch (GitHubApiException exception) when (exception.StatusCode == HttpStatusCode.NotFound)
            {
                // Try the previous profile ID based path for old backups.
            }
        }
        throw new FileNotFoundException("Keine verschlüsselte Browsersicherung im privaten Schleim-Cloud-Repository gefunden.");
    }


    private static string ContentsPath(Session session, string path) =>
        "/repos/" + session.Repository + "/contents/" +
        string.Join("/", path.Split('/').Select(Uri.EscapeDataString));

    private static byte[] CreateZip(Dictionary<string, byte[]> files)
    {
        if (files.Count is < 1 or > 5000) throw new InvalidOperationException("Das Browser-Backup enthält eine ungültige Dateianzahl.");
        using var output = new MemoryStream();
        using (var archive = new ZipArchive(output, ZipArchiveMode.Create, true))
        {
            foreach (var pair in files)
            {
                var name = pair.Key.Replace('\\', '/');
                if (string.IsNullOrWhiteSpace(name) || name.StartsWith('/') || name.Split('/').Contains("..") ||
                    Regex.IsMatch(name, "^[A-Za-z]:"))
                    throw new InvalidOperationException("Das Browser-Backup enthält einen unsicheren Dateipfad.");
                if (pair.Value.Length > MaxBackupBytes) throw new InvalidOperationException("Eine Backup-Datei ist zu groß.");
                var entry = archive.CreateEntry(name, CompressionLevel.Optimal);
                using var stream = entry.Open();
                stream.Write(pair.Value);
            }
        }
        var result = output.ToArray();
        if (result.Length > MaxBackupBytes) throw new InvalidOperationException("Das Browser-Backup überschreitet 45 MB.");
        return result;
    }

    private static BackupEnvelope Encrypt(byte[] plain, string passphrase)
    {
        if (passphrase.Length < 12) throw new InvalidOperationException("Das Schleim-Cloud-Passwort muss mindestens 12 Zeichen lang sein.");
        if (plain.Length > MaxBackupBytes) throw new InvalidOperationException("Die zu verschlüsselnde Sicherung ist zu groß.");
        var salt = RandomNumberGenerator.GetBytes(16);
        var iv = RandomNumberGenerator.GetBytes(12);
        var key = Rfc2898DeriveBytes.Pbkdf2(passphrase, salt, BackupIterations, HashAlgorithmName.SHA256, 32);
        var ciphertext = new byte[plain.Length];
        var tag = new byte[16];
        using (var aes = new AesGcm(key, 16)) aes.Encrypt(iv, plain, ciphertext, tag);
        var combined = new byte[ciphertext.Length + tag.Length];
        Buffer.BlockCopy(ciphertext, 0, combined, 0, ciphertext.Length);
        Buffer.BlockCopy(tag, 0, combined, ciphertext.Length, tag.Length);
        CryptographicOperations.ZeroMemory(key);
        return new BackupEnvelope
        {
            Format = BackupFormat,
            SchemaVersion = 1,
            Cipher = "AES-256-GCM",
            Kdf = BackupKdf,
            Iterations = BackupIterations,
            Salt = Convert.ToBase64String(salt),
            Iv = Convert.ToBase64String(iv),
            Ciphertext = Convert.ToBase64String(combined)
        };
    }

    private static byte[] Decrypt(JsonElement envelope, string passphrase)
    {
        if (JsonText(envelope, "format") != BackupFormat ||
            JsonInt(envelope, "schemaVersion") != 1 ||
            JsonText(envelope, "cipher") != "AES-256-GCM" ||
            JsonText(envelope, "kdf") != BackupKdf)
            throw new InvalidDataException("Die Cloud-Sicherung besitzt ein unbekanntes oder nicht unterstütztes Format.");
        var iterations = JsonInt(envelope, "iterations");
        if (iterations is < 100000 or > 500000) throw new InvalidDataException("Ungültige Schlüsselableitung in der Cloud-Sicherung.");
        byte[] salt;
        byte[] iv;
        byte[] encrypted;
        try
        {
            salt = Convert.FromBase64String(JsonText(envelope, "salt"));
            iv = Convert.FromBase64String(JsonText(envelope, "iv"));
            encrypted = Convert.FromBase64String(JsonText(envelope, "ciphertext"));
        }
        catch (FormatException)
        {
            throw new InvalidDataException("Die Cloud-Sicherung enthält ungültige Base64-Daten.");
        }
        if (salt.Length != 16 || iv.Length != 12 || encrypted.Length < 16 || encrypted.Length > MaxBackupBytes)
            throw new InvalidDataException("Die verschlüsselte Cloud-Sicherung ist beschädigt oder zu groß.");
        var cipherLength = encrypted.Length - 16;
        var key = Rfc2898DeriveBytes.Pbkdf2(passphrase, salt, iterations, HashAlgorithmName.SHA256, 32);
        var plain = new byte[cipherLength];
        try
        {
            using var aes = new AesGcm(key, 16);
            aes.Decrypt(iv, encrypted.AsSpan(0, cipherLength), encrypted.AsSpan(cipherLength, 16), plain);
            return plain;
        }
        catch (CryptographicException)
        {
            throw new InvalidOperationException("Schleim-Cloud-Passwort falsch oder Cloud-Sicherung beschädigt.");
        }
        finally
        {
            CryptographicOperations.ZeroMemory(key);
        }
    }

    private List<VaultEntry> ReadVault()
    {
        try
        {
            var bytes = ReadProtected(_vaultFile);
            if (bytes is null) return new List<VaultEntry>();
            var items = JsonSerializer.Deserialize<List<VaultEntry>>(bytes, SerializerOptions()) ?? new List<VaultEntry>();
            return items.Take(MaxVaultEntries).ToList();
        }
        catch
        {
            throw new InvalidOperationException("Der verschlüsselte Passwortspeicher kann nicht gelesen werden.");
        }
    }

    private void WriteVault(List<VaultEntry> items)
    {
        if (items.Count > MaxVaultEntries) throw new InvalidOperationException("Der Passwortspeicher ist voll (maximal 500 Einträge).");
        WriteProtectedJson(_vaultFile, items);
    }

    private object[] ListPasswords() =>
        ReadVault().OrderBy(item => item.Origin, StringComparer.CurrentCultureIgnoreCase)
            .Select(item => (object)new
            {
                id = item.Id,
                origin = item.Origin,
                username = item.Username,
                createdAt = item.CreatedAt,
                updatedAt = item.UpdatedAt
            }).ToArray();

    private object SavePassword(JsonElement request)
    {
        var item = Property(request, "item");
        var source = item.ValueKind == JsonValueKind.Object ? item : request;
        var rawOrigin = StringValue(source, "origin");
        if (!Uri.TryCreate(rawOrigin, UriKind.Absolute, out var uri) ||
            (uri.Scheme != Uri.UriSchemeHttp && uri.Scheme != Uri.UriSchemeHttps) ||
            !string.IsNullOrEmpty(uri.UserInfo))
            throw new InvalidOperationException("Nur gültige HTTP- oder HTTPS-Webseiten können gespeichert werden.");
        var origin = uri.GetLeftPart(UriPartial.Authority);
        var username = StringValue(source, "username").Trim();
        var password = StringValue(source, "password");
        var id = StringValue(source, "id");
        if (string.IsNullOrWhiteSpace(username)) throw new InvalidOperationException("Benutzername darf nicht leer sein.");
        if (string.IsNullOrEmpty(password) || password.Length > 4096) throw new InvalidOperationException("Passwort ist leer oder zu lang.");
        var items = ReadVault();
        var entry = !string.IsNullOrWhiteSpace(id)
            ? items.FirstOrDefault(candidate => candidate.Id == id)
            : items.FirstOrDefault(candidate => candidate.Origin == origin && candidate.Username == username);
        var now = DateTimeOffset.UtcNow.ToString("O");
        if (entry is null)
        {
            if (items.Count >= MaxVaultEntries) throw new InvalidOperationException("Der Passwortspeicher ist voll (maximal 500 Einträge).");
            entry = new VaultEntry { Id = Guid.NewGuid().ToString("N"), CreatedAt = now };
            items.Add(entry);
        }
        entry.Origin = origin;
        entry.Username = username;
        entry.Password = password;
        entry.UpdatedAt = now;
        WriteVault(items);
        return new { ok = true, item = new { id = entry.Id, origin = entry.Origin, username = entry.Username, createdAt = entry.CreatedAt, updatedAt = entry.UpdatedAt } };
    }

    private object GetPassword(string id)
    {
        if (string.IsNullOrWhiteSpace(id)) throw new InvalidOperationException("Login-ID fehlt.");
        var item = ReadVault().FirstOrDefault(candidate => candidate.Id == id);
        if (item is null) throw new InvalidOperationException("Gespeicherter Login wurde nicht gefunden.");
        return new { ok = true, item = new { id = item.Id, origin = item.Origin, username = item.Username, password = item.Password } };
    }

    private object RemovePassword(string id)
    {
        var items = ReadVault();
        var removed = items.RemoveAll(item => item.Id == id) > 0;
        if (removed) WriteVault(items);
        return new { ok = true, removed };
    }

    private List<VpnProfile> ReadVpnProfiles()
    {
        try
        {
            var bytes = ReadProtected(_vpnFile);
            if (bytes is null) return new List<VpnProfile>();
            return (JsonSerializer.Deserialize<List<VpnProfile>>(bytes, SerializerOptions()) ?? new List<VpnProfile>())
                .Where(item => !string.IsNullOrWhiteSpace(item.Id) && !string.IsNullOrWhiteSpace(item.Name))
                .Take(MaxVpnProfiles).ToList();
        }
        catch
        {
            throw new InvalidOperationException("Die verschlüsselten WireGuard-Profile können nicht gelesen werden.");
        }
    }

    private void WriteVpnProfiles(List<VpnProfile> profiles)
    {
        if (profiles.Count > MaxVpnProfiles) throw new InvalidOperationException("Maximal 100 WireGuard-Profile sind möglich.");
        WriteProtectedJson(_vpnFile, profiles);
    }

    private static string ValidateWireGuardConfig(string text)
    {
        if (string.IsNullOrWhiteSpace(text) || text.Length > 256 * 1024)
            throw new InvalidOperationException("WireGuard-Konfiguration ist leer oder zu groß.");
        var allowed = new Dictionary<string, HashSet<string>>(StringComparer.Ordinal)
        {
            ["Interface"] = new HashSet<string>(new[] { "PrivateKey", "Address", "DNS", "MTU", "ListenPort", "Table" }, StringComparer.Ordinal),
            ["Peer"] = new HashSet<string>(new[] { "PublicKey", "PresharedKey", "AllowedIPs", "Endpoint", "PersistentKeepalive" }, StringComparer.Ordinal)
        };
        var section = "";
        var hasInterface = false;
        var hasPrivateKey = false;
        var hasPeer = false;
        var output = new List<string>();
        foreach (var raw in text.Split(new[] { "\r\n", "\n" }, StringSplitOptions.None))
        {
            var line = raw.Trim();
            if (line.Length == 0 || line.StartsWith('#') || line.StartsWith(';')) continue;
            var sectionMatch = Regex.Match(line, "^\\[([A-Za-z]+)\\]$");
            if (sectionMatch.Success)
            {
                section = sectionMatch.Groups[1].Value;
                if (!allowed.ContainsKey(section)) throw new InvalidOperationException("Nicht unterstützter WireGuard-Abschnitt: " + section);
                if (section == "Interface")
                {
                    if (hasInterface) throw new InvalidOperationException("Die Konfiguration enthält mehrere Interface-Abschnitte.");
                    hasInterface = true;
                }
                else hasPeer = true;
                output.Add("[" + section + "]");
                continue;
            }
            var pair = Regex.Match(line, "^([A-Za-z]+)\\s*=\\s*(.*?)\\s*$");
            if (!pair.Success || string.IsNullOrEmpty(section) || !allowed[section].Contains(pair.Groups[1].Value))
                throw new InvalidOperationException("Nicht erlaubte oder ungültige WireGuard-Einstellung: " + line.Split('=')[0].Trim());
            if (section == "Interface" && pair.Groups[1].Value == "PrivateKey") hasPrivateKey = pair.Groups[2].Value.Length > 0;
            output.Add(pair.Groups[1].Value + " = " + pair.Groups[2].Value);
        }
        if (!hasInterface || !hasPrivateKey || !hasPeer)
            throw new InvalidOperationException("Konfiguration benötigt [Interface], PrivateKey und mindestens einen [Peer].");
        return string.Join("\n", output) + "\n";
    }

    private object[] ListVpnProfiles() =>
        ReadVpnProfiles().OrderBy(item => item.Name, StringComparer.CurrentCultureIgnoreCase)
            .Select(item => (object)new { id = item.Id, name = item.Name, connected = item.Connected }).ToArray();

    private object ImportVpnProfile(string name, string config)
    {
        var cleanName = Regex.Replace(name ?? "", "[\\x00-\\x1f]", "").Trim();
        if (cleanName.Length is < 1 or > 80 || cleanName.IndexOfAny(Path.GetInvalidFileNameChars()) >= 0)
            throw new InvalidOperationException("Der VPN-Profilname ist ungültig.");
        var validated = ValidateWireGuardConfig(config);
        var profiles = ReadVpnProfiles();
        if (profiles.Any(item => item.Name.Equals(cleanName, StringComparison.OrdinalIgnoreCase)))
            throw new InvalidOperationException("Ein WireGuard-Profil mit diesem Namen existiert bereits.");
        if (profiles.Count >= MaxVpnProfiles) throw new InvalidOperationException("Maximal 100 WireGuard-Profile sind möglich.");
        var entry = new VpnProfile
        {
            Id = Guid.NewGuid().ToString("N"),
            Name = cleanName,
            Config = validated,
            TunnelName = "Schleim-" + Guid.NewGuid().ToString("N")[..8]
        };
        profiles.Add(entry);
        WriteVpnProfiles(profiles);
        return new { ok = true, item = new { id = entry.Id, name = entry.Name, connected = false } };
    }

    private static string? FindWireGuardExecutable()
    {
        var programFiles = Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles);
        var x86 = Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86);
        var candidates = new[]
        {
            Path.Combine(programFiles, "WireGuard", "wireguard.exe"),
            Path.Combine(x86, "WireGuard", "wireguard.exe")
        };
        return candidates.FirstOrDefault(File.Exists);
    }

    private async Task RunWireGuardAsync(string arguments)
    {
        var executable = FindWireGuardExecutable();
        if (executable is null)
            throw new InvalidOperationException("WireGuard für Windows ist nicht installiert. Installiere WireGuard von wireguard.com und starte Schleim Browser erneut.");
        var startInfo = new ProcessStartInfo
        {
            FileName = executable,
            Arguments = arguments,
            UseShellExecute = true,
            Verb = "runas",
            WorkingDirectory = Path.GetDirectoryName(executable)!
        };
        using var process = Process.Start(startInfo) ?? throw new InvalidOperationException("WireGuard konnte nicht gestartet werden.");
        using var timeout = new CancellationTokenSource(TimeSpan.FromSeconds(90));
        try { await process.WaitForExitAsync(timeout.Token); }
        catch (OperationCanceledException) { throw new TimeoutException("Der WireGuard-Dienst hat nicht innerhalb von 90 Sekunden geantwortet."); }
        if (process.ExitCode != 0) throw new InvalidOperationException("WireGuard konnte den angeforderten Tunnelvorgang nicht ausführen (Exitcode " + process.ExitCode + ").");
    }

    private async Task<object> ConnectVpnAsync(string id)
    {
        var profiles = ReadVpnProfiles();
        var item = profiles.FirstOrDefault(profile => profile.Id == id) ?? throw new InvalidOperationException("VPN-Profil wurde nicht gefunden.");
        if (item.Connected) return new { ok = true, connected = true, note = "WireGuard-Tunnel ist bereits aktiv." };
        var tempDirectory = Path.Combine(_stateDirectory, "vpn-temp");
        Directory.CreateDirectory(tempDirectory);
        var tempFile = Path.Combine(tempDirectory, item.TunnelName + ".conf");
        try
        {
            if (File.Exists(tempFile)) File.Delete(tempFile);
            await File.WriteAllTextAsync(tempFile, item.Config, new UTF8Encoding(false));
            await RunWireGuardAsync("/installtunnelservice \"" + tempFile + "\"");
            item.Connected = true;
            WriteVpnProfiles(profiles);
            return new { ok = true, connected = true, note = "WireGuard-Tunnel aktiviert." };
        }
        finally
        {
            try { File.Delete(tempFile); } catch { }
        }
    }

    private async Task<object> DisconnectVpnAsync(string id)
    {
        var profiles = ReadVpnProfiles();
        var item = profiles.FirstOrDefault(profile => profile.Id == id) ?? throw new InvalidOperationException("VPN-Profil wurde nicht gefunden.");
        if (!item.Connected) return new { ok = true, connected = false };
        await RunWireGuardAsync("/uninstalltunnelservice \"" + item.TunnelName + "\"");
        item.Connected = false;
        WriteVpnProfiles(profiles);
        return new { ok = true, connected = false };
    }

    private async Task<object> RemoveVpnProfileAsync(string id)
    {
        var profiles = ReadVpnProfiles();
        var item = profiles.FirstOrDefault(profile => profile.Id == id);
        if (item is null) return new { ok = true, removed = false };
        if (item.Connected) await DisconnectVpnAsync(id);
        profiles = ReadVpnProfiles();
        profiles.RemoveAll(profile => profile.Id == id);
        WriteVpnProfiles(profiles);
        return new { ok = true, removed = true };
    }

    private async Task<object> BackupVpnProfilesAsync()
    {
        var session = LoadSession() ?? throw new InvalidOperationException("Bitte verbinde zuerst dein Schleim-Konto.");
        var passphrase = GetPassphrase() ?? throw new InvalidOperationException("Lege zuerst dein Schleim-Cloud-Passwort fest.");
        var result = await BackupVpnProfilesCoreAsync(session, passphrase);
        return new { ok = true, uploaded = result.Uploaded };
    }

    private async Task<object> RestoreVpnProfilesAsync()
    {
        var session = LoadSession() ?? throw new InvalidOperationException("Bitte verbinde zuerst dein Schleim-Konto.");
        var passphrase = GetPassphrase() ?? throw new InvalidOperationException("Lege zuerst dein Schleim-Cloud-Passwort fest.");
        var result = await RestoreVpnProfilesCoreAsync(session, passphrase);
        return new { ok = true, imported = result.Imported, replaced = result.Replaced };
    }

    private string ProfileSlug()
    {
        var normalized = _profileName.Normalize(NormalizationForm.FormKD);
        var stripped = new string(normalized.Where(c => CharUnicodeInfo.GetUnicodeCategory(c) != UnicodeCategory.NonSpacingMark).ToArray());
        var slug = Regex.Replace(stripped.ToLowerInvariant(), "[^a-z0-9]+", "-").Trim('-');
        return string.IsNullOrWhiteSpace(slug) ? "profile" : slug[..Math.Min(40, slug.Length)];
    }

    private string ProfileBackupPath() =>
        _profileName.Equals("Standard", StringComparison.OrdinalIgnoreCase)
            ? "schleim-browser/profile-v1.enc"
            : "schleim-browser/profiles/" + ProfileSlug() + "/profile-v1.enc";

    private IEnumerable<string> ProfileBackupCandidates()
    {
        if (_profileName.Equals("Standard", StringComparison.OrdinalIgnoreCase))
            return new[] { "schleim-browser/profile-v1.enc" };
        return new[]
        {
            ProfileBackupPath(),
            "schleim-browser/profiles/" + _profileId + "/profile-v1.enc"
        };
    }

    private async Task<object> CreateCloudBackupAsync(JsonElement request)
    {
        var session = LoadSession() ?? throw new InvalidOperationException("Bitte verbinde zuerst dein Schleim-Konto.");
        var passphrase = GetPassphrase() ?? throw new InvalidOperationException("Lege zuerst dein Schleim-Cloud-Passwort fest.");
        var browserData = Property(request, "browserData");
        var bookmarks = Property(browserData, "bookmarks");
        var history = Property(browserData, "history");
        var tabs = Property(browserData, "tabs");
        var extensionData = Property(browserData, "extensionData");
        var passwords = ReadVault();
        var profile = new Dictionary<string, object?>
        {
            ["format"] = "schleim-browser-profile",
            ["schemaVersion"] = 1,
            ["exportedAt"] = DateTimeOffset.UtcNow.ToString("O"),
            ["ownerLogin"] = session.Login,
            ["preferences"] = new Dictionary<string, object?>
            {
                ["browser_bookmarks"] = bookmarks.ValueKind == JsonValueKind.Undefined ? "[]" : bookmarks.GetRawText(),
                ["browser_history"] = history.ValueKind == JsonValueKind.Undefined ? "[]" : history.GetRawText(),
                ["saved_open_tabs"] = tabs.ValueKind == JsonValueKind.Undefined ? "[]" : tabs.GetRawText(),
                ["saved_active_tab"] = JsonInt(browserData, "activeTabIndex", 0),
                ["desktop_mode"] = browserData.ValueKind == JsonValueKind.Object && browserData.TryGetProperty("desktopMode", out var desktopMode) ? desktopMode.ValueKind == JsonValueKind.True : true,
                ["schleim_extension_data"] = extensionData.ValueKind == JsonValueKind.Undefined ? "{}" : extensionData.GetRawText()
            },
            ["passwords"] = passwords.Select(item => new
            {
                guid = item.Id,
                origin = item.Origin,
                formActionOrigin = "",
                httpRealm = "",
                username = item.Username,
                password = item.Password
            }).ToArray(),
            ["addons"] = Array.Empty<object>(),
            ["windowsExtensions"] = Array.Empty<object>()
        };
        var zip = CreateZip(new Dictionary<string, byte[]>
        {
            ["profile.json"] = JsonSerializer.SerializeToUtf8Bytes(profile, ProgramJsonOptions())
        });
        if (zip.Length > MaxBackupBytes) throw new InvalidOperationException("Das Browser-Backup überschreitet 45 MB.");
        var envelope = Encrypt(zip, passphrase);
        var envelopeBytes = JsonSerializer.SerializeToUtf8Bytes(envelope, ProgramJsonOptions());
        await UploadEnvelopeAsync(session, ProfileBackupPath(), envelopeBytes, "Update encrypted Schleim Browser profile backup");
        var vpnResult = await BackupVpnProfilesCoreAsync(session, passphrase);
        return new
        {
            ok = true,
            bytes = zip.Length,
            bookmarks = bookmarks.ValueKind == JsonValueKind.Array ? bookmarks.GetArrayLength() : 0,
            history = history.ValueKind == JsonValueKind.Array ? history.GetArrayLength() : 0,
            tabs = tabs.ValueKind == JsonValueKind.Array ? tabs.GetArrayLength() : 0,
            passwords = passwords.Count,
            vpnUploaded = vpnResult.Uploaded,
            lastBackupAt = LoadSession()?.LastBackupAt
        };
    }

    private async Task<object> RestoreCloudBackupAsync()
    {
        var session = LoadSession() ?? throw new InvalidOperationException("Bitte verbinde zuerst dein Schleim-Konto.");
        var passphrase = GetPassphrase() ?? throw new InvalidOperationException("Lege zuerst dein Schleim-Cloud-Passwort fest.");
        using var envelopeDoc = await DownloadEnvelopeAsync(session, ProfileBackupCandidates());
        var zipped = Decrypt(envelopeDoc.RootElement, passphrase);
        using var zipStream = new MemoryStream(zipped);
        using var archive = new ZipArchive(zipStream, ZipArchiveMode.Read, true);
        var entry = archive.GetEntry("profile.json") ?? throw new InvalidDataException("Die Cloud-Sicherung enthält keine Profildaten.");
        if (entry.Length > MaxBackupBytes) throw new InvalidDataException("Die Profildaten in der Sicherung sind zu groß.");
        using var entryStream = entry.Open();
        using var profileDoc = await JsonDocument.ParseAsync(entryStream);
        var profile = profileDoc.RootElement;
        if (JsonText(profile, "format") != "schleim-browser-profile" || JsonInt(profile, "schemaVersion") != 1)
            throw new InvalidDataException("Das Browser-Backup hat ein unbekanntes Format.");
        if (JsonText(profile, "ownerLogin") != session.Login)
            throw new InvalidDataException("Die Sicherung gehört nicht zum angemeldeten GitHub-Konto.");
        var preferences = profile.TryGetProperty("preferences", out var prefs) ? prefs : default;
        var bookmarks = ParseArrayPreference(preferences, "browser_bookmarks");
        var history = ParseArrayPreference(preferences, "browser_history");
        var tabs = ParseArrayPreference(preferences, "saved_open_tabs");
        var extensionData = ParseObjectPreference(preferences, "schleim_extension_data");
        var passwords = new List<VaultEntry>();
        if (profile.TryGetProperty("passwords", out var passwordArray) && passwordArray.ValueKind == JsonValueKind.Array)
        {
            foreach (var item in passwordArray.EnumerateArray())
            {
                var origin = JsonText(item, "origin");
                var username = JsonText(item, "username");
                var password = JsonText(item, "password");
                var id = JsonText(item, "guid", Guid.NewGuid().ToString("N"));
                if (Uri.TryCreate(origin, UriKind.Absolute, out var uri) && (uri.Scheme == "https" || uri.Scheme == "http") &&
                    !string.IsNullOrWhiteSpace(username) && !string.IsNullOrEmpty(password))
                    passwords.Add(new VaultEntry { Id = id, Origin = uri.GetLeftPart(UriPartial.Authority), Username = username, Password = password });
            }
        }
        var mergedPasswords = ReadVault();
        var importedPasswords = 0;
        foreach (var restored in passwords)
        {
            var existing = mergedPasswords.FirstOrDefault(item =>
                item.Origin.Equals(restored.Origin, StringComparison.OrdinalIgnoreCase) &&
                item.Username.Equals(restored.Username, StringComparison.Ordinal));
            if (existing is null)
            {
                if (mergedPasswords.Count >= MaxVaultEntries) continue;
                mergedPasswords.Add(restored);
                importedPasswords++;
            }
            else
            {
                existing.Password = restored.Password;
                existing.UpdatedAt = DateTimeOffset.UtcNow.ToString("O");
                importedPasswords++;
            }
        }
        WriteVault(mergedPasswords);
        var vpn = await RestoreVpnProfilesCoreAsync(session, passphrase);
        var activeTabIndex = preferences.ValueKind == JsonValueKind.Object && preferences.TryGetProperty("saved_active_tab", out var activeTabNode) && activeTabNode.TryGetInt32(out var activeIndex)
            ? Math.Max(0, activeIndex)
            : 0;
        var desktopMode = preferences.ValueKind == JsonValueKind.Object && preferences.TryGetProperty("desktop_mode", out var desktopNode)
            ? desktopNode.ValueKind == JsonValueKind.True
            : true;
        return new
        {
            ok = true,
            bookmarks,
            history,
            tabs,
            extensionData,
            activeTabIndex,
            desktopMode,
            passwordsImported = importedPasswords,
            passwordsTotal = mergedPasswords.Count,
            vpnImported = vpn.Imported,
            vpnReplaced = vpn.Replaced,
            exportedAt = JsonText(profile, "exportedAt")
        };
    }

    private static JsonElement ParseArrayPreference(JsonElement preferences, string key)
    {
        if (preferences.ValueKind != JsonValueKind.Object || !preferences.TryGetProperty(key, out var value) || value.ValueKind != JsonValueKind.String) return JsonDocument.Parse("[]").RootElement.Clone();
        try
        {
            using var document = JsonDocument.Parse(value.GetString() ?? "[]");
            return document.RootElement.ValueKind == JsonValueKind.Array ? document.RootElement.Clone() : JsonDocument.Parse("[]").RootElement.Clone();
        }
        catch { return JsonDocument.Parse("[]").RootElement.Clone(); }
    }

    private static JsonElement ParseObjectPreference(JsonElement preferences, string key)
    {
        if (preferences.ValueKind != JsonValueKind.Object || !preferences.TryGetProperty(key, out var value) || value.ValueKind != JsonValueKind.String) return JsonDocument.Parse("{}").RootElement.Clone();
        try
        {
            using var document = JsonDocument.Parse(value.GetString() ?? "{}");
            return document.RootElement.ValueKind == JsonValueKind.Object ? document.RootElement.Clone() : JsonDocument.Parse("{}").RootElement.Clone();
        }
        catch { return JsonDocument.Parse("{}").RootElement.Clone(); }
    }

    private sealed record VpnBackupResult(int Uploaded, int Imported, int Replaced);

    private async Task<VpnBackupResult> BackupVpnProfilesCoreAsync(Session session, string passphrase)
    {
        var profiles = ReadVpnProfiles();
        var uploaded = 0;
        foreach (var profile in profiles)
        {
            var path = VpnRemoteDirectory() + "/" + VpnRemoteFileName(profile.Name);
            var envelope = Encrypt(Encoding.UTF8.GetBytes(profile.Config), passphrase);
            var envelopeBytes = JsonSerializer.SerializeToUtf8Bytes(envelope, ProgramJsonOptions());
            var sha = await GetContentsShaAsync(session, path);
            var payload = new Dictionary<string, object?>
            {
                ["message"] = "Update encrypted Schleim VPN profile",
                ["content"] = Convert.ToBase64String(envelopeBytes),
                ["branch"] = string.IsNullOrWhiteSpace(session.DefaultBranch) ? "main" : session.DefaultBranch
            };
            if (!string.IsNullOrWhiteSpace(sha)) payload["sha"] = sha;
            using var ignored = await GitHubJsonAsync(session, "/repos/" + session.Repository + "/contents/" + string.Join("/", path.Split('/').Select(Uri.EscapeDataString)), HttpMethod.Put, payload);
            uploaded++;
        }
        return new VpnBackupResult(uploaded, 0, 0);
    }

    private async Task<VpnBackupResult> RestoreVpnProfilesCoreAsync(Session session, string passphrase)
    {
        var remoteNames = await ListRemoteVpnNamesAsync(session);
        var imported = 0;
        var replaced = 0;
        foreach (var name in remoteNames)
        {
            JsonDocument? file = null;
            foreach (var directory in VpnRemoteDirectoryCandidates())
            {
                var candidatePath = directory + "/" + VpnRemoteFileName(name);
                try
                {
                    file = await GitHubJsonAsync(session, "/repos/" + session.Repository + "/contents/" + string.Join("/", candidatePath.Split('/').Select(Uri.EscapeDataString)) + "?ref=" + Uri.EscapeDataString(session.DefaultBranch));
                    break;
                }
                catch (GitHubApiException exception) when (exception.StatusCode == HttpStatusCode.NotFound) { }
            }
            if (file is null) continue;
            using (file)
            {
            var encoded = JsonText(file.RootElement, "content").Replace("\r", "").Replace("\n", "").Replace(" ", "");
            var envelopeBytes = Convert.FromBase64String(encoded);
            using var envelope = JsonDocument.Parse(envelopeBytes);
            var plain = Decrypt(envelope.RootElement, passphrase);
            var config = Encoding.UTF8.GetString(plain);
            ValidateWireGuardConfig(config);
            var profiles = ReadVpnProfiles();
            var existing = profiles.FirstOrDefault(x => x.Name.Equals(name, StringComparison.OrdinalIgnoreCase));
            if (existing is null)
            {
                profiles.Add(new VpnProfile { Id = Guid.NewGuid().ToString("N"), Name = name, Config = config, TunnelName = "Schleim-" + Guid.NewGuid().ToString("N")[..8] });
                imported++;
            }
            else
            {
                if (existing.Connected) await DisconnectVpnAsync(existing.Id);
                profiles = ReadVpnProfiles();
                var current = profiles.First(x => x.Id == existing.Id);
                current.Config = config;
                current.Connected = false;
                replaced++;
            }
            WriteVpnProfiles(profiles);
            }
        }
        return new VpnBackupResult(0, imported, replaced);
    }

    private string VpnRemoteDirectory() =>
        _profileName.Equals("Standard", StringComparison.OrdinalIgnoreCase)
            ? "schleim-browser/VPN/Server"
            : "schleim-browser/profiles/" + ProfileSlug() + "/VPN/Server";

    private IEnumerable<string> VpnRemoteDirectoryCandidates() =>
        _profileName.Equals("Standard", StringComparison.OrdinalIgnoreCase)
            ? new[] { VpnRemoteDirectory() }
            : new[] { VpnRemoteDirectory(), "schleim-browser/profiles/" + _profileId + "/VPN/Server" }.Distinct();

    private static string VpnRemoteFileName(string name) =>
        Convert.ToBase64String(Encoding.UTF8.GetBytes(name)).TrimEnd('=').Replace('+', '-').Replace('/', '_') + ".conf.enc";

    private async Task<List<string>> ListRemoteVpnNamesAsync(Session session)
    {
        var names = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        foreach (var directory in VpnRemoteDirectoryCandidates())
        {
            try
            {
                using var listing = await GitHubJsonAsync(session, "/repos/" + session.Repository + "/contents/" + string.Join("/", directory.Split('/').Select(Uri.EscapeDataString)) + "?ref=" + Uri.EscapeDataString(session.DefaultBranch));
                if (listing.RootElement.ValueKind != JsonValueKind.Array) continue;
                foreach (var item in listing.RootElement.EnumerateArray())
                {
                    if (JsonText(item, "type") != "file") continue;
                    var fileName = JsonText(item, "name");
                    if (!fileName.EndsWith(".conf.enc", StringComparison.OrdinalIgnoreCase)) continue;
                    var encoded = fileName[..^".conf.enc".Length].Replace('-', '+').Replace('_', '/');
                    encoded += new string('=', (4 - encoded.Length % 4) % 4);
                    try
                    {
                        var name = Encoding.UTF8.GetString(Convert.FromBase64String(encoded));
                        if (name.Length is > 0 and <= 80 && !name.Any(char.IsControl) && !name.Contains('/') && !name.Contains('\\')) names.Add(name);
                    }
                    catch { }
                }
            }
            catch (GitHubApiException exception) when (exception.StatusCode == HttpStatusCode.NotFound) { }
        }
        return names.OrderBy(x => x, StringComparer.CurrentCultureIgnoreCase).ToList();
    }

    private static JsonSerializerOptions ProgramJsonOptions() => new()
    {
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
        WriteIndented = false
    };

    private static string JsonText(JsonDocument document, string key, string fallback = "") =>
        JsonText(document.RootElement, key, fallback);

    private static string JsonText(JsonElement element, string key, string fallback = "")
    {
        return element.ValueKind == JsonValueKind.Object && element.TryGetProperty(key, out var value) &&
               value.ValueKind == JsonValueKind.String ? value.GetString() ?? fallback : fallback;
    }

    private static int JsonInt(JsonDocument document, string key, int fallback = 0) =>
        JsonInt(document.RootElement, key, fallback);

    private static int JsonInt(JsonElement element, string key, int fallback = 0)
    {
        return element.ValueKind == JsonValueKind.Object && element.TryGetProperty(key, out var value) &&
               value.TryGetInt32(out var number) ? number : fallback;
    }

    private static long JsonLong(JsonElement element, string key, long fallback = 0)
    {
        return element.ValueKind == JsonValueKind.Object && element.TryGetProperty(key, out var value) &&
               value.TryGetInt64(out var number) ? number : fallback;
    }

    private static bool JsonBool(JsonElement element, string key)
    {
        return element.ValueKind == JsonValueKind.Object && element.TryGetProperty(key, out var value) &&
               value.ValueKind == JsonValueKind.True;
    }

    private sealed class GitHubApiException : Exception
    {
        public HttpStatusCode StatusCode { get; }
        public GitHubApiException(HttpStatusCode statusCode, string message) : base(message) => StatusCode = statusCode;
    }


    private sealed class BackupEnvelope
    {
        public string Format { get; set; } = "";
        public int SchemaVersion { get; set; }
        public string Cipher { get; set; } = "";
        public string Kdf { get; set; } = "";
        public int Iterations { get; set; }
        public string Salt { get; set; } = "";
        public string Iv { get; set; } = "";
        public string Ciphertext { get; set; } = "";
    }

    private sealed class Session
    {
        public string AccessToken { get; set; } = "";
        public string RefreshToken { get; set; } = "";
        public long ExpiresAt { get; set; }
        public long RefreshExpiresAt { get; set; }
        public long UserId { get; set; }
        public string Login { get; set; } = "";
        public string Name { get; set; } = "";
        public string Email { get; set; } = "";
        public string Repository { get; set; } = "";
        public string RepositoryUrl { get; set; } = "";
        public string DefaultBranch { get; set; } = "main";
        public string LastBackupAt { get; set; } = "";
    }

    private sealed class DeviceFlow
    {
        public string DeviceCode { get; set; } = "";
        public string UserCode { get; set; } = "";
        public string VerificationUri { get; set; } = "https://github.com/login/device";
        public int IntervalSeconds { get; set; } = 5;
        public long ExpiresAt { get; set; }
    }

    private sealed class PassphraseSecret
    {
        public string Value { get; set; } = "";
    }

    private sealed class VaultEntry
    {
        public string Id { get; set; } = Guid.NewGuid().ToString("N");
        public string Origin { get; set; } = "";
        public string Username { get; set; } = "";
        public string Password { get; set; } = "";
        public string CreatedAt { get; set; } = DateTimeOffset.UtcNow.ToString("O");
        public string UpdatedAt { get; set; } = DateTimeOffset.UtcNow.ToString("O");
    }

    private sealed class VpnProfile
    {
        public string Id { get; set; } = Guid.NewGuid().ToString("N");
        public string Name { get; set; } = "";
        public string Config { get; set; } = "";
        public string TunnelName { get; set; } = "Schleim-" + Guid.NewGuid().ToString("N")[..8];
        public bool Connected { get; set; }
    }

    private static JsonSerializerOptions SerializerOptions() => new()
    {
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
        PropertyNameCaseInsensitive = true
    };
}
