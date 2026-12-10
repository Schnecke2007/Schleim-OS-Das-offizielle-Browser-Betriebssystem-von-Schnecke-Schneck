(() => {
  'use strict';

  // The native Windows Firefox fork always uses Schleim's brown appearance.
  // Android and ordinary browser installs keep their existing appearance controls.
  const IS_NATIVE_FIREFOX_DESKTOP = (() => {
    try {
      const runtime = globalThis.browser?.runtime || globalThis.chrome?.runtime;
      const manifest = runtime?.getManifest?.();
      return manifest?.browser_specific_settings?.gecko?.id === 'schleim-os-firefox@schneckeschneck.de';
    } catch { return false; }
  })();

  const SITE = 'https://schnecke1.wixsite.com/schnecke-schneck';
  const URLS = {
    home: SITE,
    social: SITE + '/meine-social-media-kan%C3%A4le',
    about: SITE + '/%C3%BCber-mich',
    projects: SITE + '/meine-projekte',
    shop: 'https://sites.google.com/view/schneckenshop/',
    website: SITE + '/%C3%BCber-unsere-webseite',
    fanapp: SITE + '/unsere-app',
    agbs: SITE + '/agbs',
    privacy: SITE + '/datenschutz',
    imprint: SITE + '/impressum',
    instagram: 'https://www.instagram.com/schnecke_schneck2007/',
    tiktok: 'https://www.tiktok.com/@schnecke_schneck2007',
    whatsapp: 'https://wa.me/491773988636',
    email: 'mailto:info.schnecke.schneck@gmail.com',
    googleReview: 'https://g.page/r/CfqIlATGmPYUEBM/review',
    scratch: 'https://scratch.mit.edu/',
    chatgpt: 'https://chatgpt.com/',
    voiceassistantDemo: 'https://ai-sprachassistent--majesticdandelion73001013.on.websim.com/',
    parentsettingsPen: 'https://codepen.io/Schnecke-Schneck/pen/bGyrrpp',
    schildiPen: 'https://codepen.io/Schnecke-Schneck/pen/JjqyyXm',
    chatgptPen: 'https://codepen.io/Schnecke-Schneck/pen/pomrrgP',
    fanAppDownload: 'https://download-ssofa-android--majesticdandelion73001013.on.websim.com/'
  };

  // Alle App-Namen und Beschreibungen richten sich an Besucherinnen und Besucher.
  const APPS = [
    {id:'websitehome',name:'Startseite',icon:'🏠',hint:'Willkommen und Seitenübersicht',keys:'home start willkommen fan webseite'},
    {id:'about',name:'Über Schnecke',icon:'🐌',hint:'Profil und Hintergrund',keys:'über mich profil bottrop creator technik'},
    {id:'social',name:'Social Media',icon:'📸',hint:'Instagram und TikTok',keys:'instagram tiktok social feeds videos'},
    {id:'projects',name:'Projektwelt',icon:'🧩',hint:'Alle veröffentlichten Projekte',keys:'projekte chatgpt elterneinstellungen schildi smartphone sprachassistent scratch'},
    {id:'studio',name:'Creator Studio',icon:'🚀',hint:'Marke und Leistungen',keys:'creator studio google unternehmen medien software'},
    {id:'website',name:'Fan-Webseite',icon:'🌐',hint:'Die komplette Seitenübersicht',keys:'wix fan homepage unterseiten website'},
    {id:'shop',name:'Schneckenshop',icon:'🛍️',hint:'Merch und Print-on-Demand',keys:'spreadshirt shop merchandise bestellung'},
    {id:'slimestore',name:'Schleim-Store',icon:'🛍️',hint:'Apps entdecken, installieren und vorschlagen',keys:'schleim-store schleim store slime store app store apps installieren websites webapps'},
    {id:'cloud',name:'Schleim Cloud',icon:'☁️',hint:'Dein persönlicher Cloud-Speicher für Dateien und Backups',keys:'schleim cloud konto dateien upload download synchronisierung backup'},
    {id:'fanapp',name:'Fan-App',icon:'📱',hint:'Die Community-App',keys:'fan app android download apk'},
    {id:'websiteinfo',name:'Über diese Website',icon:'ℹ️',hint:'Funktionen und Community',keys:'dark mode chat profile mitglieder gruppen ki'},
    {id:'voiceassistant',name:'AI Sprachassistent',icon:'🎙️',hint:'NovaVoice – Sprachassistent-Projekt',keys:'ai sprachassistent voice assistant novavoice'},
    {id:'parentsettings',name:'Elterneinstellungen',icon:'👨‍👩‍👧',hint:'Zugangscode, Zeitlimit und Einstellungen',keys:'elterneinstellungen projekt eltern code timer'},
    {id:'schildi',name:'Schildi Smartphone',icon:'📲',hint:'Smartphone-Simulation',keys:'schildi smartphone projekt pin'},
    {id:'chatgpt',name:'Eigenes ChatGPT',icon:'🤖',hint:'Eigene KI-Suchoberfläche',keys:'ki chatgpt künstliche intelligenz suche'},
    {id:'scratch',name:'Scratch-Projekt',icon:'🟧',hint:'Kreatives Programmierprojekt',keys:'scratch programmieren'},
    {id:'schleimcloud',name:'SchleimCloud PC',icon:'☁️',hint:'Persönliches Cloud-Projekt',keys:'schleimcloud nextcloud cloud speicher'},
    {id:'iptv',name:'IPTV & Medien',icon:'📺',hint:'Streaming und Medien-Setups',keys:'iptv streaming sonos tunein'},
    {id:'tech',name:'Tech Lab',icon:'💻',hint:'Technik und Experimente',keys:'android samsung galaxy linux lineagos raspberry pi'},
    {id:'contact',name:'Kontakt',icon:'✉️',hint:'Nachrichten und Kooperationen',keys:'kontakt whatsapp business email'},
    {id:'whatsapp',name:'WhatsApp Business',icon:'💬',hint:'Nachricht senden',keys:'whatsapp hotline chat nachricht'},
    {id:'email',name:'E-Mail',icon:'📨',hint:'Kontakt per E-Mail',keys:'email gmail mail'},
    {id:'google',name:'Google-Profil',icon:'⭐',hint:'Creator Studio bewerten',keys:'google bewertung rezension maps'},
    {id:'images',name:'Fotos',icon:'📸',hint:'Private Foto- und Video-Mediathek',keys:'fotos bilder galerie mediathek videos cloud hochladen suche'},
    {id:'camera',name:'Kamera',icon:'📷',hint:'JavaScript-Webkamera der Original-Extension; Android-App mit eigenem Hinweisbereich',keys:'kamera camera foto video selfie frontkamera rückkamera aufnehmen'},
    {id:'legal',name:'Rechtliches',icon:'⚖️',hint:'Impressum, Datenschutz und AGBs',keys:'rechtliches impressum datenschutz agb agbs bedingungen'},
    {id:'settings',name:'Einstellungen',icon:'⚙️',hint:'Darstellung und Kontrollzentrum',keys:'einstellungen wallpaper design helligkeit'}
  ];

  // Nur diese Hauptbereiche erscheinen auf dem Home-Bildschirm und in der globalen App-Suche.
  const HOME_APP_IDS = ['about','cloud','slimestore','social','projects','studio','website','shop','images','camera','contact','legal','settings'];
  // The old static Wix gallery URLs are no longer bundled. Keep the app usable
  // and offer the live public gallery below instead of referencing an undefined constant.
  const WIX_GALLERY_IMAGES = [];
  const PROJECT_CHILD_IDS = ['voiceassistant','parentsettings','schildi','chatgpt','scratch','schleimcloud','iptv','tech'];
  const CONTACT_CHILD_IDS = ['whatsapp','email','google'];
  let activeAppId = null;
  let projectHubActive = false;
  let contactHubActive = false;
  let selectedLegalDocument = 'imprint';

  const $ = (s, root=document) => root.querySelector(s);
  const $$ = (s, root=document) => [...root.querySelectorAll(s)];
  const saved = (key, fallback) => {
    try { const value = localStorage.getItem('ssos-' + key); return value === null ? fallback : JSON.parse(value); }
    catch { return fallback; }
  };
  const state = {
    language:saved('language',null), wallpaper:saved('wallpaper','midnight'), theme:saved('theme','dark'), brightness:saved('brightness',90),
    glass:saved('glass',78), volume:saved('volume',35), quiet:saved('quiet',false), sounds:saved('sounds',true),
    wifi:saved('wifi',true), bluetooth:saved('bluetooth',true), mobile:saved('mobile',true), rotation:saved('rotation',true),
    flashlight:saved('flashlight',false), reduceMotion:saved('reduceMotion',false)
  };
  if (IS_NATIVE_FIREFOX_DESKTOP) {
    state.theme = 'dark';
    state.wallpaper = 'midnight';
    document.documentElement.dataset.schleimBrownOnly = 'true';
    const colorScheme = document.querySelector('meta[name="color-scheme"]');
    if (colorScheme) colorScheme.setAttribute('content', 'dark');
  }
  const els = {
    language:$('#languageScreen'), intro:$('#introScreen'), home:$('#homeScreen'), app:$('#appScreen'), panel:$('#controlPanel'), search:$('#searchScreen'), lock:$('#lockScreen'),
    appContent:$('#appContent'), toast:$('#toast'), title:$('#appWindowTitle'), emoji:$('#appWindowEmoji'),
    searchInput:$('#searchInput'), searchResults:$('#searchResults'), screen:$('#screen')
  };
  let toastTimer = null;
  let audioContext = null;

  const esc = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));

  const LANGUAGES = {
    de: {name:'Deutsch', html:'de-DE'},
    en: {name:'English', html:'en'},
    nl: {name:'Nederlands', html:'nl-NL'}
  };
  const APP_LABELS = {
    en:{websitehome:'Home',about:'About',cloud:'Schleim Cloud',social:'Social Media',projects:'Projects',studio:'Creator Studio',website:'Fan website',shop:'Snail shop',slimestore:'Schleim-Store',fanapp:'Fan app',websiteinfo:'About this website',chatgpt:'Custom ChatGPT',parentsettings:'Parental settings',schildi:'Schildi Smartphone',voiceassistant:'AI voice assistant',scratch:'Scratch project',schleimcloud:'SchleimCloud PC',iptv:'IPTV & Media',tech:'Tech Lab',contact:'Contact',whatsapp:'WhatsApp Business',email:'Email',google:'Google profile',images:'Photos',camera:'Camera',legal:'Legal information',settings:'Settings'},
    nl:{websitehome:'Startpagina',about:'Over Schnecke',cloud:'Schleim Cloud',social:'Sociale media',projects:'Projecten',studio:'Creator Studio',website:'Fanwebsite',shop:'Slakkenwinkel',slimestore:'Schleim-Store',fanapp:'Fan-app',websiteinfo:'Over deze website',chatgpt:'Eigen ChatGPT',parentsettings:'Ouderinstellingen',schildi:'Schildi Smartphone',voiceassistant:'AI-spraakassistent',scratch:'Scratch-project',schleimcloud:'SchleimCloud PC',iptv:'IPTV & media',tech:'Tech Lab',contact:'Contact',whatsapp:'WhatsApp Business',email:'E-mail',google:'Google-profiel',images:'Foto’s',camera:'Camera',legal:'Juridische informatie',settings:'Instellingen'}
  };
  const HINT_LABELS = {
    en:{websitehome:'Welcome and page overview',about:'Profile and background',social:'Instagram and TikTok',projects:'Published projects and demos',studio:'Brand and services',website:'All fan website sections',shop:'Merchandise and print on demand',slimestore:'Discover apps in the Schleim-Store, install and suggest websites',fanapp:'Community app information',websiteinfo:'Features and community',chatgpt:'AI and development',parentsettings:'Project from the project overview',schildi:'Smartphone project',voiceassistant:'AI voice assistant project',scratch:'Creative coding project',schleimcloud:'Personal cloud project',iptv:'Streaming and media setups',tech:'Technology and experiments',contact:'Messages and collaborations',whatsapp:'Send a written message',email:'Contact by email',google:'Review the Creator Studio',images:'Private photo and video library',camera:'Original browser extension webcam; Android app shows a separate support notice',legal:'Imprint, privacy policy and terms',settings:'Appearance and language'},
    nl:{websitehome:'Welkom en pagina-overzicht',about:'Profiel en achtergrond',social:'Instagram en TikTok',projects:'Gepubliceerde projecten',studio:'Merk en diensten',website:'Alle onderdelen van de fanwebsite',shop:'Merchandise en print on demand',slimestore:'Ontdek apps in de Schleim-Store, installeer en stel websites voor',fanapp:'Informatie over de community-app',websiteinfo:'Functies en community',chatgpt:'AI en ontwikkeling',parentsettings:'Project uit het projectenoverzicht',schildi:'Smartphoneproject',voiceassistant:'AI-spraakassistentproject',scratch:'Creatief programmeerproject',schleimcloud:'Persoonlijk cloudproject',iptv:'Streaming en media-opstellingen',tech:'Technologie en experimenten',contact:'Berichten en samenwerkingen',whatsapp:'Een schriftelijk bericht sturen',email:'Contact via e-mail',google:'Beoordeel het Creator Studio',images:'Fotogalerij van de fanwebsite',legal:'Colofon, privacy en voorwaarden',settings:'Weergave en taal'}
  };
  // Phrase-level offline localization. Original German legal clauses remain available verbatim.
  const TEXT = {
    en:{
      'DIE DIGITALE WELT VON SCHNECKE SCHNECK':'THE DIGITAL WORLD OF SCHNECKE SCHNECK','Willkommen auf meiner offiziellen Fan-Webseite!':'Welcome to the official fan website!','Projekte, Technik, Social Media und Schneckenwelt – alles an einem Ort.':'Projects, technology, social media and the snail world – all in one place.','Hallo!':'Hello!','Schön, dass du da bist.':'Glad you are here.','Apps und Inhalte suchen':'Search apps and content','↓ Vom oberen Rand nach unten wischen – Kontrollzentrum öffnen':'Swipe down from the top edge to open Quick Settings','ENTDECKE DIE DIGITALE WELT':'EXPLORE THE DIGITAL WORLD','Schnecke Schneck':'Schnecke Schneck','Projekte & Creator-Welt':'Projects & Creator world','Schön, dass du hier bist.':'Glad you are here.','Entdecke die Apps':'Explore the apps','Alle anzeigen':'View all','Im Spotlight':'Featured','Einblick in das Cloud-Projekt':'Explore the cloud project','System starten':'Start system','Intro überspringen':'Skip intro','BUILT WITH 🐌':'BUILT WITH 🐌','Kontrollzentrum':'Quick Settings','WLAN':'Wi-Fi','Verbunden':'Connected','Bluetooth':'Bluetooth','Ruhemodus':'Do not disturb','Töne':'Sounds','Mobile Daten':'Mobile data','Autom. Drehen':'Auto-rotate','Taschenlampe':'Flashlight','Displayhelligkeit':'Screen brightness','Glas-Effekt':'Glass effect','Medienlautstärke':'Media volume','Hintergrund':'Wallpaper','Wähle deinen Look':'Choose your look','Dunkle Darstellung':'Dark appearance','Helle Darstellung':'Light appearance','Darstellung wechseln':'Switch appearance','Bewegung reduzieren':'Reduce motion','Bildschirm sperren':'Lock screen','Zum Entsperren antippen':'Tap to unlock','Was suchst du?':'What are you looking for?','Keine passende App gefunden. Probiere einen anderen Suchbegriff.':'No matching app found. Try another search term.','Hintergrund geändert':'Wallpaper changed','Einstellungen zurückgesetzt':'Settings reset','Schließen':'Close','Extern öffnen':'Open externally','Original-Shop in dieser App laden':'Load the original shop in this app','Original-Projektübersicht in dieser App laden':'Load the original project page in this app','Originalseite erneut laden':'Reload original page','Die externe Seite wird erst nach Auswahl geladen.':'The external page will only load after you select it.','Die Einbettung kann durch Wix oder den jeweiligen Anbieter blockiert werden.':'Embedding may be blocked by Wix or the respective provider.','Über den Creator':'ABOUT THE CREATOR','Ein Creator aus Bottrop mit Begeisterung für Technik, Programmierung, digitale Ideen und Schnecken.':'A creator from Bottrop with a passion for technology, programming, digital ideas and snails.','Meine größte Leidenschaft ist das Programmieren sowie die Entwicklung von Webseiten und eigenen digitalen Projekten.':'My greatest passion is programming and developing websites and digital projects.','Ich liebe es, neue Ideen auszuprobieren und diese in funktionierende Anwendungen umzusetzen.':'I love trying out new ideas and turning them into working applications.','In meiner Freizeit arbeite ich an verschiedenen eigenen Projekten, darunter Apps, Webseiten und eigene Systeme wie mein IPTV-Setup oder sogar eine eigene KI.':'In my free time I work on personal projects, including apps, websites and systems such as my IPTV setup and even my own AI.','Neben meinen Projekten bin ich auch als Content Creator aktiv und teile regelmäßig Einblicke in meine Arbeit und mein Leben auf Social Media.':'Alongside my projects, I am also active as a content creator and share glimpses of my work and life on social media.','Zusätzlich habe ich ein eigenes Google-Unternehmensprofil für mein Projekt „Schnecke-Schneck Creator Studio“, über das ich Updates, Beiträge und Informationen veröffentliche.':'I also have a Google Business Profile for my project, “Schnecke-Schneck Creator Studio”, where I publish updates, posts and information.','Ich freue mich immer über Nachrichten, Feedback oder einfach nette Gespräche.':'I always welcome messages, feedback or a friendly chat.','Vielen Dank für deine Unterstützung und viel Spaß beim Erkunden meiner Seite!':'Thank you for your support and enjoy exploring the site!','Auf einen Blick':'At a glance','Themen':'Topics','Folge der Schleimspur.':'Follow the trail.','Öffentliche Kanäle, Beiträge und Einblicke aus der digitalen Welt von Schnecke Schneck.':'Public channels, posts and insights from the digital world of Schnecke Schneck.','Beiträge aus der öffentlichen Website-Galerie':'Posts from the public website gallery','Weitere Verweise aus den Beiträgen':'More links from the posts','Die Original-Feeds':'Original feeds','Die vollständigen Medien und die Funktion „Load More“ bleiben im originalen Wix-/Instagram-Feed verfügbar.':'The full media and “Load More” feature remain available in the original Wix/Instagram feed.','Ideen werden digital.':'Ideas become digital.','Auf der offiziellen Projektseite werden fünf Projekte namentlich aufgeführt. Jedes erhält hier einen eigenen App-Bereich.':'The official project page lists five projects by name. Each has its own app area here.','Weitere digitale Themen':'More digital topics','Schlagwörter':'Topics','PROJEKTDETAIL':'PROJECT DETAILS','MARKE & AUFTRITT':'BRAND & PRESENCE','Leistungen und Tätigkeitsbereiche':'Services and areas of activity','Google-Unternehmensprofil':'Google Business Profile','Feedback':'Feedback','FAN-WEBSEITE':'FAN WEBSITE','Alle Bereiche an einem Ort.':'All sections in one place.','Die öffentliche Fan-Webseite wurde in eigenständige Apps aufgeteilt. Wähle eine Unterseite, um ihre Inhalte direkt hier zu lesen.':'The public fan website has been divided into individual apps. Choose a page to read its content here.','Unterseiten als Apps':'Pages as apps','Auf der Website beschriebene Funktionen':'Features described on the website','STARTSEITE':'HOME','Direkt zu den Inhalten':'Go straight to the content','Originalseite als eingebettete Ansicht':'Original page embedded here','Kontakt und Feedback':'Contact and feedback','Rechtliches':'Legal information','SCHNECKENSHOP':'SNAIL SHOP','Merch mit Schnecken-Vibe.':'Merch with a snail vibe.','So ist der Shop beschrieben':'How the shop is described','Designs':'Designs','Print-on-Demand':'Print on demand','Versand':'Shipping','Bestellung':'Ordering','Über diese Website':'About this website','Mehr als eine Fan-Seite.':'More than a fan page.','Funktionen laut Website und Projektangaben':'Features described on the website and in project information','Mitglieder-Chat':'Member chat','Profile':'Profiles','Gruppen':'Groups','Schneckes KI':'Schnecke’s AI','Shop-Einbindung':'Shop integration','Google-Bewertung':'Google review','Unsere App':'Our app','Schnecke’s Fan-App.':'Schnecke’s fan app.','Datenschutz und Sicherheit':'Privacy and security','Installationsanleitung':'Installation guide','Kontaktmöglichkeiten':'Contact options','Kontakt per E-Mail':'Contact by email','Schriftliche Nachricht senden':'Send a written message','Nachricht senden':'Send a message','E-Mail-Programm öffnen':'Open email app','Google-Bewertung schreiben':'Write a Google review','Originaltext der öffentlichen Fan-Webseite':'Original text from the public fan website','Alle Abschnitte öffnen':'Expand all sections','Aktuellen Originaltext auf Wix prüfen':'Check the latest original text on Wix','Einstellungen':'Settings','Oberfläche anpassen':'CUSTOMIZE THE INTERFACE','Passe das Erscheinungsbild dieser Besucher-App an. Die Änderungen werden lokal in diesem Browser gespeichert.':'Customize the appearance of this visitor app. Changes are stored locally in this browser.','Sprache':'Language','Sprache ändern':'Change language','Deutsch':'German','English':'English','Nederlands':'Dutch','Diese Übersetzung dient nur als Lesehilfe. Die deutsche Originalfassung ist maßgeblich.':'This translation is provided as a reading aid only. The German original is authoritative.','57 schleimige Artikel entdecken.':'Discover 57 slime-covered items.','Der vollständige Schneckenshop läuft direkt in diesem App-Fenster – mit Öffnungszeiten, Live-Countdown, Tagesempfehlungen, Suche und dem kompletten Produktkatalog.':'The complete Snail Shop runs right inside this app window, with opening hours, a live countdown, daily recommendations, search and the full product catalogue.','Der Shop verwendet die bereitgestellte HTML-Anwendung. Produktvorschauen und Kaufziele werden über die von dir hinterlegten Spreadshirt-Kurzlinks geladen.':'The shop uses the supplied HTML application. Product previews and purchase destinations load through the Spreadshirt short links you provided.','Schneckenshop · Original-HTML':'Snail Shop · original HTML','57 Artikel · responsive Ansicht':'57 items · responsive view','Shop separat öffnen':'Open shop separately','Shop-Quellcode und Funktionen':'Shop source code and features','Der vollständige vom Besucher bereitgestellte Shop-Code liegt als eigenständige Datei':'The complete supplied shop code is stored as a separate file','im Projektordner. So bleiben Styles, Produktdaten, JavaScript, Suchfilter, Öffnungszeiten und Produkt-IFrames getrennt von der OS-Oberfläche und können eigenständig gewartet werden.':'in the project folder. This keeps styles, product data, JavaScript, search filters, opening hours and product iframes separate from the OS interface and makes them independently maintainable.','Shop-HTML öffnen':'Open shop HTML','Im Shop enthalten':'Included in the shop','57 Artikel':'57 items','Vollständiger Produktkatalog mit SKU und Produktlink':'Complete catalogue with SKU and product link','Öffnungszeiten':'Opening hours','Mo–Do 17–20 Uhr, Fr 14–24 Uhr, Wochenende geschlossen':'Mon–Thu 17:00–20:00, Fri 14:00–00:00, closed at weekends','Tagesempfehlungen':'Daily recommendations','Drei automatisch ausgewählte Artikel des Tages':'Three automatically selected items of the day','Produktsuche':'Product search','Suche nach Produktname oder Artikelnummer':'Search by product name or item number','Countdown':'Countdown','Nächste Öffnung mit Tagen, Stunden, Minuten und Sekunden':'Next opening time with days, hours, minutes and seconds','Kaufen':'Buy','Direkte Weiterleitung zu den hinterlegten Produktlinks':'Direct link to the listed product pages','Originalprojekt direkt in dieser App':'Original project directly in this app','LIVE-DEMO':'LIVE DEMO','Interaktive Demo mit Zugangscode, Zeitlimit, Countdown und Einstellungsmenü.':'Interactive demo with an access code, time limit, countdown and settings menu.','Smartphone-Simulation mit Startanimation, PIN-Abfrage, zwei Seiten und App-Kacheln.':'Smartphone simulation with startup animation, PIN prompt, two screens and app tiles.','Eigene KI-Suchoberfläche mit Sprachsteuerung, Suchverlauf und Einstellungsmenü.':'Custom AI search interface with voice control, search history and settings menu.','Öffentliche Websim-Anwendung mit Chatbereich, Konto und Einstellungsbereichen.':'Public Websim application with chats, account and settings sections.','Wenn die Plattform das Einbetten verhindert oder die Demo ein eigenes Fenster benötigt, lässt sie sich direkt beim Originalanbieter öffnen.':'If the platform blocks embedding or the demo requires its own window, it can be opened directly at the original provider.','Einbettungs-Code anzeigen':'Show embed code','Die Anwendung lädt die aktuelle öffentliche Projektvorschau vom Originalanbieter. Änderungen dort erscheinen nach dem Neuladen der Demo.':'The app loads the current public project preview from the original provider. Changes published there appear after reloading the demo.','Funktionen':'Features','Eigenes ChatGPT':'Custom ChatGPT','Eine selbst gestaltete KI-Such- und Chatoberfläche mit mehreren Zusatzfunktionen.':'A custom AI search and chat interface with several extra features.','Das Projekt bietet ein Eingabefeld, Sprachsteuerung, Dateiimport für Textdateien, Vorlesefunktionen, Suchhistorie, Umbenennen, Export/Import und Druckoptionen. Die Suchfunktion leitet Anfragen je nach Text unter anderem an You.com, Lexica, Amazon Music oder YouTube weiter. Die Auswahl GPT 3.5 / GPT 4 ist im Projekt ebenfalls vorgesehen.':'The project offers an input field, voice control, text-file import, text-to-speech, search history, renaming, import/export and printing. Depending on the query, searches are forwarded to services such as You.com, Lexica, Amazon Music or YouTube. The project also includes a GPT 3.5 / GPT 4 selector.','Elterneinstellungen':'Parental settings','Ein Einstellungsprojekt mit Zugangscode, Timer und mehreren Eltern-Funktionen.':'A settings project with an access code, timer and several parental features.','Nach dem Einrichten eines vierstelligen Zugangscodes öffnet sich ein Menü mit Zeitlimit und Countdown, einer „Mein Kind finden“-E-Mail-Funktion, SK-Account-Verweisen sowie dem Zurücksetzen der Einstellungen. Der Originalcode speichert den Zugangscode im localStorage des Browserprofils. Das ist eine Demo-Sperre und keine belastbare Sicherheits- oder Kindersicherung.':'After setting a four-digit access code, a menu opens with a time limit and countdown, a “Find my child” email function, SK Account links and a reset option. The original code stores the access code in the browser profile’s localStorage. This is a demo lock, not robust security or parental control.','Schildi Smartphone':'Schildi Smartphone','Eine kleine Smartphone-Simulation mit PIN-Abfrage und einer eigenen Startoberfläche.':'A small smartphone simulation with a PIN prompt and its own home screen.','Das Projekt zeigt ein animiertes Intro, eine Smartphone-Oberfläche mit zwei Seiten, eine Uhr-/Suchseite und eine Kachelseite mit Verknüpfungen wie Amazon, Bing, TikTok, Wikipedia, Amazon Music, Netflix, Apple und Waze. Dazu kommen eine vierstellige PIN-Abfrage und ein Google-Custom-Search-Element. Die PIN wird lokal im Browser gespeichert und ist daher nicht als echte Gerätesicherung geeignet.':'The project shows an animated intro, a two-page smartphone interface, a clock/search page and a tile page with links such as Amazon, Bing, TikTok, Wikipedia, Amazon Music, Netflix, Apple and Waze. It also includes a four-digit PIN prompt and a Google Custom Search element. The PIN is stored locally in the browser and is not suitable as real device security.','AI Sprachassistent':'AI voice assistant','NovaVoice – ein eigener KI-Sprachassistent als Websim-Anwendung.':'NovaVoice – a custom AI voice assistant hosted as a Websim app.','Die öffentlich sichtbare Anwendung trägt den Namen NovaVoice und stellt unter anderem „Meine Chats“, „Neuer Chat“, „Konto“ sowie Bereiche für Einstellungen, Aktivierungsschlüssel, Benachrichtigungen, Adminbereich und Informationen bereit. Die eigentliche Laufzeitfunktion bleibt in der Websim-Anwendung gehostet.':'The publicly visible application is called NovaVoice and includes “My chats”, “New chat”, “Account”, and sections for settings, activation keys, notifications, an admin area and information. The live functionality remains hosted by Websim.','Sicherheitshinweis zum Originalprojekt:':'Security note about the original project:','Der Code fragt nach einem OpenAI-API-Schlüssel und speichert ihn im localStorage der CodePen-Vorschau. Ein API-Schlüssel im Browser kann durch Skripte oder Zugriff auf das Browserprofil offengelegt und auf Kosten des Kontoinhabers verwendet werden. Gib dort nur dann einen Schlüssel ein, wenn du dieses Risiko verstehst; verwende niemals einen Organisations- oder produktiven Hauptschlüssel.':'The code asks for an OpenAI API key and stores it in the CodePen preview’s localStorage. A browser-stored API key can be exposed by scripts or through access to the browser profile and used at the account owner’s expense. Only enter a key if you understand this risk; never use an organisation-wide or production master key.','Sicherheitshinweis:':'Security note:','Die verwendeten PINs/Zugangscodes werden unverschlüsselt im localStorage gespeichert. Sie dienen nur als Demo und schützen weder das Gerät noch echte Kindersicherungsfunktionen.':'The PINs/access codes are stored unencrypted in localStorage. They are only for demonstration and do not protect the device or provide real parental-control functions.','CodePen-Projekt öffnen':'Open CodePen project','NovaVoice öffnen':'Open NovaVoice','Projektübersicht':'Project overview','Originalprojekt':'Original project','Zur Projektübersicht':'Back to project overview','57 schleimige Artikel entdecken.':'Ontdek 57 slijmerige artikelen.','Der vollständige Schneckenshop läuft direkt in diesem App-Fenster – mit Öffnungszeiten, Live-Countdown, Tagesempfehlungen, Suche und dem kompletten Produktkatalog.':'De volledige Slakkenwinkel draait direct in dit appvenster, met openingstijden, live-aftelling, dagelijkse aanbevelingen, zoeken en de volledige catalogus.','Der Shop verwendet die bereitgestellte HTML-Anwendung. Produktvorschauen und Kaufziele werden über die von dir hinterlegten Spreadshirt-Kurzlinks geladen.':'De winkel gebruikt de aangeleverde HTML-app. Productvoorbeelden en aankooplinks worden geladen via de opgegeven Spreadshirt-kortlinks.','Schneckenshop · Original-HTML':'Slakkenwinkel · originele HTML','57 Artikel · responsive Ansicht':'57 artikelen · responsieve weergave','Shop separat öffnen':'Winkel apart openen','Shop-Quellcode und Funktionen':'Winkelcode en functies','Der vollständige vom Besucher bereitgestellte Shop-Code liegt als eigenständige Datei':'De volledige aangeleverde winkelcode staat in een apart bestand','im Projektordner. So bleiben Styles, Produktdaten, JavaScript, Suchfilter, Öffnungszeiten und Produkt-IFrames getrennt von der OS-Oberfläche und können eigenständig gewartet werden.':'in de projectmap. Zo blijven stijlen, productgegevens, JavaScript, zoekfilters, openingstijden en product-iframes gescheiden van de OS-interface en afzonderlijk te onderhouden.','Shop-HTML öffnen':'Winkel-HTML openen','Im Shop enthalten':'In de winkel opgenomen','57 Artikel':'57 artikelen','Vollständiger Produktkatalog mit SKU und Produktlink':'Volledige productcatalogus met SKU en productlink','Öffnungszeiten':'Openingstijden','Mo–Do 17–20 Uhr, Fr 14–24 Uhr, Wochenende geschlossen':'Ma–do 17:00–20:00, vr 14:00–00:00, weekend gesloten','Tagesempfehlungen':'Dagelijkse aanbevelingen','Drei automatisch ausgewählte Artikel des Tages':'Drie automatisch gekozen artikelen van de dag','Produktsuche':'Product zoeken','Suche nach Produktname oder Artikelnummer':'Zoeken op productnaam of artikelnummer','Countdown':'Aftelling','Nächste Öffnung mit Tagen, Stunden, Minuten und Sekunden':'Volgende opening met dagen, uren, minuten en seconden','Kaufen':'Kopen','Direkte Weiterleitung zu den hinterlegten Produktlinks':'Directe link naar de opgegeven productpagina’s','Originalprojekt direkt in dieser App':'Origineel project direct in deze app','LIVE-DEMO':'LIVE-DEMO','Interaktive Demo mit Zugangscode, Zeitlimit, Countdown und Einstellungsmenü.':'Interactieve demo met toegangscode, tijdslimiet, aftelling en instellingenmenu.','Smartphone-Simulation mit Startanimation, PIN-Abfrage, zwei Seiten und App-Kacheln.':'Smartphonesimulatie met startanimatie, pincode, twee schermen en apptegels.','Eigene KI-Suchoberfläche mit Sprachsteuerung, Suchverlauf und Einstellungsmenü.':'Eigen AI-zoekscherm met spraakbediening, zoekgeschiedenis en instellingenmenu.','Öffentliche Websim-Anwendung mit Chatbereich, Konto und Einstellungsbereichen.':'Openbare Websim-app met chats, account en instellingen.','Wenn die Plattform das Einbetten verhindert oder die Demo ein eigenes Fenster benötigt, lässt sie sich direkt beim Originalanbieter öffnen.':'Als het platform insluiten blokkeert of de demo een eigen venster nodig heeft, kan deze rechtstreeks bij de oorspronkelijke aanbieder worden geopend.','Einbettungs-Code anzeigen':'Insluitcode tonen','Die Anwendung lädt die aktuelle öffentliche Projektvorschau vom Originalanbieter. Änderungen dort erscheinen nach dem Neuladen der Demo.':'De app laadt de actuele openbare projectpreview van de oorspronkelijke aanbieder. Wijzigingen verschijnen na het opnieuw laden van de demo.','Funktionen':'Functies','Eigenes ChatGPT':'Eigen ChatGPT','Eine selbst gestaltete KI-Such- und Chatoberfläche mit mehreren Zusatzfunktionen.':'Een zelf ontworpen AI-zoek- en chatinterface met extra functies.','Das Projekt bietet ein Eingabefeld, Sprachsteuerung, Dateiimport für Textdateien, Vorlesefunktionen, Suchhistorie, Umbenennen, Export/Import und Druckoptionen. Die Suchfunktion leitet Anfragen je nach Text unter anderem an You.com, Lexica, Amazon Music oder YouTube weiter. Die Auswahl GPT 3.5 / GPT 4 ist im Projekt ebenfalls vorgesehen.':'Het project biedt een invoerveld, spraakbediening, import van tekstbestanden, voorlezen, zoekgeschiedenis, hernoemen, import/export en afdrukopties. Afhankelijk van de invoer stuurt de zoekfunctie opdrachten onder meer naar You.com, Lexica, Amazon Music of YouTube. Er is ook een keuze voor GPT 3.5 / GPT 4.','Elterneinstellungen':'Ouderinstellingen','Ein Einstellungsprojekt mit Zugangscode, Timer und mehreren Eltern-Funktionen.':'Een instellingenproject met toegangscode, timer en verschillende ouderfuncties.','Nach dem Einrichten eines vierstelligen Zugangscodes öffnet sich ein Menü mit Zeitlimit und Countdown, einer „Mein Kind finden“-E-Mail-Funktion, SK-Account-Verweisen sowie dem Zurücksetzen der Einstellungen. Der Originalcode speichert den Zugangscode im localStorage des Browserprofils. Das ist eine Demo-Sperre und keine belastbare Sicherheits- oder Kindersicherung.':'Na het instellen van een viercijferige toegangscode verschijnt een menu met tijdslimiet en aftelling, een e-mailfunctie “Mijn kind vinden”, SK-accountlinks en het resetten van instellingen. De originele code bewaart de toegangscode in localStorage van de browser. Dit is een demoslot en geen betrouwbare beveiliging of ouderlijk toezicht.','Schildi Smartphone':'Schildi Smartphone','Eine kleine Smartphone-Simulation mit PIN-Abfrage und einer eigenen Startoberfläche.':'Een kleine smartphonesimulatie met pincode en een eigen startscherm.','Das Projekt zeigt ein animiertes Intro, eine Smartphone-Oberfläche mit zwei Seiten, eine Uhr-/Suchseite und eine Kachelseite mit Verknüpfungen wie Amazon, Bing, TikTok, Wikipedia, Amazon Music, Netflix, Apple und Waze. Dazu kommen eine vierstellige PIN-Abfrage und ein Google-Custom-Search-Element. Die PIN wird lokal im Browser gespeichert und ist daher nicht als echte Gerätesicherung geeignet.':'Het project toont een geanimeerde intro, een smartphone-interface met twee pagina’s, een klok-/zoekpagina en een tegelpagina met links naar onder meer Amazon, Bing, TikTok, Wikipedia, Amazon Music, Netflix, Apple en Waze. Er is ook een viercijferige pincode en Google Custom Search. De pincode wordt lokaal in de browser opgeslagen en is geen echte apparaatbeveiliging.','AI Sprachassistent':'AI-spraakassistent','NovaVoice – ein eigener KI-Sprachassistent als Websim-Anwendung.':'NovaVoice – een eigen AI-spraakassistent als Websim-app.','Die öffentlich sichtbare Anwendung trägt den Namen NovaVoice und stellt unter anderem „Meine Chats“, „Neuer Chat“, „Konto“ sowie Bereiche für Einstellungen, Aktivierungsschlüssel, Benachrichtigungen, Adminbereich und Informationen bereit. Die eigentliche Laufzeitfunktion bleibt in der Websim-Anwendung gehostet.':'De openbaar zichtbare app heet NovaVoice en bevat onder meer “Mijn chats”, “Nieuwe chat”, “Account” en onderdelen voor instellingen, activatiesleutels, meldingen, beheerdersgedeelte en informatie. De werkende app blijft gehost op Websim.','Sicherheitshinweis zum Originalprojekt:':'Beveiligingsmelding over het originele project:','Der Code fragt nach einem OpenAI-API-Schlüssel und speichert ihn im localStorage der CodePen-Vorschau. Ein API-Schlüssel im Browser kann durch Skripte oder Zugriff auf das Browserprofil offengelegt und auf Kosten des Kontoinhabers verwendet werden. Gib dort nur dann einen Schlüssel ein, wenn du dieses Risiko verstehst; verwende niemals einen Organisations- oder produktiven Hauptschlüssel.':'De code vraagt om een OpenAI-API-sleutel en bewaart deze in localStorage van de CodePen-preview. Een API-sleutel in de browser kan door scripts of toegang tot het browserprofiel worden buitgemaakt en op kosten van de accounteigenaar worden gebruikt. Voer alleen een sleutel in als je dit risico begrijpt; gebruik nooit een organisatiebrede of productie-hoofdsleutel.','Sicherheitshinweis:':'Beveiligingsmelding:','Die verwendeten PINs/Zugangscodes werden unverschlüsselt im localStorage gespeichert. Sie dienen nur als Demo und schützen weder das Gerät noch echte Kindersicherungsfunktionen.':'De gebruikte pincodes/toegangscodes worden onversleuteld opgeslagen in localStorage. Ze zijn alleen bedoeld voor demonstratie en beveiligen het apparaat of echte ouderfuncties niet.','CodePen-Projekt öffnen':'CodePen-project openen','NovaVoice öffnen':'NovaVoice openen','Projektübersicht':'Projectoverzicht','Originalprojekt':'Origineel project','Zur Projektübersicht':'Terug naar projectoverzicht','Die vollständigen Wix-HTML-Elemente sind im öffentlichen Seitenabruf nicht als Editor-Quellcode verfügbar.':'The complete Wix HTML elements are not exposed as editor source code in the public page view.'
    },
    nl:{
      'DIE DIGITALE WELT VON SCHNECKE SCHNECK':'DE DIGITALE WERELD VAN SCHNECKE SCHNECK','Willkommen auf meiner offiziellen Fan-Webseite!':'Welkom op de officiële fansite!','Projekte, Technik, Social Media und Schneckenwelt – alles an einem Ort.':'Projecten, technologie, sociale media en de slakkenwereld – alles op één plek.','Hallo!':'Hallo!','Schön, dass du da bist.':'Fijn dat je er bent.','Apps und Inhalte suchen':'Apps en inhoud zoeken','↓ Vom oberen Rand nach unten wischen – Kontrollzentrum öffnen':'Veeg vanaf de bovenrand omlaag om het bedieningspaneel te openen','ENTDECKE DIE DIGITALE WELT':'ONTDEK DE DIGITALE WERELD','Projekte & Creator-Welt':'Projecten & creatorwereld','Schön, dass du hier bist.':'Fijn dat je hier bent.','Entdecke die Apps':'Ontdek de apps','Alle anzeigen':'Alles bekijken','Im Spotlight':'Uitgelicht','Einblick in das Cloud-Projekt':'Bekijk het cloudproject','System starten':'Systeem starten','Intro überspringen':'Intro overslaan','Kontrollzentrum':'Bedieningspaneel','WLAN':'Wifi','Verbunden':'Verbonden','Bluetooth':'Bluetooth','Ruhemodus':'Niet storen','Töne':'Geluid','Mobile Daten':'Mobiele gegevens','Autom. Drehen':'Automatisch draaien','Taschenlampe':'Zaklamp','Displayhelligkeit':'Schermhelderheid','Glas-Effekt':'Glaseffect','Medienlautstärke':'Mediavolume','Hintergrund':'Achtergrond','Wähle deinen Look':'Kies je stijl','Dunkle Darstellung':'Donkere weergave','Helle Darstellung':'Lichte weergave','Darstellung wechseln':'Weergave wisselen','Bewegung reduzieren':'Beweging verminderen','Bildschirm sperren':'Scherm vergrendelen','Zum Entsperren antippen':'Tik om te ontgrendelen','Was suchst du?':'Waar ben je naar op zoek?','Keine passende App gefunden. Probiere einen anderen Suchbegriff.':'Geen passende app gevonden. Probeer een andere zoekterm.','Hintergrund geändert':'Achtergrond gewijzigd','Einstellungen zurückgesetzt':'Instellingen teruggezet','Schließen':'Sluiten','Extern öffnen':'Extern openen','Original-Shop in dieser App laden':'Originele winkel in deze app laden','Original-Projektübersicht in dieser App laden':'Origineel projectenoverzicht in deze app laden','Originalseite erneut laden':'Originele pagina opnieuw laden','Die externe Seite wird erst nach Auswahl geladen.':'De externe pagina wordt pas geladen nadat je deze hebt geselecteerd.','Die Einbettung kann durch Wix oder den jeweiligen Anbieter blockiert werden.':'Insluiten kan door Wix of de betreffende aanbieder worden geblokkeerd.','Über den Creator':'OVER DE CREATOR','Ein Creator aus Bottrop mit Begeisterung für Technik, Programmierung, digitale Ideen und Schnecken.':'Een creator uit Bottrop met een passie voor technologie, programmeren, digitale ideeën en slakken.','Meine größte Leidenschaft ist das Programmieren sowie die Entwicklung von Webseiten und eigenen digitalen Projekten.':'Mijn grootste passie is programmeren en het ontwikkelen van websites en eigen digitale projecten.','Ich liebe es, neue Ideen auszuprobieren und diese in funktionierende Anwendungen umzusetzen.':'Ik vind het geweldig om nieuwe ideeën uit te proberen en om te zetten in werkende toepassingen.','In meiner Freizeit arbeite ich an verschiedenen eigenen Projekten, darunter Apps, Webseiten und eigene Systeme wie mein IPTV-Setup oder sogar eine eigene KI.':'In mijn vrije tijd werk ik aan eigen projecten, waaronder apps, websites en systemen zoals mijn IPTV-opstelling en zelfs mijn eigen AI.','Neben meinen Projekten bin ich auch als Content Creator aktiv und teile regelmäßig Einblicke in meine Arbeit und mein Leben auf Social Media.':'Naast mijn projecten ben ik actief als contentcreator en deel ik regelmatig een kijkje in mijn werk en leven op sociale media.','Zusätzlich habe ich ein eigenes Google-Unternehmensprofil für mein Projekt „Schnecke-Schneck Creator Studio“, über das ich Updates, Beiträge und Informationen veröffentliche.':'Ik heb ook een Google-bedrijfsprofiel voor mijn project “Schnecke-Schneck Creator Studio”, waar ik updates, berichten en informatie plaats.','Ich freue mich immer über Nachrichten, Feedback oder einfach nette Gespräche.':'Berichten, feedback of een gezellig gesprek zijn altijd welkom.','Vielen Dank für deine Unterstützung und viel Spaß beim Erkunden meiner Seite!':'Bedankt voor je steun en veel plezier met het ontdekken van de website!','Auf einen Blick':'In één oogopslag','Themen':'Onderwerpen','Folge der Schleimspur.':'Volg het slijmspoor.','Öffentliche Kanäle, Beiträge und Einblicke aus der digitalen Welt von Schnecke Schneck.':'Openbare kanalen, berichten en inkijkjes in de digitale wereld van Schnecke Schneck.','Beiträge aus der öffentlichen Website-Galerie':'Berichten uit de openbare websitegalerij','Weitere Verweise aus den Beiträgen':'Meer links uit de berichten','Die Original-Feeds':'Originele feeds','Ideen werden digital.':'Ideeën worden digitaal.','Auf der offiziellen Projektseite werden fünf Projekte namentlich aufgeführt. Jedes erhält hier einen eigenen App-Bereich.':'Op de officiële projectpagina staan vijf projecten bij naam vermeld. Elk project heeft hier een eigen appgedeelte.','Weitere digitale Themen':'Meer digitale onderwerpen','Schlagwörter':'Trefwoorden','PROJEKTDETAIL':'PROJECTDETAILS','MARKE & AUFTRITT':'MERK & PRESENTATIE','Leistungen und Tätigkeitsbereiche':'Diensten en activiteiten','Google-Unternehmensprofil':'Google-bedrijfsprofiel','Feedback':'Feedback','FAN-WEBSEITE':'FANWEBSITE','Alle Bereiche an einem Ort.':'Alle onderdelen op één plek.','Die öffentliche Fan-Webseite wurde in eigenständige Apps aufgeteilt. Wähle eine Unterseite, um ihre Inhalte direkt hier zu lesen.':'De openbare fansite is verdeeld in afzonderlijke apps. Kies een pagina om de inhoud hier te lezen.','Unterseiten als Apps':'Subpagina’s als apps','Auf der Website beschriebene Funktionen':'Functies die op de website worden beschreven','STARTSEITE':'STARTPAGINA','Direkt zu den Inhalten':'Direct naar de inhoud','Originalseite als eingebettete Ansicht':'Originele pagina als ingesloten weergave','Kontakt und Feedback':'Contact en feedback','Rechtliches':'Juridische informatie','SCHNECKENSHOP':'SLAKKENWINKEL','Merch mit Schnecken-Vibe.':'Merch met een slakkenvibe.','So ist der Shop beschrieben':'Zo wordt de winkel beschreven','Designs':'Ontwerpen','Print-on-Demand':'Print-on-demand','Versand':'Verzending','Bestellung':'Bestelling','Über diese Website':'Over deze website','Mehr als eine Fan-Seite.':'Meer dan een fansite.','Funktionen laut Website und Projektangaben':'Functies volgens de website en projectinformatie','Mitglieder-Chat':'Ledenchats','Profile':'Profielen','Gruppen':'Groepen','Schneckes KI':'Schnecke’s AI','Shop-Einbindung':'Winkelingebruik','Google-Bewertung':'Google-beoordeling','Unsere App':'Onze app','Schnecke’s Fan-App.':'Schnecke’s fan-app.','Datenschutz und Sicherheit':'Privacy en beveiliging','Installationsanleitung':'Installatiehandleiding','Kontaktmöglichkeiten':'Contactmogelijkheden','Kontakt per E-Mail':'Contact via e-mail','Schriftliche Nachricht senden':'Schriftelijk bericht sturen','Nachricht senden':'Bericht sturen','E-Mail-Programm öffnen':'E-mailprogramma openen','Google-Bewertung schreiben':'Schrijf een Google-beoordeling','Originaltext der öffentlichen Fan-Webseite':'Originele tekst van de openbare fansite','Alle Abschnitte öffnen':'Alle onderdelen openen','Aktuellen Originaltext auf Wix prüfen':'Controleer de actuele originele tekst op Wix','Einstellungen':'Instellingen','Oberfläche anpassen':'WEERGAVE AANPASSEN','Passe das Erscheinungsbild dieser Besucher-App an. Die Änderungen werden lokal in diesem Browser gespeichert.':'Pas het uiterlijk van deze bezoekersapp aan. Wijzigingen worden lokaal in deze browser opgeslagen.','Sprache':'Taal','Sprache ändern':'Taal wijzigen','Deutsch':'Duits','English':'Engels','Nederlands':'Nederlands','Diese Übersetzung dient nur als Lesehilfe. Die deutsche Originalfassung ist maßgeblich.':'Deze vertaling is alleen bedoeld als leeshulp. De Duitse originele tekst is leidend.','Die vollständigen Wix-HTML-Elemente sind im öffentlichen Seitenabruf nicht als Editor-Quellcode verfügbar.':'De volledige Wix-HTML-elementen zijn in de openbare paginaweergave niet beschikbaar als editorbroncode.'
    }
  };

  Object.assign(TEXT.en,{
    'Der Shop-Bereich gehört zur offiziellen Fan-Webseite. In den AGB wird das Angebot als Print-on-Demand mit Spreadshirt beschrieben.':'The shop section is part of the official fan website. The terms describe the offer as a print-on-demand shop operated with Spreadshirt.',
    'Eigene Motive und Markenidee':'Original designs and brand concept','Produktion auf Bestellung':'Made to order','Über Spreadshirt / sprd.net AG':'Via Spreadshirt / sprd.net AG','Zahlung, Lieferung und Retouren nach Spreadshirt-Bedingungen':'Payments, delivery and returns are subject to Spreadshirt’s terms','Auf der öffentlich abrufbaren Wix-Shop-Unterseite waren beim Abruf keine konkreten Produktkarten oder ein eindeutiger eigener Spreadshirt-Shop-Link sichtbar. Deshalb zeigt diese App den belegbaren Shop-Ablauf und öffnet bei Bedarf den Originalbereich.':'When checked, the public Wix shop page did not expose product cards or a clear dedicated Spreadshirt shop URL. This app therefore shows the documented shop process and provides the original page when needed.',
    'Die offizielle Wix-Projektseite nennt ChatGPT, Elterneinstellungen, Schildi Smartphone, AI Sprachassistent und ein Scratch-Projekt. Der Seitentext schreibt den Scratch-Eintrag als „Schecke Schneck Scratch-Projekt“; in dieser App ist die erkennbare Markenschreibweise „Schnecke Schneck“ verwendet. Wo auf Wix keine Beschreibung veröffentlicht ist, wird hier bewusst keine technische Funktion erfunden.':'The official Wix project page names ChatGPT, Parental settings, Schildi Smartphone, AI voice assistant and a Scratch project. The page spells the Scratch entry “Schecke Schneck Scratch-Projekt”; this app uses the apparent brand spelling “Schnecke Schneck”. No technical features are invented where Wix publishes no description.',
    'Die öffentlich auslesbare Galerie enthält darüber hinaus zahlreiche Bild- und Video-Kacheln ohne auslesbare Bildunterschrift. Die vollständigen Medien und die Funktion „Load More“ bleiben im originalen Wix-/Instagram-Feed verfügbar.':'The public gallery also contains many image and video tiles without captions that can be extracted. The complete media and “Load More” feature remain available in the original Wix/Instagram feed.',
    'Der Moment, in dem du realisierst, dass du den größten Fehler deines Lebens gemacht hast 🐌💔🥺😭':'The moment you realize you have made the biggest mistake of your life 🐌💔🥺😭',
    'Die öffentlich sichtbare Bildunterschrift nennt die Themen Fail, Beziehungsfehler, wichtige Lektion, Karma und Beziehungsstatus.':'The public caption refers to failure, relationship mistakes, an important lesson, karma and relationship status.',
    'Heute ist es endlich so weit: Ich werde 19! 🥳🐌🤎 Ein neues Lebensjahr beginnt – mit neuen Ideen, neuen Projekten, Technik, Kreativität, Social Media, meiner Webseite, meinem Cloud-PC und natürlich ganz viel Schneckenliebe! 💻📱🌐🐌 Ich möchte mich bei allen bedanken, die mich auf meiner bisherigen Reise begleitet haben, meine Projekte verfolgen, meine Beiträge anschauen, mit mir live gehen, mich unterstützen oder einfach Teil meiner kleinen Schneckenwelt sind. ❤️ 19 Jahre – und noch lange nicht am Ende! 🚀🐌 Auf viele weitere kreative Ideen, spannende Projekte, lustige Momente und natürlich ganz viel Schleim! 😂🐌💚 🎂 Danke, dass ihr dabei seid! Schnecke Schneck – online, kreativ & immer am Schleimen! 🐌💻🎉':'Today is finally the day: I am turning 19! 🥳🐌🤎 A new year begins, full of new ideas, projects, technology, creativity, social media, my website, my cloud PC and, of course, lots of snail love! 💻📱🌐🐌 Thank you to everyone who has been part of the journey, follows my projects, watches my posts, joins my live streams, supports me or is simply part of my little snail world. ❤️ 19 years – and far from the finish line! 🚀🐌 Here is to more creative ideas, exciting projects, funny moments and plenty of slime! 😂🐌💚 Thank you for being here! Schnecke Schneck – online, creative and always sliming! 🐌💻🎉',
    'Nach ihrer Ruhephase ist sie endlich wieder aktiv und erkundet neugierig ihr Zuhause. Es ist jedes Mal ein besonderer Moment, wenn man sieht, wie diese kleinen faszinierenden Tiere wieder zum Leben erwachen. ❤️🐌 Ich freue mich riesig, meine kleine Schnecke wieder beobachten zu können. Willkommen zurück, kleine Süße! 🥳🌿✨':'After her resting phase, she is active again and curiously explores her home. It is always a special moment to see these fascinating little animals become active again. ❤️🐌 I am delighted to watch my little snail again. Welcome back, sweet one! 🥳🌿✨',
    'Neues Logo. Neuer Vibe. Jetzt glänzt SCHNECKE SCHNECK komplett im Disco-Style 😎 Zwischen KI, Webseiten, Android-Mods, Content Creation und eigenen Projekten musste natürlich auch die Schnecke den Trend mitmachen 💻🚀 Von Bottrop bis ins Internet 🧡 Die Disco-Schnecke rollt jetzt durchs Web 🪩🐌':'New logo. New vibe. SCHNECKE SCHNECK is now shining in full disco style 😎 Between AI, websites, Android mods, content creation and personal projects, the snail had to join the trend too 💻🚀 From Bottrop to the internet 🧡 The disco snail is rolling across the web 🪩🐌',
    'Die Galerie enthält einen eigenen Bildbereich mit dem Titel „Meine Schnecken“.':'The gallery has a dedicated image section titled “My Snails”.',
    'Der Galerieeintrag bittet Besucherinnen und Besucher um Glückwünsche in den Kommentaren.':'This gallery post invites visitors to leave birthday wishes in the comments.',
    'Ein öffentlicher Galerieeintrag zum Erreichen von 50 Instagram-Followern. Die Bildunterschrift zeigt auf der auslesbaren Seite nur diesen Titel.':'A public gallery post celebrating 50 Instagram followers. Only this title was available in the page text.',
    'Ein Galerieeintrag mit diesen beiden Hashtags. Weitere Bildunterschrift war in der auslesbaren Seitenansicht nicht vorhanden.':'A gallery post with these two hashtags. No further caption was available in the extracted page view.',
    'Ein weiterer Galerieeintrag mit vertauschter Hashtag-Reihenfolge.':'Another gallery post with the hashtags in reverse order.',
    'Begleite unsere mutige Heldin auf ihrem epischen Abenteuer durch Gärten, Wälder und Städte bis hin zu berühmten Wahrzeichen. Mit Mut und Entschlossenheit zeigt Schnecke, dass auch die Kleinsten Großes erreichen können. 🏆✨ Dieses Video wurde mit KI erstellt. Wenn du auch gerne ein KI-Video mit ChatGPT erstellen möchtest, klicke auf folgenden Link.':'Join our brave heroine on an epic adventure through gardens, forests and cities, all the way to famous landmarks. With courage and determination, the snail shows that even the smallest can achieve great things. 🏆✨ This video was created with AI. If you would also like to create an AI video with ChatGPT, follow the link below.',
    'Hier könnt ihr meine neuesten Projekte, Hobbys und mehr entdecken. Schaut doch mal vorbei und lasst euch inspirieren: Liebe Grüße, Schnecke.':'Discover my latest projects, hobbies and more. Take a look and get inspired. Best wishes, Schnecke.',
    'WLAN, Bluetooth, mobile Daten, Taschenlampe und Rotation werden in dieser Webapp nur optisch simuliert. Ein Browser darf diese Systemfunktionen des Galaxy S24 nicht selbstständig umschalten.':'Wi-Fi, Bluetooth, mobile data, flashlight and screen rotation are visual simulations in this web app. A browser cannot change the Galaxy S24 system settings directly.',
    'Für eine schnelle Zuordnung hilft ein aussagekräftiger Betreff, zum Beispiel „Projektanfrage“, „Shop-Frage“ oder „Kooperation“.':'A clear subject line helps route your message, for example “Project enquiry”, “Shop question” or “Collaboration”.',
    'Sprache ändern':'Change language','Einstellungen zurücksetzen':'Reset settings','Wische vom oberen Bildschirmrand nach unten oder tippe auf die Uhr':'Swipe down from the top edge or tap the clock','Zwischen heller und dunkler Oberfläche wechseln':'Switch between light and dark appearance','Die Smartphone-Ansicht sperren':'Lock the screen','Keine passende App gefunden. Probiere einen anderen Suchbegriff.':'No matching app found. Try another search term.',
    'Die zugehörigen AGB, Datenschutzinformationen und das Impressum sind auch auf der Original-Webseite abrufbar.':'The corresponding terms, privacy information and legal notice are also available on the original website.',
    'RECHTLICHE INFORMATIONEN':'LEGAL INFORMATION','Einleitung':'Introduction','1. Urheberschutz, Verbot von Kopien, Fakes und Mitschnitten':'1. Copyright protection, copying, fakes and recordings','2. Schutz vor Spam, Missbrauch von Kontaktdaten & Verbot von Anrufen':'2. Spam protection, misuse of contact details and no calls','3. Antidiskriminierung, Selbstakzeptanz & Respekt in Live-Streams & Chats':'3. Anti-discrimination and respect in live streams and chats','4. Online-Shop (Schneckenshop) & On-Demand-Herstellung über Spreadshirt':'4. Online shop and print-on-demand with Spreadshirt','5. Vorgehen gegen KI-Profile, Fakes & Überprüfung über Bildersuche (z. B. Google Lens)':'5. Fake profiles and image-search verification','6. Richtlinien für ehrliches Miteinander & Partnersuche':'6. Honest interaction and dating guidelines','7. Verhalten auf Social Media & Verweise auf Plattform-Richtlinien':'7. Social media conduct and platform policies','8. Kooperationen, Partnerschaften, Bearbeitungszeiten & WhatsApp KI-Agent':'8. Partnerships, response times and WhatsApp AI agent','1. Verantwortlicher':'1. Data controller','2. Erhebung und Verarbeitung personenbezogener Daten':'2. Collection and processing of personal data','3. Datenverarbeitung beim Schneckenshop (On-Demand über Spreadshirt)':'3. Data processing for the snail shop','4. Kontaktaufnahme über WhatsApp Business (inkl. KI-Agent), E-Mail & Abwehr von Spam':'4. Contact via WhatsApp Business, email and spam prevention','5. Werbung, Monetarisierung und Verwendung von Werbeblockern (Adblocker)':'5. Advertising, monetization and ad blockers','6. Cookies und Einstellungen':'6. Cookies and settings','7. Umgang mit Fake-Bewertungen, Unwahrheiten & Löschanträgen':'7. Handling fake reviews and false statements','8. Weitergabe von Daten':'8. Data sharing','9. Deine Rechte':'9. Your rights','10. Kontakt':'10. Contact','Anbieter':'Provider','Kontakt':'Contact','Verantwortlich für den Inhalt nach § 18 Abs. 2 MStV':'Responsible for content under § 18 para. 2 MStV','Hinweis zu Verlinkungen und Haftung':'Links and liability','Hinweis: Dieser Text wurde aus der öffentlich erreichbaren Rechtstext-Seite übernommen. Bei Änderungen an der Original-Webseite sollte auch diese Kopie aktualisiert werden. Diese Darstellung ist keine Rechtsberatung.':'Note: This text was taken from the publicly accessible legal page. If the original website changes, this copy should also be updated. This is not legal advice.','Diese Übersetzung dient nur als Lesehilfe. Die deutsche Originalfassung ist maßgeblich.':'This translation is provided as a reading aid only. The German original is authoritative.','Aktuellen Originaltext auf Wix prüfen':'Check the current original text on Wix','Kontakt bei Fragen':'Contact for questions','OBERFLÄCHE ANPASSEN':'CUSTOMIZE THE INTERFACE','Einstellungen.':'Settings.','Passe das Erscheinungsbild dieser Besucher-App an. Die Änderungen werden lokal in diesem Browser gespeichert.':'Customize the appearance of this visitor app. Changes are stored locally in this browser.','Kontrollzentrum':'Quick Settings','Wische vom oberen Bildschirmrand nach unten oder tippe auf die Uhr.':'Swipe down from the top edge or tap the clock.','Darstellung wechseln':'Switch appearance','Zwischen heller und dunkler Oberfläche wechseln':'Switch between light and dark appearance','Sperrbildschirm':'Lock screen','Die Smartphone-Ansicht sperren':'Lock the screen','Einstellungen zurücksetzen':'Reset settings','HTML-Code kopieren':'Copy HTML code','Kopieren nicht verfügbar':'Copying is not available','Sprache geändert':'Language changed','Falls der Anbieter das Einbetten blockiert, kannst du die Seite direkt beim Anbieter öffnen.':'If the provider blocks embedding, you can open the page directly with the provider.','Originaleinbettung laden':'Load original embed','Verwendeten HTML-IFrame-Code anzeigen':'Show the HTML iframe code used','Die Originalseite wird nach Auswahl direkt in diesem App-Fenster geladen. Falls Wix das Einbetten blockiert, bleibt der externe Aufruf verfügbar.':'After selection, the original page loads directly in this app window. If Wix blocks embedding, the external link remains available.','Dies ist der IFrame-Wrapper dieser Webapp, nicht der interne Wix-Editor-Code. Wix stellt den ursprünglichen HTML-Embed-Quelltext über die öffentliche Seitenansicht nicht bereit.':'This is the iframe wrapper used by this web app, not Wix editor source code. Wix does not expose the original HTML embed source in the public page view.'
  });
  Object.assign(TEXT.nl,{
    'Der Shop-Bereich gehört zur offiziellen Fan-Webseite. In den AGB wird das Angebot als Print-on-Demand mit Spreadshirt beschrieben.':'Het winkelgedeelte hoort bij de officiële fansite. In de voorwaarden wordt het aanbod beschreven als print-on-demand via Spreadshirt.',
    'Eigene Motive und Markenidee':'Eigen ontwerpen en merkidee','Produktion auf Bestellung':'Productie op bestelling','Über Spreadshirt / sprd.net AG':'Via Spreadshirt / sprd.net AG','Zahlung, Lieferung und Retouren nach Spreadshirt-Bedingungen':'Betaling, levering en retouren volgens de voorwaarden van Spreadshirt','Auf der öffentlich abrufbaren Wix-Shop-Unterseite waren beim Abruf keine konkreten Produktkarten oder ein eindeutiger eigener Spreadshirt-Shop-Link sichtbar. Deshalb zeigt diese App den belegbaren Shop-Ablauf und öffnet bei Bedarf den Originalbereich.':'Bij controle waren op de openbare Wix-winkelpagina geen productkaarten of een duidelijke eigen Spreadshirt-winkellink zichtbaar. Deze app toont daarom het beschreven bestelproces en biedt toegang tot de originele pagina.',
    'Die offizielle Wix-Projektseite nennt ChatGPT, Elterneinstellungen, Schildi Smartphone, AI Sprachassistent und ein Scratch-Projekt. Der Seitentext schreibt den Scratch-Eintrag als „Schecke Schneck Scratch-Projekt“; in dieser App ist die erkennbare Markenschreibweise „Schnecke Schneck“ verwendet. Wo auf Wix keine Beschreibung veröffentlicht ist, wird hier bewusst keine technische Funktion erfunden.':'De officiële Wix-projectpagina noemt ChatGPT, ouderinstellingen, Schildi Smartphone, AI-spraakassistent en een Scratch-project. De pagina schrijft “Schecke Schneck Scratch-Projekt”; deze app gebruikt de herkenbare merkspelling “Schnecke Schneck”. Er worden geen technische functies verzonnen die Wix niet beschrijft.',
    'Die öffentlich auslesbare Galerie enthält darüber hinaus zahlreiche Bild- und Video-Kacheln ohne auslesbare Bildunterschrift. Die vollständigen Medien und die Funktion „Load More“ bleiben im originalen Wix-/Instagram-Feed verfügbar.':'De openbare galerij bevat daarnaast veel afbeeldingen en video’s zonder uitleesbaar bijschrift. De volledige media en de functie “Load More” blijven beschikbaar in de originele Wix-/Instagram-feed.',
    'Der Moment, in dem du realisierst, dass du den größten Fehler deines Lebens gemacht hast 🐌💔🥺😭':'Het moment waarop je beseft dat je de grootste fout van je leven hebt gemaakt 🐌💔🥺😭',
    'Die öffentlich sichtbare Bildunterschrift nennt die Themen Fail, Beziehungsfehler, wichtige Lektion, Karma und Beziehungsstatus.':'Het openbare bijschrift noemt de thema’s mislukking, relatieblunders, een belangrijke les, karma en relatiestatus.',
    'Heute ist es endlich so weit: Ich werde 19! 🥳🐌🤎 Ein neues Lebensjahr beginnt – mit neuen Ideen, neuen Projekten, Technik, Kreativität, Social Media, meiner Webseite, meinem Cloud-PC und natürlich ganz viel Schneckenliebe! 💻📱🌐🐌 Ich möchte mich bei allen bedanken, die mich auf meiner bisherigen Reise begleitet haben, meine Projekte verfolgen, meine Beiträge anschauen, mit mir live gehen, mich unterstützen oder einfach Teil meiner kleinen Schneckenwelt sind. ❤️ 19 Jahre – und noch lange nicht am Ende! 🚀🐌 Auf viele weitere kreative Ideen, spannende Projekte, lustige Momente und natürlich ganz viel Schleim! 😂🐌💚 🎂 Danke, dass ihr dabei seid! Schnecke Schneck – online, kreativ & immer am Schleimen! 🐌💻🎉':'Eindelijk is het zover: ik word 19! 🥳🐌🤎 Een nieuw levensjaar begint met nieuwe ideeën, projecten, technologie, creativiteit, sociale media, mijn website, mijn cloud-pc en natuurlijk heel veel slakkenliefde! 💻📱🌐🐌 Bedankt aan iedereen die me op deze reis volgt, mijn projecten bekijkt, mijn berichten leest, met me live gaat, me steunt of gewoon deel uitmaakt van mijn kleine slakkenwereld. ❤️ 19 jaar – en nog lang niet klaar! 🚀🐌 Op nog meer creatieve ideeën, spannende projecten, grappige momenten en natuurlijk veel slijm! 😂🐌💚 Bedankt dat je erbij bent! Schnecke Schneck – online, creatief en altijd aan het slijmen! 🐌💻🎉',
    'Nach ihrer Ruhephase ist sie endlich wieder aktiv und erkundet neugierig ihr Zuhause. Es ist jedes Mal ein besonderer Moment, wenn man sieht, wie diese kleinen faszinierenden Tiere wieder zum Leben erwachen. ❤️🐌 Ich freue mich riesig, meine kleine Schnecke wieder beobachten zu können. Willkommen zurück, kleine Süße! 🥳🌿✨':'Na haar rustperiode is ze weer actief en verkent ze nieuwsgierig haar huis. Het blijft een bijzonder moment om te zien hoe deze fascinerende diertjes weer actief worden. ❤️🐌 Ik ben blij dat ik mijn kleine slak weer kan bekijken. Welkom terug, lieverd! 🥳🌿✨',
    'Neues Logo. Neuer Vibe. Jetzt glänzt SCHNECKE SCHNECK komplett im Disco-Style 😎 Zwischen KI, Webseiten, Android-Mods, Content Creation und eigenen Projekten musste natürlich auch die Schnecke den Trend mitmachen 💻🚀 Von Bottrop bis ins Internet 🧡 Die Disco-Schnecke rollt jetzt durchs Web 🪩🐌':'Nieuw logo. Nieuwe vibe. SCHNECKE SCHNECK schittert nu helemaal in discostijl 😎 Tussen AI, websites, Android-mods, contentcreatie en eigen projecten moest de slak natuurlijk ook meedoen met de trend 💻🚀 Van Bottrop tot het internet 🧡 De discoslak rolt nu over het web 🪩🐌',
    'Die Galerie enthält einen eigenen Bildbereich mit dem Titel „Meine Schnecken“.':'De galerij heeft een apart afbeeldingsgedeelte met de titel “Mijn slakken”.',
    'Der Galerieeintrag bittet Besucherinnen und Besucher um Glückwünsche in den Kommentaren.':'Dit galerijbericht vraagt bezoekers om felicitaties achter te laten in de reacties.',
    'Ein öffentlicher Galerieeintrag zum Erreichen von 50 Instagram-Followern. Die Bildunterschrift zeigt auf der auslesbaren Seite nur diesen Titel.':'Een openbaar galerijbericht over het bereiken van 50 Instagram-volgers. Alleen deze titel was zichtbaar in de uitgelezen pagina.',
    'Ein Galerieeintrag mit diesen beiden Hashtags. Weitere Bildunterschrift war in der auslesbaren Seitenansicht nicht vorhanden.':'Een galerijbericht met deze twee hashtags. Er was geen verdere bijschrifttekst beschikbaar.',
    'Ein weiterer Galerieeintrag mit vertauschter Hashtag-Reihenfolge.':'Nog een galerijbericht met de hashtags in omgekeerde volgorde.',
    'Begleite unsere mutige Heldin auf ihrem epischen Abenteuer durch Gärten, Wälder und Städte bis hin zu berühmten Wahrzeichen. Mit Mut und Entschlossenheit zeigt Schnecke, dass auch die Kleinsten Großes erreichen können. 🏆✨ Dieses Video wurde mit KI erstellt. Wenn du auch gerne ein KI-Video mit ChatGPT erstellen möchtest, klicke auf folgenden Link.':'Volg onze dappere heldin op haar epische avontuur door tuinen, bossen en steden, langs beroemde bezienswaardigheden. Met moed en vastberadenheid laat de slak zien dat zelfs de kleinsten grote dingen kunnen bereiken. 🏆✨ Deze video is met AI gemaakt. Als je ook een AI-video met ChatGPT wilt maken, volg dan de link hieronder.',
    'Hier könnt ihr meine neuesten Projekte, Hobbys und mehr entdecken. Schaut doch mal vorbei und lasst euch inspirieren: Liebe Grüße, Schnecke.':'Hier ontdek je mijn nieuwste projecten, hobby’s en meer. Neem eens een kijkje en laat je inspireren. Groetjes, Schnecke.',
    'WLAN, Bluetooth, mobile Daten, Taschenlampe und Rotation werden in dieser Webapp nur optisch simuliert. Ein Browser darf diese Systemfunktionen des Galaxy S24 nicht selbstständig umschalten.':'Wifi, Bluetooth, mobiele gegevens, zaklamp en schermrotatie zijn alleen visueel gesimuleerd in deze webapp. Een browser kan de systeeminstellingen van de Galaxy S24 niet rechtstreeks wijzigen.',
    'Für eine schnelle Zuordnung hilft ein aussagekräftiger Betreff, zum Beispiel „Projektanfrage“, „Shop-Frage“ oder „Kooperation“.':'Een duidelijke onderwerpregel helpt je bericht goed te verwerken, bijvoorbeeld “Projectaanvraag”, “Winkelvraag” of “Samenwerking”.',
    'Sprache ändern':'Taal wijzigen','Einstellungen zurücksetzen':'Instellingen terugzetten','Wische vom oberen Bildschirmrand nach unten oder tippe auf die Uhr':'Veeg vanaf de bovenrand omlaag of tik op de klok','Zwischen heller und dunkler Oberfläche wechseln':'Wissel tussen lichte en donkere weergave','Die Smartphone-Ansicht sperren':'Vergrendel het scherm','Die zugehörigen AGB, Datenschutzinformationen und das Impressum sind auch auf der Original-Webseite abrufbar.':'De bijbehorende voorwaarden, privacyinformatie en colofon zijn ook beschikbaar op de originele website.',
    'RECHTLICHE INFORMATIONEN':'JURIDISCHE INFORMATIE','Einleitung':'Inleiding','1. Urheberschutz, Verbot von Kopien, Fakes und Mitschnitten':'1. Auteursrecht, kopieën, nepaccounts en opnames','2. Schutz vor Spam, Missbrauch von Kontaktdaten & Verbot von Anrufen':'2. Bescherming tegen spam en misbruik van contactgegevens','3. Antidiskriminierung, Selbstakzeptanz & Respekt in Live-Streams & Chats':'3. Antidiscriminatie en respect in livestreams en chats','4. Online-Shop (Schneckenshop) & On-Demand-Herstellung über Spreadshirt':'4. Webwinkel en print-on-demand via Spreadshirt','5. Vorgehen gegen KI-Profile, Fakes & Überprüfung über Bildersuche (z. B. Google Lens)':'5. Nepaccounts en controle via afbeeldingen zoeken','6. Richtlinien für ehrliches Miteinander & Partnersuche':'6. Richtlijnen voor eerlijk contact en dating','7. Verhalten auf Social Media & Verweise auf Plattform-Richtlinien':'7. Gedrag op sociale media en platformregels','8. Kooperationen, Partnerschaften, Bearbeitungszeiten & WhatsApp KI-Agent':'8. Samenwerkingen, reactietijden en WhatsApp-AI-agent','1. Verantwortlicher':'1. Verwerkingsverantwoordelijke','2. Erhebung und Verarbeitung personenbezogener Daten':'2. Verzameling en verwerking van persoonsgegevens','3. Datenverarbeitung beim Schneckenshop (On-Demand über Spreadshirt)':'3. Gegevensverwerking voor de slakkenwinkel','4. Kontaktaufnahme über WhatsApp Business (inkl. KI-Agent), E-Mail & Abwehr von Spam':'4. Contact via WhatsApp Business, e-mail en spampreventie','5. Werbung, Monetarisierung und Verwendung von Werbeblockern (Adblocker)':'5. Reclame, inkomsten en adblockers','6. Cookies und Einstellungen':'6. Cookies en instellingen','7. Umgang mit Fake-Bewertungen, Unwahrheiten & Löschanträgen':'7. Omgaan met nepreviews en onjuiste beweringen','8. Weitergabe von Daten':'8. Verstrekking van gegevens','9. Deine Rechte':'9. Je rechten','10. Kontakt':'10. Contact','Anbieter':'Aanbieder','Verantwortlich für den Inhalt nach § 18 Abs. 2 MStV':'Verantwoordelijk voor de inhoud volgens § 18 lid 2 MStV','Hinweis zu Verlinkungen und Haftung':'Links en aansprakelijkheid','Hinweis: Dieser Text wurde aus der öffentlich erreichbaren Rechtstext-Seite übernommen. Bei Änderungen an der Original-Webseite sollte auch diese Kopie aktualisiert werden. Diese Darstellung ist keine Rechtsberatung.':'Let op: deze tekst is overgenomen van de openbaar toegankelijke juridische pagina. Als de originele website verandert, moet deze kopie ook worden bijgewerkt. Dit is geen juridisch advies.','Diese Übersetzung dient nur als Lesehilfe. Die deutsche Originalfassung ist maßgeblich.':'Deze vertaling is alleen bedoeld als leeshulp. De Duitse originele tekst is leidend.','Aktuellen Originaltext auf Wix prüfen':'Controleer de actuele originele tekst op Wix','Kontakt bei Fragen':'Contact bij vragen','OBERFLÄCHE ANPASSEN':'WEERGAVE AANPASSEN','Einstellungen.':'Instellingen.','Passe das Erscheinungsbild dieser Besucher-App an. Die Änderungen werden lokal in diesem Browser gespeichert.':'Pas het uiterlijk van deze bezoekersapp aan. Wijzigingen worden lokaal in deze browser opgeslagen.','Kontrollzentrum':'Bedieningspaneel','Wische vom oberen Bildschirmrand nach unten oder tippe auf die Uhr.':'Veeg vanaf de bovenrand omlaag of tik op de klok.','Sperrbildschirm':'Vergrendelscherm','Die Smartphone-Ansicht sperren':'Vergrendel het scherm','HTML-Code kopieren':'HTML-code kopiëren','Kopieren nicht verfügbar':'Kopiëren niet beschikbaar','Sprache geändert':'Taal gewijzigd','Falls der Anbieter das Einbetten blockiert, kannst du die Seite direkt beim Anbieter öffnen.':'Als de aanbieder insluiten blokkeert, kun je de pagina rechtstreeks bij de aanbieder openen.','Originaleinbettung laden':'Originele insluiting laden','Verwendeten HTML-IFrame-Code anzeigen':'Gebruikte HTML-iframecode tonen','Die Originalseite wird nach Auswahl direkt in diesem App-Fenster geladen. Falls Wix das Einbetten blockiert, bleibt der externe Aufruf verfügbar.':'Na je keuze wordt de originele pagina direct in dit appvenster geladen. Als Wix insluiten blokkeert, blijft de externe link beschikbaar.','Dies ist der IFrame-Wrapper dieser Webapp, nicht der interne Wix-Editor-Code. Wix stellt den ursprünglichen HTML-Embed-Quelltext über die öffentliche Seitenansicht nicht bereit.':'Dit is de iframe-wrapper van deze webapp, niet de interne Wix-editorcode. Wix stelt de oorspronkelijke HTML-insluitcode niet beschikbaar in de openbare paginaweergave.'
  });
  Object.assign(TEXT.en,{
    'Originalprojekt direkt in dieser App':'Original project directly inside this app',
    'Einbettungs-Code anzeigen':'Show embed code',
    'IFrame-Code kopieren':'Copy iframe code',
    'Die Anwendung lädt die aktuelle öffentliche Projektvorschau vom Originalanbieter. Änderungen dort erscheinen nach dem Neuladen der Demo.':'The app loads the current public preview from the original provider. Changes made there appear after reloading the demo.',
    'Dies ist der Einbettungscode für die öffentliche Live-Vorschau. Der ursprüngliche HTML-/CSS-/JavaScript-Quellcode bleibt beim jeweiligen Websim- oder CodePen-Projekt gespeichert. Änderungen dort werden beim erneuten Laden übernommen.':'This is the embed code for the public live preview. The original HTML/CSS/JavaScript source remains stored in the relevant Websim or CodePen project. Changes there appear after reloading.',
    'Eigenes ChatGPT – Originaldemo':'Custom ChatGPT – original demo',
    'Der Originalcode fordert beim Start einen API-Schlüssel an. Außerdem verwendet die Schlüsselprüfung einen abgeschalteten OpenAI-Endpunkt. Die Demo wird deshalb erst nach bewusster Auswahl geladen.':'The original code requests an API key on startup. It also uses a retired OpenAI endpoint for key validation, so the demo loads only after an explicit choice.',
    'Originaldemo jetzt laden':'Load original demo now',
    'BEREIT ZUM START':'READY TO START',
    'Wichtiger Technik- und Sicherheitshinweis:':'Important technical and security note:',
    'Das Original prüft den API-Schlüssel über':'The original validates the API key through',
    'OpenAI hat diesen Endpunkt am 3. Dezember 2022 eingestellt; die Prüfung kann daher auch mit einem gültigen Schlüssel scheitern und im Originalcode erneut nach einem Schlüssel fragen. Außerdem speichert das Projekt den Schlüssel im Browser-':'OpenAI shut down this endpoint on December 3, 2022. Validation can therefore fail even with a valid key, and the original code may ask for a key again. The project also stores the key in the browser',
    'Gib dort keinen produktiven oder organisationsweiten Schlüssel ein.':'Do not enter a production or organization-wide key there.',
    'Technikhinweis:':'Technical note:',
    'Der vierstellige Code liegt unverschlüsselt im':'The four-digit code is stored unencrypted in',
    'und ist nur eine einfache Demo-Sperre, keine echte Kindersicherung. Die SK-Account-Funktionen verweisen außerdem noch auf die nicht mehr aktive alte Kindergarten-Webseite und können ins Leere führen.':'and is only a simple demo lock, not real parental control. The SK Account functions also still point to the old, inactive Kindergarten website and may lead nowhere.',
    'Die vierstellige PIN liegt unverschlüsselt im':'The four-digit PIN is stored unencrypted in',
    'und bietet keinen echten Geräteschutz. Im Originalcode wird ein Abbruch des PIN-Prompts nicht abgefangen; das kann zu einem Fehler führen. Bei falscher PIN wiederholt sich die Eingabeaufforderung.':'and does not provide real device protection. The original code does not handle cancellation of the PIN prompt, which can cause an error. An incorrect PIN triggers another prompt.',
    'NovaVoice – dein KI-Sprachassistent':'NovaVoice – your AI voice assistant',
    'KI-Suchoberfläche':'AI search interface',
    'Die Suchfunktion leitet Anfragen je nach Text unter anderem an You.com, Lexica, Amazon Music oder YouTube weiter. Die Auswahl GPT 3.5 / GPT 4 ist im Projekt ebenfalls vorgesehen. Es ist eine KI-Suchoberfläche mit externen Weiterleitungen und kein eigener ChatGPT-Backend-Chat.':'Depending on the text, the search function forwards requests to services such as You.com, Lexica, Amazon Music or YouTube. The project also includes a GPT 3.5 / GPT 4 selection. It is an AI search interface that forwards to external services, not a ChatGPT backend chat.',
    'Nach dem Einrichten eines vierstelligen Zugangscodes öffnet sich ein Menü mit Zeitlimit und Countdown, einer „Mein Kind finden“-E-Mail-Funktion, SK-Account-Verweisen sowie dem Zurücksetzen der Einstellungen. Der Originalcode speichert den Zugangscode im localStorage des Browserprofils. Die SK-Account-Verweise führen noch auf alte /kindergarten-Pfade, die nicht mehr zu deiner aktiven Website gehören. Das ist eine Demo-Sperre und keine belastbare Sicherheits- oder Kindersicherung.':'After creating a four-digit access code, a menu opens with a time limit and countdown, a “Find my child” email function, SK Account links and a settings reset. The original code stores the access code in the browser profile’s localStorage. The SK Account links still point to old /kindergarten paths that are no longer part of the active website. This is a demo lock, not reliable security or parental control.',
    'Das Projekt zeigt ein animiertes Intro, eine Smartphone-Oberfläche mit zwei Seiten, eine Uhr-/Suchseite und eine Kachelseite mit Verknüpfungen wie Amazon, Bing, TikTok, Wikipedia, Amazon Music, Netflix, Apple und Waze. Dazu kommen eine vierstellige PIN-Abfrage und ein Google-Custom-Search-Element. Die PIN wird lokal im Browser gespeichert und ist daher nicht als echte Gerätesicherung geeignet. Im Originalcode kann das Abbrechen der PIN-Eingabe außerdem zu einem JavaScript-Fehler führen; wiederholte Fehlversuche öffnen erneut Eingabeaufforderungen.':'The project shows an animated intro, a two-page smartphone interface, a clock/search page and an app tile page with links such as Amazon, Bing, TikTok, Wikipedia, Amazon Music, Netflix, Apple and Waze. It also has a four-digit PIN prompt and Google Custom Search. The PIN is stored locally in the browser and is not real device security. In the original code, cancelling PIN entry can also cause a JavaScript error; repeated failures open more prompts.',
    'Die Suchfunktion leitet Anfragen je nach Text unter anderem an You.com, Lexica, Amazon Music oder YouTube weiter.':'Depending on the text, the search function forwards requests to services such as You.com, Lexica, Amazon Music or YouTube.',
    'Originalprojekt öffnen':'Open original project','CodePen-Editor öffnen':'Open CodePen editor'
  });
  Object.assign(TEXT.nl,{
    'Originalprojekt direkt in dieser App':'Origineel project direct in deze app',
    'Einbettungs-Code anzeigen':'Insluitcode tonen',
    'IFrame-Code kopieren':'Iframecode kopiëren',
    'Die Anwendung lädt die aktuelle öffentliche Projektvorschau vom Originalanbieter. Änderungen dort erscheinen nach dem Neuladen der Demo.':'De app laadt de actuele openbare preview van de oorspronkelijke aanbieder. Wijzigingen verschijnen nadat de demo opnieuw is geladen.',
    'Dies ist der Einbettungscode für die öffentliche Live-Vorschau. Der ursprüngliche HTML-/CSS-/JavaScript-Quellcode bleibt beim jeweiligen Websim- oder CodePen-Projekt gespeichert. Änderungen dort werden beim erneuten Laden übernommen.':'Dit is de insluitcode voor de openbare live-preview. De oorspronkelijke HTML/CSS/JavaScript-broncode blijft opgeslagen in het betreffende Websim- of CodePen-project. Wijzigingen verschijnen na opnieuw laden.',
    'Eigenes ChatGPT – Originaldemo':'Eigen ChatGPT – originele demo',
    'Der Originalcode fordert beim Start einen API-Schlüssel an. Außerdem verwendet die Schlüsselprüfung einen abgeschalteten OpenAI-Endpunkt. Die Demo wird deshalb erst nach bewusster Auswahl geladen.':'De originele code vraagt bij het starten om een API-sleutel. De sleutelcontrole gebruikt bovendien een beëindigd OpenAI-eindpunt. Daarom wordt de demo pas na een bewuste keuze geladen.',
    'Originaldemo jetzt laden':'Originele demo nu laden',
    'BEREIT ZUM START':'KLAAR OM TE STARTEN',
    'Wichtiger Technik- und Sicherheitshinweis:':'Belangrijke technische en beveiligingsmelding:',
    'OpenAI hat diesen Endpunkt am 3. Dezember 2022 eingestellt; die Prüfung kann daher auch mit einem gültigen Schlüssel scheitern und im Originalcode erneut nach einem Schlüssel fragen. Außerdem speichert das Projekt den Schlüssel im Browser-':'OpenAI heeft dit eindpunt op 3 december 2022 uitgeschakeld. De controle kan daarom ook met een geldige sleutel mislukken en de originele code kan opnieuw om een sleutel vragen. Het project bewaart de sleutel ook in de browser-',
    'Gib dort keinen produktiven oder organisationsweiten Schlüssel ein.':'Voer daar geen productie- of organisatiebrede sleutel in.',
    'Technikhinweis:':'Technische melding:',
    'Der vierstellige Code liegt unverschlüsselt im':'De viercijferige code wordt onversleuteld opgeslagen in',
    'und ist nur eine einfache Demo-Sperre, keine echte Kindersicherung. Die SK-Account-Funktionen verweisen außerdem noch auf die nicht mehr aktive alte Kindergarten-Webseite und können ins Leere führen.':'en is slechts een eenvoudig demoslot, geen echte ouderlijke controle. De SK-accountfuncties verwijzen ook nog naar de oude, niet meer actieve Kindergarten-website en kunnen doodlopen.',
    'Die vierstellige PIN liegt unverschlüsselt im':'De viercijferige pincode wordt onversleuteld opgeslagen in',
    'und bietet keinen echten Geräteschutz. Im Originalcode wird ein Abbruch des PIN-Prompts nicht abgefangen; das kann zu einem Fehler führen. Bei falscher PIN wiederholt sich die Eingabeaufforderung.':'en biedt geen echte apparaatbeveiliging. De originele code vangt het annuleren van de pincodeprompt niet op; dit kan een fout veroorzaken. Bij een verkeerde pincode verschijnt de prompt opnieuw.',
    'NovaVoice – dein KI-Sprachassistent':'NovaVoice – je AI-spraakassistent',
    'KI-Suchoberfläche':'AI-zoekinterface',
    'Es ist eine KI-Suchoberfläche mit externen Weiterleitungen und kein eigener ChatGPT-Backend-Chat.':'Het is een AI-zoekinterface die doorstuurt naar externe diensten en geen eigen ChatGPT-backendchat.',
    'Originalprojekt öffnen':'Origineel project openen','CodePen-Editor öffnen':'CodePen-editor openen'
  });

  const currentLanguage = () => (state.language && LANGUAGES[state.language]) ? state.language : 'de';
  const localize = text => {
    const lang=currentLanguage(); if(lang==='de')return text;
    const dict=TEXT[lang]||{}; let out=String(text);
    Object.keys(dict).sort((a,b)=>b.length-a.length).forEach(key=>{out=out.split(key).join(dict[key]);});
    return out;
  };
  const localizedAppName = id => APP_LABELS[currentLanguage()]?.[id] || APPS.find(a=>a.id===id)?.name || id;
  const localizedAppHint = app => HINT_LABELS[currentLanguage()]?.[app.id] || app.hint;
  function renderHomeAppGrid(){const grid=$('#homeAppGrid');if(!grid)return;grid.innerHTML=HOME_APP_IDS.map(id=>APPS.find(a=>a.id===id)).filter(Boolean).map(a=>`<button class="app-icon" data-app="${a.id}" type="button" aria-label="${localizedAppName(a.id)} open"><span class="icon-tile">${a.icon}</span><small>${localizedAppName(a.id)}</small></button>`).join('');window.dispatchEvent(new Event('ssos-home-grid-rendered'));}

  function applyShellLanguage(){
    const lang=currentLanguage(); document.documentElement.lang=LANGUAGES[lang].html; document.body.dataset.language=lang;
    const copy={
      de:{eyebrow:'WILLKOMMEN IN DER DIGITALEN WELT',title:'Welche Sprache sprichst du?',copy:'Wähle eine Sprache für dein Besuchererlebnis.',foot:'Du kannst die Sprache später in den Einstellungen ändern.',continue:'Weiter',intro:'DIE DIGITALE WELT VON SCHNECKE SCHNECK',introCopy:'Projekte, Technik, Social Media und Schneckenwelt – alles an einem Ort.',start:'System starten',skip:'Intro überspringen',home:'Hallo! <span>Schön, dass du da bist.</span>',search:'Apps und Inhalte suchen',hint:'↓ Vom oberen Rand nach unten wischen – Kontrollzentrum öffnen',control:'Kontrollzentrum',all:'Alle anzeigen',discover:'Entdecke die Apps'},
      en:{eyebrow:'WELCOME TO THE DIGITAL WORLD',title:'Which language do you speak?',copy:'Choose a language for your visitor experience.',foot:'You can change the language later in Settings.',continue:'Continue',intro:'THE DIGITAL WORLD OF SCHNECKE SCHNECK',introCopy:'Projects, technology, social media and the snail world – all in one place.',start:'Start system',skip:'Skip intro',home:'Hello! <span>Glad you are here.</span>',search:'Search apps and content',hint:'↓ Swipe down from the top edge to open Quick Settings',control:'Quick Settings',all:'View all',discover:'Explore the apps'},
      nl:{eyebrow:'WELKOM IN DE DIGITALE WERELD',title:'Welke taal spreek je?',copy:'Kies een taal voor je bezoekerservaring.',foot:'Je kunt de taal later wijzigen in Instellingen.',continue:'Doorgaan',intro:'DE DIGITALE WERELD VAN SCHNECKE SCHNECK',introCopy:'Projecten, technologie, sociale media en de slakkenwereld – alles op één plek.',start:'Systeem starten',skip:'Intro overslaan',home:'Hallo! <span>Fijn dat je er bent.</span>',search:'Apps en inhoud zoeken',hint:'↓ Veeg vanaf de bovenrand omlaag om Snelle instellingen te openen',control:'Bedieningspaneel',all:'Alles bekijken',discover:'Ontdek de apps'}
    }[lang];
    $('#languageEyebrow').textContent=copy.eyebrow;$('#languageTitle').textContent=copy.title;$('#languageCopy').textContent=copy.copy;$('#languageFootnote').textContent=copy.foot;$('#confirmLanguage').innerHTML=copy.continue+' <span>↗</span>';
    $('#introScreen .eyebrow').textContent=copy.intro;$('#introScreen .intro-copy').textContent=copy.introCopy;$('#enterOS').innerHTML=copy.start+' <span>↗</span>';$('#skipIntro').textContent=copy.skip;
    $('#homeScreen .home-topline h2').innerHTML=copy.home;$('#openSearch span:nth-child(2)').textContent=copy.search;$('.gesture-hint').textContent=copy.hint;$('#controlPanel .panel-heading h2').textContent=copy.control;$('#showAllApps').innerHTML=copy.all+' <span>→</span>';$('.section-heading span').textContent=copy.discover;
    $('#searchInput').placeholder=lang==='de'?'Was suchst du?':lang==='en'?'What are you looking for?':'Waar ben je naar op zoek?';
    const cp=$('#controlPanel'); const labels=lang==='de'?['WLAN','Bluetooth','Ruhemodus','Töne','Mobile Daten','Autom. Drehen','Taschenlampe']:lang==='en'?['Wi-Fi','Bluetooth','Do not disturb','Sounds','Mobile data','Auto-rotate','Flashlight']:['Wifi','Bluetooth','Niet storen','Geluid','Mobiele gegevens','Automatisch draaien','Zaklamp'];
    $$('[data-toggle]',cp).forEach((b,i)=>{const label=$('b',b);if(label)label.textContent=labels[i]||label.textContent;});
    const controlLabels=lang==='de'?['Displayhelligkeit','Glas-Effekt','Medienlautstärke','Hintergrund','Wähle deinen Look']:lang==='en'?['Screen brightness','Glass effect','Media volume','Wallpaper','Choose your look']:['Schermhelderheid','Glaseffect','Mediavolume','Achtergrond','Kies je stijl'];
    $$('.slider-card b').forEach((el,i)=>{if(controlLabels[i])el.textContent=controlLabels[i];});$('.wallpaper-title b').textContent=controlLabels[3];$('.wallpaper-title small').textContent=controlLabels[4];

    const desktop={
      de:{explore:'ENTDECKEN',quick:'SCHNELLZUGRIFF',home:'Startseite',about:'Über mich',projects:'Projekte',social:'Social Media',shop:'Schneckenshop',store:'Schleim-Store',studio:'Creator Studio',website:'Fan-Webseite',images:'Bilder',legal:'Rechtliches',contact:'Kontakt',settings:'Einstellungen',digital:'Digitale Welt',profile:'Creator-Profil',view:'Profil ansehen',featured:'PROJEKT IM SPOTLIGHT',exploreProject:'Entdecken',connect:'KONTAKT'},
      en:{explore:'EXPLORE',quick:'QUICK ACCESS',home:'Home',about:'About',projects:'Projects',social:'Social media',shop:'Snail shop',store:'Schleim-Store',studio:'Creator Studio',website:'Fan website',images:'Images',legal:'Legal',contact:'Contact',settings:'Settings',digital:'Digital world',profile:'Creator profile',view:'View profile',featured:'FEATURED PROJECT',exploreProject:'Explore',connect:'CONNECT'},
      nl:{explore:'ONTDEKKEN',quick:'SNELLE TOEGANG',home:'Startpagina',about:'Over mij',projects:'Projecten',social:'Sociale media',shop:'Slakkenwinkel',store:'Schleim-Store',studio:'Creator Studio',website:'Fanwebsite',images:'Afbeeldingen',legal:'Juridisch',contact:'Contact',settings:'Instellingen',digital:'Digitale wereld',profile:'Creatorprofiel',view:'Bekijk profiel',featured:'UITGELICHT PROJECT',exploreProject:'Ontdekken',connect:'CONTACT'}
    }[lang];
    const side=$('.desktop-sidebar'); if(side){const labels=$$('.desktop-sidebar-label',side);if(labels[0])labels[0].textContent=desktop.explore;if(labels[1])labels[1].textContent=desktop.quick;const btns=$$('button span',side);[desktop.home,desktop.about,desktop.projects,desktop.social,desktop.shop,desktop.store,desktop.studio,desktop.website,desktop.images,desktop.legal,desktop.contact,desktop.settings].forEach((v,i)=>{if(btns[i])btns[i].textContent=v;});}
    const info=$$('.desktop-info-card');if(info.length){const profile=info[0];const eyebrow=$('.eyebrow',profile);if(eyebrow)eyebrow.textContent=desktop.profile.toUpperCase();const btn=$('button',profile);if(btn)btn.textContent=desktop.view+' ↗';const second=info[1];if(second){const e=$('.eyebrow',second);if(e)e.textContent=desktop.featured;const b=$('button',second);if(b)b.textContent=desktop.exploreProject+' ↗';}const third=info[2];if(third){const e=$('.eyebrow',third);if(e)e.textContent=desktop.connect;const b=$('button',third);if(b)b.textContent='✉️ '+desktop.contact+' the Creator Studio ↗';}}
    const topDate=$('#introScreen .intro-footer span:first-child');if(topDate)topDate.textContent=detectedDevice==='desktop'?'GALAXY BOOK6 PRO':detectedDevice==='tablet'?'GALAXY TAB S12 ULTRA':'GALAXY S24 EDITION';
    const foot=$('.control-footnote');if(foot)foot.textContent=lang==='de'?'Die Schnellschalter und Regler bilden die One-UI-Optik nach. Eine Browser-Webapp kann die echten Funk-, Taschenlampen- oder Medienlautstärke-Funktionen des Galaxy S24 nicht systemweit steuern.':lang==='en'?'The quick toggles and sliders reproduce the One UI look. A browser app cannot control the Galaxy device’s actual radios, flashlight or system media volume.':'De snelle schakelaars en schuifregelaars bootsen de One UI-stijl na. Een browserapp kan de echte radiofuncties, zaklamp of systeemmediavolume van het Galaxy-apparaat niet bedienen.';
    const actions=$$('.panel-actions button');const actionLabels=lang==='de'?['Darstellung wechseln','Bewegung reduzieren','Bildschirm sperren']:lang==='en'?['Switch appearance','Reduce motion','Lock screen']:['Weergave wisselen','Beweging verminderen','Scherm vergrendelen'];actions.forEach((b,i)=>{const span=$('span',b);if(span&&actionLabels[i])span.textContent=actionLabels[i];});
    const lockCaption=$('#lockScreen .lock-bottom p');if(lockCaption)lockCaption.textContent=lang==='de'?'Zum Entsperren antippen':lang==='en'?'Tap to unlock':'Tik om te ontgrendelen';
    const footBrand=$('#introScreen .intro-footer span:last-child');if(footBrand)footBrand.textContent='BUILT WITH 🐌';
    const homeHero=$('#heroStudio .hero-bottom span:first-child');if(homeHero)homeHero.textContent=lang==='de'?'Schön, dass du hier bist.':lang==='en'?'Glad you are here.':'Fijn dat je hier bent.';
    const heroTag=$('#heroStudio .hero-tag');if(heroTag)heroTag.textContent=lang==='de'?'ENTDECKE DIE DIGITALE WELT':lang==='en'?'EXPLORE THE DIGITAL WORLD':'ONTDEK DE DIGITALE WERELD';
    const heroTitle=$('#heroStudio .hero-title b');if(heroTitle)heroTitle.textContent=lang==='de'?'Projekte & Creator-Welt':lang==='en'?'Projects & Creator world':'Projecten & creatorwereld';
    $('#deviceDetectedLabel').textContent=deviceLabel(detectedDevice);$('#deviceDetectedHint').textContent=deviceHint(detectedDevice);
    renderDevicePreviewButtons();
    renderHomeAppGrid();
  // The completion notification can reopen Schleim OS directly in the Photos app.
  const requestedApp = new URLSearchParams(location.search).get('openApp');
  if (requestedApp === 'images') {
    // Deferred extension scripts finish before DOMContentLoaded; the Photos listener is ready then.
    document.addEventListener('DOMContentLoaded', () => openApp('images'), {once:true});
  }
  }

  let selectedLanguage=state.language||'de';
  function chooseLanguage(lang){
    if(!LANGUAGES[lang])return;
    selectedLanguage=lang;
    $$('[data-language-choice]').forEach(b=>b.classList.toggle('selected',b.dataset.languageChoice===lang));
    const prompt={
      de:{eyebrow:'WILLKOMMEN IN DER DIGITALEN WELT',title:'Welche Sprache sprichst du?',copy:'Wähle eine Sprache für dein Besuchererlebnis.',foot:'Du kannst die Sprache später in den Einstellungen ändern.',next:'Weiter'},
      en:{eyebrow:'WELCOME TO THE DIGITAL WORLD',title:'Which language do you speak?',copy:'Choose a language for your visitor experience.',foot:'You can change the language later in Settings.',next:'Continue'},
      nl:{eyebrow:'WELKOM IN DE DIGITALE WERELD',title:'Welke taal spreek je?',copy:'Kies een taal voor je bezoekerservaring.',foot:'Je kunt de taal later wijzigen in Instellingen.',next:'Doorgaan'}
    }[lang];
    $('#languageEyebrow').textContent=prompt.eyebrow;
    $('#languageTitle').textContent=prompt.title;
    $('#languageCopy').textContent=prompt.copy;
    $('#languageFootnote').textContent=prompt.foot;
    $('#confirmLanguage').innerHTML=prompt.next+' <span>↗</span>';
  }
  function confirmLanguage(){state.language=selectedLanguage;persist('language',selectedLanguage);applyShellLanguage();els.language.classList.add('hidden');els.intro.classList.remove('hidden');}
  const section = title => `<h3 class="content-heading">${title}</h3>`;
  const appHero = (eyebrow,title,copy,emoji='🐌') => `<div class="app-hero"><p class="eyebrow">${eyebrow}</p><h2>${title}</h2><p>${copy}</p><span class="large-emoji">${emoji}</span></div>`;
  const infoCard = (icon,title,desc) => `<article class="info-card"><span>${icon}</span><b>${title}</b><small>${desc}</small></article>`;
  const projectCard = (icon,title,desc,status='PROJEKT') => `<article class="project-card"><div class="project-icon">${icon}</div><div><b>${title}</b><p>${desc}</p><span class="status">${status}</span></div></article>`;
  const linkCard = (icon,title,desc,url) => `<a class="link-card" href="${esc(url)}" target="_blank" rel="noopener noreferrer"><span class="link-icon">${icon}</span><span class="link-text"><b>${title}</b><small>${desc}</small></span><span class="chevron">↗</span></a>`;
  const external = (url,label,secondary=false) => `<a class="app-button${secondary?' secondary':''}" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${label} <span>↗</span></a>`;
  const internalAppButton = (id,label) => `<button class="app-button secondary" type="button" data-app="${id}">${label} <span>→</span></button>`;

  const iframeSnippet = (title,url) => `<iframe title="${title}" src="${url}" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allow="autoplay; fullscreen; clipboard-read; clipboard-write" sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox"></iframe>`;
  function embedPanel(kind,title,url,description){
    const snippet=iframeSnippet(title,url);
    return `<div class="embed-shell" id="${kind}Embed"><div class="embed-placeholder"><span>🧩</span><b>${title} – ${description}</b><small>Die Originalseite wird nach Auswahl direkt in diesem App-Fenster geladen. Falls Wix das Einbetten blockiert, bleibt der externe Aufruf verfügbar.</small><button class="app-button" type="button" data-load-frame="${kind}">Originaleinbettung laden</button></div></div><details class="embed-code-details"><summary>Verwendeten HTML-IFrame-Code anzeigen</summary><pre><code>${esc(snippet)}</code></pre><button class="app-button secondary" type="button" data-copy-code="${esc(snippet)}">HTML-Code kopieren</button><p class="embed-provenance">Dies ist der IFrame-Wrapper dieser Webapp, nicht der interne Wix-Editor-Code. Wix stellt den ursprünglichen HTML-Embed-Quelltext über die öffentliche Seitenansicht nicht bereit.</p></details>`;
  }
  const pill = text => `<span class="pill">${text}</span>`;
  const projectOpen = (id,icon,title,desc) => `<button class="project-open" type="button" data-app="${id}"><span class="project-icon">${icon}</span><span><b>${title}</b><small>${desc}</small></span><strong>↗</strong></button>`;
  const feedCard = (title,copy,tags='') => `<article class="feed-card"><div class="feed-top"><span class="feed-avatar">🐌</span><span><b>Schnecke Schneck</b><small>Öffentlicher Social-Media-Beitrag</small></span></div><h4>${title}</h4><p>${copy}</p>${tags?`<small class="feed-tags">${tags}</small>`:''}</article>`;

  const WIX_FOOTER = `<div class="notice">© 2026 by Schnecke Schneck. Alle Rechte vorbehalten. Die zugehörigen AGB, Datenschutzinformationen und das Impressum sind auch auf der Original-Webseite abrufbar.</div>`;

  function renderHome(){
    const featured = HOME_APP_IDS;
    return `${appHero('WILLKOMMEN IN DER DIGITALEN WELT','Schnecke Schneck.','Schön, dass du hier bist! Entdecke Projekte, Technik, Social Media und die kleine Schneckenwelt – alles übersichtlich in einer interaktiven Smartphone-Oberfläche.','🐌')}
      <div class="visitor-welcome"><b>Eine Schnecke. Viele Ideen. Eine digitale Welt.</b><p>Stöbere durch die Apps, entdecke aktuelle Inhalte und finde die passenden Kontakt- und Projektbereiche.</p></div>
      ${section('Entdecke die Bereiche')}<div class="website-pages">${featured.map(id=>{const a=APPS.find(x=>x.id===id);return `<button type="button" data-app="${id}"><span>${a.icon}</span><b>${localizedAppName(a.id)}</b><small>${localizedAppHint(a)}</small></button>`;}).join('')}</div>
      ${section('Im Spotlight')}<div class="project-list">${projectOpen('projects','🧩','Projektwelt','Alle Projekte und Technikbereiche an einem Ort')}${projectOpen('images','🖼️','Bildergalerie','Öffentliche Bilder der Fan-Webseite entdecken')}${projectOpen('social','📸','Social-Media-Feed','Öffentliche Beiträge entdecken')}</div>
      ${section('Kontakt')}<div class="project-list">${internalAppButton('contact','Alle Kontaktwege und Möglichkeiten ansehen')}</div>${WIX_FOOTER}`;
  }

  function renderAbout(){return `${appHero('ÜBER DEN CREATOR','Schnecke Schneck.','Ein Creator aus Bottrop mit Begeisterung für Technik, Programmierung, digitale Ideen und Schnecken.','🐌')}
    <p class="body-copy"><b>Mein Name ist Schnecke Schneck!</b></p>
    <p class="body-copy">Willkommen auf meiner Fan-Webseite!</p>
    <p class="body-copy">Ich bin 19 Jahre alt und komme aus Bottrop. Meine größte Leidenschaft ist das Programmieren sowie die Entwicklung von Webseiten und eigenen digitalen Projekten. Ich liebe es, neue Ideen auszuprobieren und diese in funktionierende Anwendungen umzusetzen. Dabei nutze ich auch moderne Technologien wie künstliche Intelligenz, zum Beispiel ChatGPT, um meine Projekte weiterzuentwickeln und zu verbessern 💻🤖</p>
    <p class="body-copy">In meiner Freizeit arbeite ich an verschiedenen eigenen Projekten, darunter Apps, Webseiten und eigene Systeme wie mein IPTV-Setup oder sogar eine eigene KI. Außerdem beschäftige ich mich mit App-Modifikationen und teste neue Funktionen, um immer mehr dazuzulernen. Ich entwickle mich ständig weiter und arbeite kontinuierlich daran, meine Fähigkeiten zu verbessern – Stillstand gibt es bei mir nicht 🚀</p>
    <p class="body-copy">Neben meinen Projekten bin ich auch als Content Creator aktiv und teile regelmäßig Einblicke in meine Arbeit und mein Leben auf Social Media. Du findest mich auf Instagram und TikTok unter @schnecke_schneck2007 📱</p>
    <p class="body-copy">Zusätzlich habe ich ein eigenes Google-Unternehmensprofil für mein Projekt „Schnecke-Schneck Creator Studio“, über das ich Updates, Beiträge und Informationen veröffentliche. So können mich Leute auch über Google und Maps finden und meine Projekte entdecken 🔍</p>
    <p class="body-copy">Ich freue mich immer über Nachrichten, Feedback oder einfach nette Gespräche 😊 Du kannst mich jederzeit über Social Media oder direkt hier über die Webseite kontaktieren.</p>
    <p class="body-copy">Vielen Dank für deine Unterstützung und viel Spaß beim Erkunden meiner Seite!<br><br>Euer Schnecke 🐌✨</p>
    ${section('Auf einen Blick')}<div class="info-grid">${infoCard('📍','Bottrop','Deutschland')}${infoCard('🎂','19 Jahre','Angabe aus der öffentlichen Profilseite')}${infoCard('💻','IT & Web','Webseiten, Apps und Systeme')}${infoCard('🤖','KI & ChatGPT','Ideen, Lernen und Entwicklung')}${infoCard('🎥','Content Creation','Instagram und TikTok')}${infoCard('🐌','Schneckenwelt','Eine kleine Schnecke gehört ebenfalls dazu.')}</div>
    ${section('Themen')}<div class="pill-row">${['Webentwicklung','Android','Künstliche Intelligenz','Datenschutz','Digitale Systeme','Social Media','Schnecken 🐌'].map(pill).join('')}</div>
    ${external(URLS.about,'Originale Profilseite ansehen',true)}`;}

  function renderSocial(){return `${appHero('SOCIAL MEDIA','Folge der Schleimspur.','Öffentliche Kanäle, Beiträge und Einblicke aus der digitalen Welt von Schnecke Schneck.','📸')}
    <div class="link-list">${linkCard('📸','Instagram','@schnecke_schneck2007',URLS.instagram)}${linkCard('🎵','TikTok','@schnecke_schneck2007',URLS.tiktok)}</div>
    ${section('Beiträge aus der öffentlichen Website-Galerie')}
    ${feedCard('Der Moment, in dem du realisierst, dass du den größten Fehler deines Lebens gemacht hast 🐌💔🥺😭','Die öffentlich sichtbare Bildunterschrift nennt die Themen Fail, Beziehungsfehler, wichtige Lektion, Karma und Beziehungsstatus.','#Fail #Beziehungsfehler #WichtigeLektion #Karma #Beziehungsstatus')}
    ${feedCard('🐌🎂 19 JAHRE SCHNECKE SCHNECK! 🎉🥳','Heute ist es endlich so weit: Ich werde 19! 🥳🐌🤎 Ein neues Lebensjahr beginnt – mit neuen Ideen, neuen Projekten, Technik, Kreativität, Social Media, meiner Webseite, meinem Cloud-PC und natürlich ganz viel Schneckenliebe! 💻📱🌐🐌 Ich möchte mich bei allen bedanken, die mich auf meiner bisherigen Reise begleitet haben, meine Projekte verfolgen, meine Beiträge anschauen, mit mir live gehen, mich unterstützen oder einfach Teil meiner kleinen Schneckenwelt sind. ❤️ 19 Jahre – und noch lange nicht am Ende! 🚀🐌 Auf viele weitere kreative Ideen, spannende Projekte, lustige Momente und natürlich ganz viel Schleim! 😂🐌💚 🎂 Danke, dass ihr dabei seid! Schnecke Schneck – online, kreativ & immer am Schleimen! 🐌💻🎉','#SchneckeSchneck #19Jahre #Geburtstag #Birthday #ContentCreator #SocialMedia #CloudPC #Programmieren #Webseite #Schneckenliebe')}
    ${feedCard('Hallo du wunderbare Schleimspur im Internet! 🐌✨','Oh mein Gott, du bist hier! Ich flutsche vor Freude fast aus meinem Häuschen! 😍 Das ist der absolut schleimigste (im allerbesten Sinne natürlich!) Tag meines Lebens, weil DU den Weg zu mir gefunden hast. 🎉 Darf ich mich vorstellen? Ich bin deine super-schleimige Schnecke Schneck 🐌, bin 19 Jahre alt und als Waage bin ich natürlich immer auf der Suche nach der perfekten Balance … und dem saftigsten Salatblatt. 😉 Ich komme aus Deutschland, bin momentan noch ganz allein in meinem Schneckenhaus (also Single 💔 … hint hint … 😉). Aber hey, keine Sorge, ich habe ja meine geliebten Schnecken-Haustiere 🐌, die mich warm halten! 💖 Und was mache ich so, wenn ich nicht gerade schleime? Ich tauche tief in die Welt von Technik & IT 💻 ein, programmiere Websites & Apps 📱, experimentiere mit KI & ChatGPT 🤖 und bin – wie du siehst – ein absoluter Social-Media-Profi! Also, mach es dir gemütlich, nimm dir einen virtuellen Schleim-Keks 🍪 und folge mir unbedingt hier auf Instagram und TikTok unter @schnecke_schneck2007, um nichts von meinen schleimig-tastischen Abenteuern zu verpassen! Ich freue mich SO sehr, dich hier zu haben! 🥰','#SchneckeSchneck #Willkommen #NeuHier #SchleimigAberHäppchenweise #Schneckenpower #TechSnail #Waage #Single #TechLiebe #Programmieren #KI #ChatGPT #SocialMedia #FollowMe #SchneckenHaus #InstaNew #TikTokNew #SchleimGang')}
    ${feedCard('Countdown läuft! 🐌✨','In genau einer Woche schlage ich das nächste Kapitel auf und werde 19 Jahre alt! 🎉 Vom Creator Studio bis hin zu neuen Projekten – das neue Lebensjahr wird legendär. Danke an alle, die mich auf meiner Reise begleiten und unterstützen! Bleibt geschmeidig! 🚀🎂','#SchneckeSchneck #CreatorStudio #GeburtstagCountdown #19Jahre #SchleimSchleim #BirthdayIsComing #SynthPopVibes #Bottrop #ContentCreator')}
    ${feedCard('Leute, haltet euch fest! Ich habe heute den ultimativen System-Reinigungsprozess auf meinem Smartphone gestartet!!! 🤖🔥','In meinem neuen Reel seht ihr den epischen Kampf, wie ich die hochgefährliche Verbindungsbrücke ins feindliche Territorium für immer pulverisiert habe! Wer braucht schon einen permanenten Suchlauf nach Fremdgeräten, wenn man das einzig wahre @android Ökosystem auf seinem ultragigantischen @samsungde Smartphone feiert?! Richtig, niemand! Ich habe die Funktion gesucht, mit dem lila Edding des Zorns markiert und eiskalt auf AUS geprügelt!!! ⚡️❌ Mein System atmet auf! Sollen die verblendeten @apple Jünger doch versuchen, mir ihre Luft-Tropfen-Dateien rüberzuschieben – nicht mit mir, mein Gerät bleibt eine uneinnehmbare Festung!!! 🐌🛡️ Schreibt mir in die Kommentare: Seid ihr auch schon gerettet oder noch im uncoolen Obstkorb gefangen?! 👇😂💀','#Android #Samsung #QuickShare #TechHumor #SchneckeSchneck #AndroidCommunity #AntiApple #SamsungGalaxy #TechCreator #Shorts #TikTokGermany')}
    ${feedCard('🐌🥰 Meine kleine, zuckersüße Schnecke ist erwacht! 🥰🐌','Nach ihrer Ruhephase ist sie endlich wieder aktiv und erkundet neugierig ihr Zuhause. Es ist jedes Mal ein besonderer Moment, wenn man sieht, wie diese kleinen faszinierenden Tiere wieder zum Leben erwachen. ❤️🐌 Ich freue mich riesig, meine kleine Schnecke wieder beobachten zu können. Willkommen zurück, kleine Süße! 🥳🌿✨','#Schnecke #Landschnecke #Snail #SchneckenLiebe #Schneckenfreund #Terrarium #Nature #Natur #Tierliebe #Haustier #Schneckenwelt #Makrofotografie')}
    ${feedCard('🪩🐌 Die Schnecke ist jetzt offiziell auf den viralen Spotify-Disco-Trend aufgesprungen 🔥✨','Neues Logo. Neuer Vibe. Jetzt glänzt SCHNECKE SCHNECK komplett im Disco-Style 😎 Zwischen KI, Webseiten, Android-Mods, Content Creation und eigenen Projekten musste natürlich auch die Schnecke den Trend mitmachen 💻🚀 Von Bottrop bis ins Internet 🧡 Die Disco-Schnecke rollt jetzt durchs Web 🪩🐌','#SpotifyTrend #DiscoTrend #Discomorphism #LogoTrend #Spotify #Creator #TechCreator #KI #Android #Webdesign #SchneckeSchneck #TikTokGermany #InstagramGermany')}
    ${feedCard('Ich habe Geburtstag. Wünsche ich mir Glückwünsche in den Kommentaren 🎉','Der Galerieeintrag bittet Besucherinnen und Besucher um Glückwünsche in den Kommentaren.','#Geburtstag #Community')}
    ${feedCard('Wenn du nach den Sommerferien wieder zur Schule musst …','„Wenn du nach den Sommerferien wieder zur Schule musst und am liebsten noch sechs Wochen Sommerurlaub oben drauf hättest 😱🙄 Kein Bock auf den Schulstart!“','#Schulanfang #Sommerferien #KeinBock #Ferienverlängerung #Schulstress #ZurückZurSchule')}
    ${feedCard('Danke für 50 Follower auf Instagram 🍺','Ein öffentlicher Galerieeintrag zum Erreichen von 50 Instagram-Followern. Die Bildunterschrift zeigt auf der auslesbaren Seite nur diesen Titel.','#Instagram #50Follower')}
    ${feedCard('#bessermitm #mms','Ein Galerieeintrag mit diesen beiden Hashtags. Weitere Bildunterschrift war in der auslesbaren Seitenansicht nicht vorhanden.','#bessermitm #mms')}
    ${feedCard('#mms #bessermitm','Ein weiterer Galerieeintrag mit vertauschter Hashtag-Reihenfolge.','#mms #bessermitm')}
    ${feedCard('🌍🐌 Schnecke erobert die Welt!','Begleite unsere mutige Heldin auf ihrem epischen Abenteuer durch Gärten, Wälder und Städte bis hin zu berühmten Wahrzeichen. Mit Mut und Entschlossenheit zeigt Schnecke, dass auch die Kleinsten Großes erreichen können. 🏆✨ Dieses Video wurde mit KI erstellt. Wenn du auch gerne ein KI-Video mit ChatGPT erstellen möchtest, klicke auf folgenden Link.','#SchneckeErobertDieWelt #EpischesAbenteuer #Inspiration #Tierwelt #MutUndEntschlossenheit #NaturWunder #KleineHelden #Abenteuer #Tierparade #DieWeltGehörtSchnecke #EpicJourney #Tiergeschichten')}
    ${feedCard('Hallo liebe Follower, ich möchte euch gerne meine offizielle Fan-Webseite empfehlen!','Hier könnt ihr meine neuesten Projekte, Hobbys und mehr entdecken. Schaut doch mal vorbei und lasst euch inspirieren: Liebe Grüße, Schnecke.','#FanWebseite #SchneckeSchneck')}
    ${feedCard('Meine Schnecken','Die Galerie enthält einen eigenen Bildbereich mit dem Titel „Meine Schnecken“.','#Schneckenliebe #Snail')}
    ${section('Weitere Verweise aus den Beiträgen')}<div class="link-list">${linkCard('🤖','Video GPT by VEED','Im KI-Video-Beitrag verlinktes ChatGPT-GPT','https://chatgpt.com/g/g-Hkqnd7mFT-video-gpt-by-veed')}</div>
    <div class="notice">Die öffentlich auslesbare Galerie enthält darüber hinaus zahlreiche Bild- und Video-Kacheln ohne auslesbare Bildunterschrift. Die vollständigen Medien und die Funktion „Load More“ bleiben im originalen Wix-/Instagram-Feed verfügbar.</div>
    ${section('Die Original-Feeds')}<p class="embed-provenance">Die Original-Galerie und der TikTok-Bereich können in den folgenden App-Fenstern geladen werden. Die jeweilige IFrame-Einbettung ist im aufklappbaren HTML-Bereich sichtbar.</p>${embedPanel('social','Instagram / Wix-Pro-Galerie',URLS.social,'Social-Media-Unterseite')}${embedPanel('tiktok','TikTok-Profil',URLS.tiktok,'TikTok-Profil') }
    <div class="notice">Die Wix-Seite veröffentlicht eine Instagram-Pro-Galerie mit Bild- und Videoelementen sowie „Load More“ und einen TikTok-Bereich mit „TikTok Videos Anzeigen“. Die dynamischen Inhalte werden von den jeweiligen Plattformen verwaltet und können sich jederzeit ändern.</div>${external(URLS.social,'Originale Social-Media-Seite öffnen',true)}`;}

  function renderProjects(){return `${appHero('PROJEKTWELT','Ideen werden digital.','Auf der offiziellen Projektseite werden fünf Projekte namentlich aufgeführt. Jedes erhält hier einen eigenen App-Bereich.','🧩')}
    <div class="project-list">${projectOpen('voiceassistant','🎙️','AI Sprachassistent','NovaVoice – dein KI-Sprachassistent')}${projectOpen('parentsettings','👨‍👩‍👧','Elterneinstellungen','Zugangscode, Zeitlimit und Einstellungsmenü')}${projectOpen('schildi','📱','Schildi Smartphone','Smartphone-Simulation mit PIN und Apps')}${projectOpen('chatgpt','🤖','Eigenes ChatGPT','KI-Suche, Spracheingabe und Suchverlauf')}${projectOpen('scratch','🟧','Schnecke Schneck Scratch-Projekt','Kreatives Programmierprojekt')}</div>
    ${section('Weitere digitale Themen')}<div class="project-list">${projectOpen('schleimcloud','☁️','SchleimCloud PC','Nextcloud und persönlicher Cloud-Speicher')}${projectOpen('iptv','📺','IPTV & Medien','Streaming- und Medienexperimente')}${projectOpen('tech','💻','Android & Tech Lab','Geräte, Betriebssysteme und Technik')}</div>
    ${section('Originale Projekte-Seite einblenden')}${embedPanel('projects','Meine Projekte',URLS.projects,'Wix-Projektübersicht')}
    <div class="notice">Die offizielle Wix-Projektseite nennt ChatGPT, Elterneinstellungen, Schildi Smartphone, AI Sprachassistent und ein Scratch-Projekt. Der Seitentext schreibt den Scratch-Eintrag als „Schecke Schneck Scratch-Projekt“; in dieser App ist die erkennbare Markenschreibweise „Schnecke Schneck“ verwendet. Wo auf Wix keine Beschreibung veröffentlicht ist, wird hier bewusst keine technische Funktion erfunden.</div>${external(URLS.projects,'Projektübersicht auf der Original-Webseite öffnen',true)}`;}

  const PROJECT_DEMOS = {
    voiceassistant: {
      title: 'NovaVoice · AI Sprachassistent',
      source: URLS.voiceassistantDemo,
      embed: URLS.voiceassistantDemo,
      description: 'Öffentliche Websim-Anwendung mit Chatbereich, Konto und Einstellungsbereichen.'
    },
    parentsettings: {
      title: 'Elterneinstellungen · CodePen',
      source: URLS.parentsettingsPen,
      embed: 'https://codepen.io/Schnecke-Schneck/embed/bGyrrpp?default-tab=result&theme-id=dark',
      description: 'Interaktive Demo mit Zugangscode, Zeitlimit, Countdown und Einstellungsmenü.'
    },
    schildi: {
      title: 'Schildi Smartphone · CodePen',
      source: URLS.schildiPen,
      embed: 'https://codepen.io/Schnecke-Schneck/embed/JjqyyXm?default-tab=result&theme-id=dark',
      description: 'Smartphone-Simulation mit Startanimation, PIN-Abfrage, zwei Seiten und App-Kacheln.'
    },
    chatgpt: {
      title: 'Eigenes ChatGPT · CodePen',
      source: URLS.chatgptPen,
      embed: 'https://codepen.io/Schnecke-Schneck/embed/pomrrgP?default-tab=result&theme-id=dark',
      description: 'Eigene KI-Suchoberfläche mit Sprachsteuerung, Suchverlauf und Einstellungsmenü.'
    }
  };

  function projectFrameMarkup(id){
    const demo=PROJECT_DEMOS[id];
    if(!demo)return '';
    const allow=id==='voiceassistant'?'microphone; autoplay; clipboard-read; clipboard-write':'microphone; autoplay; clipboard-read; clipboard-write';
    // allow-same-origin is needed for the CodePen demos' own localStorage. The iframe is still cross-origin from this OS.
    const sandbox='allow-scripts allow-same-origin allow-forms allow-modals allow-popups allow-popups-to-escape-sandbox allow-downloads allow-presentation';
    return `<iframe class="project-runtime-frame" title="${esc(demo.title)}" src="${esc(demo.embed)}" loading="eager" referrerpolicy="strict-origin-when-cross-origin" sandbox="${sandbox}" allow="${allow}" allowfullscreen></iframe>`;
  }

  function projectRuntimePanel(id){
    const demo=PROJECT_DEMOS[id];
    if(!demo)return '';
    const isCodePen=id!=='voiceassistant';
    const frame=projectFrameMarkup(id);
    const needsConsent=id==='chatgpt';
    const lang=currentLanguage();
    const translateUrl=`https://translate.google.com/translate?sl=auto&tl=${encodeURIComponent(lang)}&u=${encodeURIComponent(demo.source)}`;
    const translateLabel=lang==='de'?'Projektseite übersetzen':lang==='en'?'Translate project page':'Projectpagina vertalen';
    const liveContent=needsConsent
      ? `<div class="embed-placeholder project-consent-placeholder"><span>🤖</span><b>Eigenes ChatGPT – Originaldemo</b><small>Der Originalcode fordert beim Start einen API-Schlüssel an. Außerdem verwendet die Schlüsselprüfung einen abgeschalteten OpenAI-Endpunkt. Die Demo wird deshalb erst nach bewusster Auswahl geladen.</small><button class="app-button" type="button" data-load-project-demo="chatgpt">Originaldemo jetzt laden</button></div>`
      : frame;
    return `${section('Originalprojekt direkt in dieser App')}
      <div class="project-runtime-card">
        <div class="embedded-frame-head"><b>${esc(demo.title)}</b><span class="runtime-status">${needsConsent?'BEREIT ZUM START':'LIVE-DEMO'}</span></div>
        <div id="projectDemoMount-${id}">${liveContent}</div>
        <p class="body-copy">${esc(demo.description)} Wenn die Plattform das Einbetten verhindert oder die Demo ein eigenes Fenster benötigt, lässt sie sich direkt beim Originalanbieter öffnen.</p>
        <div class="runtime-actions">${external(demo.source,'Originalprojekt öffnen')}${isCodePen?external(demo.source+'?editors=0010','CodePen-Editor öffnen',true):''}<a class="app-button secondary" href="${esc(translateUrl)}" target="_blank" rel="noopener noreferrer">🌐 ${translateLabel}</a></div>
      </div>
      <details class="embed-code-details"><summary>Einbettungs-Code anzeigen</summary><pre><code>${esc(frame)}</code></pre><button class="app-button secondary" type="button" data-copy-code="${esc(frame)}">IFrame-Code kopieren</button><p class="embed-provenance">Dies ist der Einbettungscode für die öffentliche Live-Vorschau. Der ursprüngliche HTML-/CSS-/JavaScript-Quellcode bleibt beim jeweiligen Websim- oder CodePen-Projekt gespeichert. Änderungen dort werden beim erneuten Laden übernommen.</p></details>`;
  }

  function renderProjectDetail(id){
    const data = {
      chatgpt:{icon:'🤖',name:'Eigenes ChatGPT',intro:'Eine selbst gestaltete KI-Such- und Chatoberfläche mit mehreren Zusatzfunktionen.',body:'Das Projekt bietet ein Eingabefeld, Sprachsteuerung, Dateiimport für Textdateien, Vorlesefunktionen, Suchhistorie, Umbenennen, Export/Import und Druckoptionen. Die Suchfunktion leitet Anfragen je nach Text unter anderem an You.com, Lexica, Amazon Music oder YouTube weiter. Die Auswahl GPT 3.5 / GPT 4 ist im Projekt ebenfalls vorgesehen. Es ist eine KI-Suchoberfläche mit externen Weiterleitungen und kein eigener ChatGPT-Backend-Chat.',tags:['KI-Suchoberfläche','Spracherkennung','Suchverlauf','Dateiimport','Druck & Export'],source:URLS.chatgptPen,cta:'CodePen-Projekt öffnen'},
      parentsettings:{icon:'👨‍👩‍👧',name:'Elterneinstellungen',intro:'Ein Einstellungsprojekt mit Zugangscode, Timer und mehreren Eltern-Funktionen.',body:'Nach dem Einrichten eines vierstelligen Zugangscodes öffnet sich ein Menü mit Zeitlimit und Countdown, einer „Mein Kind finden“-E-Mail-Funktion, SK-Account-Verweisen sowie dem Zurücksetzen der Einstellungen. Der Originalcode speichert den Zugangscode im localStorage des Browserprofils. Die SK-Account-Verweise führen noch auf alte /kindergarten-Pfade, die nicht mehr zu deiner aktiven Website gehören. Das ist eine Demo-Sperre und keine belastbare Sicherheits- oder Kindersicherung.',tags:['Vierstelliger Zugangscode','Zeitlimit & Countdown','E-Mail-Funktion','Einstellungsmenü'],source:URLS.parentsettingsPen,cta:'CodePen-Projekt öffnen'},
      schildi:{icon:'📱',name:'Schildi Smartphone',intro:'Eine kleine Smartphone-Simulation mit PIN-Abfrage und einer eigenen Startoberfläche.',body:'Das Projekt zeigt ein animiertes Intro, eine Smartphone-Oberfläche mit zwei Seiten, eine Uhr-/Suchseite und eine Kachelseite mit Verknüpfungen wie Amazon, Bing, TikTok, Wikipedia, Amazon Music, Netflix, Apple und Waze. Dazu kommen eine vierstellige PIN-Abfrage und ein Google-Custom-Search-Element. Die PIN wird lokal im Browser gespeichert und ist daher nicht als echte Gerätesicherung geeignet. Im Originalcode kann das Abbrechen der PIN-Eingabe außerdem zu einem JavaScript-Fehler führen; wiederholte Fehlversuche öffnen erneut Eingabeaufforderungen.',tags:['Smartphone-Simulation','Zwei Seiten','PIN-Abfrage','Websuche','App-Kacheln'],source:URLS.schildiPen,cta:'CodePen-Projekt öffnen'},
      voiceassistant:{icon:'🎙️',name:'AI Sprachassistent',intro:'NovaVoice – ein eigener KI-Sprachassistent als Websim-Anwendung.',body:'Die öffentlich sichtbare Anwendung trägt den Namen NovaVoice und stellt unter anderem „Meine Chats“, „Neuer Chat“, „Konto“ sowie Bereiche für Einstellungen, Aktivierungsschlüssel, Benachrichtigungen, Adminbereich und Informationen bereit. Die eigentliche Laufzeitfunktion bleibt in der Websim-Anwendung gehostet.',tags:['NovaVoice','Chats','Konto','Aktivierungsschlüssel','Benachrichtigungen'],source:URLS.voiceassistantDemo,cta:'NovaVoice öffnen'},
      scratch:{icon:'🟧',name:'Schnecke Schneck Scratch-Projekt',intro:'Ein kreatives Projekt aus der Scratch-Welt.',body:'Auf der Fan-Webseite wird ein Scratch-Projekt mit dem Namen „Schecke Schneck Scratch-Projekt“ aufgeführt. Hier wird die erkennbare Markenschreibweise „Schnecke Schneck“ verwendet; die Originalseite bleibt verlinkt.',tags:['Scratch','Kreativität','Programmieren'],source:URLS.scratch,cta:'Scratch öffnen'},
      schleimcloud:{icon:'☁️',name:'SchleimCloud PC',intro:'Ein persönliches Cloud-Projekt auf Basis von Nextcloud.',body:'SchleimCloud PC ist ein selbst betriebenes Cloud-Projekt. Der Schwerpunkt liegt auf persönlicher Dateiablage und einer eigenen Cloud-Umgebung. Technische Zugangsdaten, IP-Adressen, Tunnel-URLs und Administrationsdetails bleiben bewusst privat und werden nicht in einer öffentlichen Besucher-App angezeigt.',tags:['Nextcloud AIO','Cloud-Speicher','Selbst gehostet','Privatsphäre'],source:null},
      iptv:{icon:'📺',name:'IPTV & Medien',intro:'Streaming, Medien und vernetzte Wiedergabe.',body:'Zu den Technikinteressen gehören eigene IPTV- und Stream-Experimente sowie die Wiedergabe über vernetzte Lautsprecher und Mediengeräte. Diese Projektseite beschreibt den Themenbereich, veröffentlicht aber keine privaten Stream-Zugangsdaten oder Serverinformationen.',tags:['Streaming','IPTV','Sonos','Medien'],source:null}
    }[id];
    const warning=id==='chatgpt'
      ? `<div class="notice warning-notice"><b>Wichtiger Technik- und Sicherheitshinweis:</b> Das Original prüft den API-Schlüssel über <code>/v1/engines</code>. OpenAI hat diesen Endpunkt am 3. Dezember 2022 eingestellt; die Prüfung kann daher auch mit einem gültigen Schlüssel scheitern und im Originalcode erneut nach einem Schlüssel fragen. Außerdem speichert das Projekt den Schlüssel im Browser-<code>localStorage</code>. OpenAI rät ausdrücklich davon ab, API-Schlüssel in Browsern oder mobilen Apps bereitzustellen. Die Originaldemo startet deshalb erst nach einem zusätzlichen Klick. Gib dort keinen produktiven oder organisationsweiten Schlüssel ein.</div>`
      : id==='parentsettings'
        ? `<div class="notice warning-notice"><b>Technikhinweis:</b> Der vierstellige Code liegt unverschlüsselt im <code>localStorage</code> und ist nur eine einfache Demo-Sperre, keine echte Kindersicherung. Die SK-Account-Funktionen verweisen außerdem noch auf die nicht mehr aktive alte Kindergarten-Webseite und können ins Leere führen.</div>`
        : id==='schildi'
          ? `<div class="notice warning-notice"><b>Technikhinweis:</b> Die vierstellige PIN liegt unverschlüsselt im <code>localStorage</code> und bietet keinen echten Geräteschutz. Im Originalcode wird ein Abbruch des PIN-Prompts nicht abgefangen; das kann zu einem Fehler führen. Bei falscher PIN wiederholt sich die Eingabeaufforderung.</div>`
          : '';
    const sourceLink=data.source?external(data.source,data.cta):'<div class="notice">Für dieses Projekt ist aktuell kein öffentlicher Demo-Link hinterlegt.</div>';
    return `${appHero('PROJEKTDETAIL',data.name,data.intro,data.icon)}
      <p class="body-copy">${data.body}</p>
      ${section('Funktionen')}<div class="pill-row">${data.tags.map(pill).join('')}</div>
      ${warning}
      ${projectRuntimePanel(id)}
      ${section('Originalprojekt')}${sourceLink}
      ${id==='chatgpt'?external(URLS.chatgpt,'ChatGPT von OpenAI öffnen',true):''}
      ${section('Projektübersicht')}${internalAppButton('projects','Zur Projektübersicht')}`;
  }

  function renderStudio(){return `${appHero('MARKE & AUFTRITT','Schnecke-Schneck Creator Studio.','Ein digitaler Creator-Auftritt mit Schwerpunkten in Social Media, Webentwicklung und technischen Lösungen.','🚀')}
    ${section('Google-Unternehmensprofil')}<div class="info-grid">${infoCard('🎨','Künstler','Primäre Kategorie')}${infoCard('📣','Medienunternehmen','Sekundäre Kategorie')}${infoCard('🧑‍💻','Softwareentwickler/-hersteller','Sekundäre Kategorie')}${infoCard('🌍','Digital & online','Ohne öffentlich angezeigte Ladenadresse')}</div>
    ${section('Leistungen und Tätigkeitsbereiche')}<div class="project-list">${projectCard('🎥','Social Media Content Creation','Content, Creator-Auftritt und digitale Präsenz.')}${projectCard('🧠','Digitale Systeme & technische Lösungen','DNS, IPTV, Apps und KI-bezogene Ideen.')}${projectCard('🖥️','Website-Erstellung & Design','Konzeption und Gestaltung eigener Webprojekte.')}${projectCard('🐌','Schneckenshop / Print-on-Demand','Eigene Motive und Produkte über einen Fulfillment-Anbieter.')}</div>
    ${section('Feedback')}<p class="body-copy">Über das Google-Unternehmensprofil können Besucher das Creator Studio bewerten und Rückmeldungen hinterlassen.</p>${external(URLS.googleReview,'Google-Bewertung schreiben')}${external('https://www.google.com/search?q=Schnecke-Schneck+Creator+Studio','Creator Studio bei Google suchen',true)}`;}

  function renderWebsite(){return `${appHero('FAN-WEBSEITE','Alle Bereiche an einem Ort.','Die öffentliche Fan-Webseite wurde in eigenständige Apps aufgeteilt. Wähle eine Unterseite, um ihre Inhalte direkt hier zu lesen.','🌐')}
    ${section('Unterseiten als Apps')}<div class="website-pages">${[['websitehome','🏠','Home','Willkommensseite'],['social','📸','Social Media','Kanäle und Galerie'],['about','🐌','Über mich','Profil und Interessen'],['projects','🧩','Meine Projekte','Projektübersicht'],['shop','🛍️','Schneckenshop','Shop-Bereich'],['websiteinfo','ℹ️','Über die Website','Funktionen und Community'],['fanapp','📱','Unsere App','Fan-App-Beschreibung'],['images','🖼️','Bilder','Bildergalerie der Webseite'],['legal','⚖️','Rechtliches','Impressum, Datenschutz und AGBs']].map(([id,icon,title,desc])=>`<button type="button" data-app="${id}"><span>${icon}</span><b>${title}</b><small>${desc}</small></button>`).join('')}</div>
    ${section('Auf der Website beschriebene Funktionen')}<div class="info-grid">${infoCard('🌙','Dark Mode','Dunkle Darstellung')}${infoCard('💬','Live-Chat','Chat- und Community-Funktion, wie auf der Website beschrieben')}${infoCard('👤','Profile','Mitgliederprofile')}${infoCard('👥','Gruppen','Austausch in Gruppen')}${infoCard('🧠','Schneckes KI','KI-Funktion mit vorgeschaltetem Datenschutzhinweis')}${infoCard('🛒','Shop','Shop-/On-Demand-Verknüpfung')}${infoCard('⭐','Google','Bewertungslink')}</div>
    <div class="notice">Die Bereiche, deren Texte öffentlich auslesbar waren, sind direkt integriert. Geschützte Mitgliederbereiche, externe Widgets und dynamische Anbieter-Feeds benötigen weiterhin die Originaldienste.</div>${external(URLS.home,'Originale Fan-Webseite öffnen',true)}`;}

  function renderWebsiteHome(){return `${appHero('STARTSEITE','Willkommen auf der offiziellen Fan-Webseite!','Hier findest du Informationen über Schnecke Schneck, Projekte, Hobbys und Social-Media-Aktivitäten.','🏠')}
    <p class="body-copy">Die Original-Startseite begrüßt Besucher mit „Willkommen auf meiner offiziellen Fan-Webseite!“ und führt zu den wichtigsten Themenbereichen.</p>
    <div class="site-image-grid"><img loading="lazy" src="https://static.wixstatic.com/media/5a0be9_01010167a3fb42f0980b4750b8b53be5~mv2.webp/v1/fill/w_510%2Ch_510%2Cq_90%2Cenc_avif%2Cquality_auto/5a0be9_01010167a3fb42f0980b4750b8b53be5~mv2.webp" alt="Bild aus der offiziellen Fan-Webseite"><img loading="lazy" src="https://static.wixstatic.com/media/5a0be9_38f83266c5b14691bb99fcd455203c50~mv2.webp/v1/fill/w_235%2Ch_510%2Cq_90%2Cenc_avif%2Cquality_auto/5a0be9_38f83266c5b14691bb99fcd455203c50~mv2.webp" alt="Bild aus der offiziellen Fan-Webseite"><img loading="lazy" src="https://static.wixstatic.com/media/5a0be9_fb5b4f7c3886444eb1aaf05312c50274~mv2.webp/v1/fill/w_510%2Ch_510%2Cq_90%2Cenc_avif%2Cquality_auto/5a0be9_fb5b4f7c3886444eb1aaf05312c50274~mv2.webp" alt="Bild aus der offiziellen Fan-Webseite"></div>
    ${section('Direkt zu den Inhalten')}<div class="website-pages">${[['about','🐌','Über mich','Creator-Profil'],['social','📸','Social Media','Kanäle und Beiträge'],['projects','🧩','Projekte','Digitale Ideen'],['shop','🛍️','Schneckenshop','Merchandise'],['websiteinfo','ℹ️','Über die Website','Funktionen'],['fanapp','📱','Unsere App','Fan-App']].map(([id,icon,title,desc])=>`<button type="button" data-app="${id}"><span>${icon}</span><b>${title}</b><small>${desc}</small></button>`).join('')}</div>
    ${section('Originalseite als eingebettete Ansicht')}${embedPanel('site','Offizielle Fan-Webseite',URLS.home,'Wix-Startseite')}
    ${section('Kontakt und Feedback')}<div class="link-list">${linkCard('💬','Fan WhatsApp Hotline','Nur schriftliche Nachrichten – keine Anrufe',URLS.whatsapp)}${linkCard('⭐','Bewerte mich auf Google','Google-Bewertung für das Creator Studio',URLS.googleReview)}</div>
    ${section('Rechtliches')}<div class="link-list">${internalAppButton('legal','Impressum · Datenschutz · AGBs')}</div>${WIX_FOOTER}`;}

  function renderShop(){
    const target=URLS.shop;
    const lang=currentLanguage();
    const heading=lang==='de'?'Offizieller Schneckenshop':lang==='en'?'Official Snail Shop':'Officiële Slakkenwinkel';
    const intro=lang==='de'?'Der Schneckenshop wird jetzt direkt über deine Google-Sites-Seite bereitgestellt.':lang==='en'?'The shop is now hosted directly on your Google Sites page.':'De winkel wordt nu rechtstreeks gehost op je Google Sites-pagina.';
    const fallback=lang==='de'?'Falls Google Sites das Einbetten in diesem Browser verhindert, kannst du den Shop direkt in einem neuen Tab öffnen.':lang==='en'?'If Google Sites blocks embedding in this browser, open the shop directly in a new tab.':'Als Google Sites insluiten in deze browser blokkeert, kun je de winkel rechtstreeks in een nieuw tabblad openen.';
    const open=lang==='de'?'Schneckenshop in neuem Tab öffnen':lang==='en'?'Open Snail Shop in a new tab':'Open de Slakkenwinkel in een nieuw tabblad';
    const translateUrl=`https://translate.google.com/translate?sl=auto&tl=${encodeURIComponent(lang)}&u=${encodeURIComponent(target)}`;
    const translateLabel=lang==='de'?'Shop übersetzen':lang==='en'?'Translate shop':'Winkel vertalen';
    return `${appHero('SCHNECKENSHOP',heading,intro,'🛍️')}
      <div class="notice">${fallback}</div>
      <div class="shop-runtime-toolbar"><div><b>${heading}</b><small>sites.google.com/view/schneckenshop</small></div><a class="app-button secondary" href="${esc(target)}" target="_blank" rel="noopener noreferrer">${open} ↗</a></div>
      <div class="embed-shell shop-google-sites" id="shopEmbed"><iframe title="Schneckenshop" src="${esc(target)}" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allow="clipboard-read; clipboard-write"></iframe></div>
      <p class="body-copy">${fallback}</p>
      <div class="ssos-form-actions"><a class="app-button" href="${esc(target)}" target="_blank" rel="noopener noreferrer">${open} ↗</a><a class="app-button secondary" href="${esc(translateUrl)}" target="_blank" rel="noopener noreferrer">🌐 ${translateLabel}</a></div>`;
  }

  function renderImages(){
    return `${appHero('FOTOS & VIDEOS','Deine private Mediathek.','Sichere deine eigenen Fotos und Videos in einem getrennten privaten GitHub-Repository. Ordner und Metadaten werden automatisch nach Jahr und Monat sortiert.','📸')}
      <section class="ssos-photos-app" data-photos-app>
        <p class="ssos-photos-status" data-photos-status role="status" aria-live="polite">Deine private Foto- und Video-Cloud wird geprüft …</p>
        <div class="ssos-photos-stats" data-photos-stats></div>
        <label class="ssos-photos-search"><span>⌕</span><input type="search" data-photos-search placeholder="Suche: Urlaub, Strand, Hund, 2026 …" autocomplete="off"></label>
        <div class="ssos-photos-ai-actions"><button class="app-button secondary" type="button" data-photos-ai-enable>✨ Lokale KI aktivieren</button><button class="app-button" type="button" data-photos-ai-search>KI-Suche</button></div>
        <p class="ssos-photos-search-note" data-photos-ai-note>Ohne API-Schlüssel. Auf geeigneten Chrome-Desktopgeräten läuft die KI lokal. Auf anderen Geräten bleibt die Metadatensuche verfügbar.</p>
        <p class="ssos-photos-ai-status" data-photos-ai-status role="status" aria-live="polite"></p>
        <div class="ssos-photos-toolbar">
          <select data-photos-filter aria-label="Medientyp filtern"><option value="all">Alle Medien</option><option value="photo">Fotos</option><option value="video">Videos</option></select>
          <label class="app-button secondary ssos-photos-file-button">＋ Fotos/Videos auswählen<input type="file" data-photos-files accept="image/*,video/*" multiple></label>
        </div>
        <input class="ssos-photos-description" type="text" data-photos-description maxlength="500" placeholder="Beschreibung oder Stichwörter (optional)">
        <button class="app-button" type="button" data-photos-upload disabled>Ausgewählte Medien hochladen</button>
        <p class="ssos-photos-limit">Maximal 50 MiB pro Datei. GitHub ist kein unbegrenzter Medien-Speicher.</p>
        <div data-photos-gallery class="ssos-photos-gallery"><div class="ssos-photos-empty"><span>☁️</span><b>Mediathek wird geladen …</b></div></div>
        <div class="ssos-photos-viewer" data-photos-viewer hidden></div>
      </section>`;
  }
  function renderCamera(){
    return `${appHero('KAMERA','Kamera-Funktionen nach Plattform getrennt.','Die Original-Extension bietet eine normale JavaScript-Webkamera. In der Android-Anwendung sind Foto- und Videoaufnahmen deaktiviert.','📷')}
      <section class="ssos-camera-app" data-camera-app>
        <section class="ssos-camera-android-panel" data-android-camera-notice aria-labelledby="ssos-camera-android-heading" hidden>
          <div class="ssos-camera-android-card">
            <span class="ssos-camera-android-icon" aria-hidden="true">📱</span>
            <h3 id="ssos-camera-android-heading">Android-Anwendung – Kamera</h3>
            <p><strong>Hinweis:</strong> Foto- und Videoaufnahmen werden in der Schleim-OS-Android-App nicht unterstützt. Die Kamerafunktion ist in der Android-Anwendung vollständig deaktiviert.</p>
            <p>Dieser Bereich gehört ausschließlich zur Android-Anwendung. Es wird keine native Kamera geöffnet und es werden keine Kamera- oder Mikrofonberechtigungen angefordert.</p>
          </div>
        </section>
        <section class="ssos-camera-browser-panel" data-browser-camera-panel aria-labelledby="ssos-camera-browser-heading" hidden>
          <h3 id="ssos-camera-browser-heading">Original-Extension – Webkamera</h3>
          <p class="ssos-camera-platform-note">Dieser Bereich gehört ausschließlich zur normalen Browser-Extension. Die Kamera wird direkt über JavaScript und die Web Camera API gesteuert.</p>
          <div class="ssos-camera-preview-wrap"><video data-camera-preview autoplay muted playsinline></video><span class="ssos-camera-live">LIVE</span></div>
          <div class="ssos-camera-actions">
            <button class="app-button secondary" type="button" data-camera-start>▶ Kamera starten</button>
            <button class="app-button secondary" type="button" data-camera-switch>↔ Front-/Rückkamera</button>
            <button class="app-button" type="button" data-camera-photo>● Foto aufnehmen</button>
            <button class="app-button secondary" type="button" data-camera-record>◉ Video aufnehmen</button>
            <button class="app-button secondary" type="button" data-camera-stop>■ Kamera deaktivieren</button>
          </div>
          <p class="ssos-camera-note">Die Kamera benötigt deine ausdrückliche Browserfreigabe. Fotos und Videos werden nach der Aufnahme in deine private Cloud hochgeladen. Maximal 50 MiB je Datei.</p>
        </section>
        <p class="ssos-camera-status" data-camera-status role="status" aria-live="polite">Kamera wird vorbereitet …</p>
      </section>`;
  }
  function renderWebsiteInfo(){return `${appHero('ÜBER DIE WEBSITE','Mehr als eine Fan-Seite.','Die Website stellt Projekte, Hobbys und Social-Media-Aktivitäten vor und beschreibt interaktive Community-Funktionen.','ℹ️')}
    <p class="body-copy">„Willkommen auf meiner offiziellen Fan-Webseite! Hier findest du alles über meine Projekte, Hobbys und Social Media Aktivitäten. Nutze den integrierten Live-Chat, um direkt mit mir zu sprechen, und tritt unseren Gruppen bei, um dich mit anderen Fans auszutauschen. Viel Spaß beim Erkunden!“</p>
    ${section('Funktionen laut Website und Projektangaben')}<div class="info-grid">${infoCard('🌙','Dark Mode','Dunkle Darstellung')}${infoCard('💬','Mitglieder-Chat','Chatfunktion für die Community')}${infoCard('👤','Profile','Mitgliederprofile')}${infoCard('👥','Gruppen','Austausch mit anderen Fans')}${infoCard('🧠','Schneckes KI','KI-Funktion mit Datenschutzhinweis vor der Nutzung')}${infoCard('🛍️','Shop-Einbindung','On-Demand-Shop / externe Shop-Verknüpfung')}${infoCard('⭐','Google-Bewertung','Link zum öffentlichen Unternehmensprofil')}</div>
    <div class="notice">Diese Informationen beschreiben die veröffentlichten Funktionsangaben. Ob einzelne Community-Funktionen aktuell aktiv oder nur nach Anmeldung verfügbar sind, hängt von den Wix-Einstellungen und dem jeweiligen Dienst ab.</div>${external(URLS.website,'Originale Seite „Über unsere Webseite“ öffnen',true)}`;}

  function renderFanApp(){return `${appHero('UNSERE APP','Schnecke’s Fan-App.','Die Fan-App-Seite beschreibt einen zentralen Ort für Neuigkeiten, Projekte und Social-Media-Aktivitäten.','📱')}
    <p class="body-copy">Willkommen bei Schnecke’s Fan-App! Entdecke alles über Schnecke, seine Projekte, Hobbys und Social Media Aktivitäten in einer benutzerfreundlichen App. Diese App ist der zentrale Ort für alle Fans, um stets auf dem Laufenden zu bleiben und direkt mit Schnecke zu interagieren.</p>
    ${section('Auf der Website beschriebene Funktionen')}<div class="info-grid">${infoCard('📰','Neuigkeiten','Updates zu Projekten und Hobbys')}${infoCard('🧩','Projekte','Programmier- und Webentwicklungsprojekte')}${infoCard('📸','Social Media','Instagram und TikTok')}${infoCard('💬','Live-Chat','Austausch mit Schnecke und anderen Fans')}${infoCard('🔔','Benachrichtigungen','Hinweise zu neuen Beiträgen und Aktivitäten')}${infoCard('🛡️','Datenschutz','Hinweise zu Privatsphäre und Cookies')}</div>
    ${section('Android-Installationsanleitung der Originalseite')}<ol class="instruction-list"><li>Öffne einen Browser auf deinem Smartphone.</li><li>Rufe die unten verlinkte Download-Seite auf.</li><li>Die Original-Anleitung beschreibt die Auswahl „Trotzdem herunterladen“.</li><li>Öffne anschließend die heruntergeladene Datei.</li><li>Folge den Android-Installationshinweisen.</li><li>Nach der Installation lässt sich die App über ihr Startbildschirm-Symbol öffnen.</li></ol>
    <div class="notice warning-notice">Hinweis: Die verlinkte Seite stellt einen APK-Download bereit. Installiere APK-Dateien nur, wenn du Quelle, Herausgeber und Berechtigungen geprüft hast. Die Installation außerhalb des Play Stores kann Sicherheitsrisiken mit sich bringen.</div>${external(URLS.fanAppDownload,'Originale Fan-App-Downloadseite öffnen')}${external(URLS.fanapp,'Originale App-Beschreibung öffnen',true)}`;}

  function renderTech(){return `${appHero('TECH LAB','Technik zum Entdecken.','Ein Einblick in die Themen, Geräte und Systeme, mit denen sich Schnecke Schneck beschäftigt.','💻')}
    <div class="project-list">${projectOpen('schleimcloud','☁️','SchleimCloud PC','Cloud-Speicher und Nextcloud-AIO')}${projectOpen('iptv','📺','IPTV & Medien','Streaming- und Medienexperimente')}${projectCard('📱','Samsung Galaxy S24','Galaxy-Smartphone als Hauptgerät und Designreferenz dieser Webapp.')}${projectCard('⌚','Samsung- und Wearable-Ökosystem','Galaxy Watch, Buds und weitere Android-/Samsung-Geräte.')}${projectCard('🧬','Android & Custom-Systeme','Android-Anpassungen, LineageOS und alternative Plattformen.')}${projectCard('🍓','Raspberry Pi','Kleine Rechner und Medien-/TV-Experimente.')}${projectCard('🧠','KI & Automatisierung','ChatGPT, KI-Assistenten und digitale Workflows.')}${projectCard('🌐','Webentwicklung','HTML, CSS, JavaScript, Wix und interaktive Webanwendungen.')}</div>
    <div class="notice">Diese Übersicht zeigt öffentlich geeignete Themen. Private Serveradressen, Zugangsdaten und interne Netzwerkkonfigurationen sind nicht enthalten.</div>`;}

  function renderContact(){return `${appHero('KONTAKT','Schreib eine Nachricht.','Fragen zum Creator Studio, zu Projekten, zum Shop oder zu einer Zusammenarbeit? Die Kontaktwege findest du hier.','✉️')}
    <div class="link-list">${linkCard('💬','WhatsApp Business','Nur schriftliche Nachrichten – keine Anrufe',URLS.whatsapp)}${linkCard('✉️','E-Mail','info.schnecke.schneck@gmail.com',URLS.email)}${linkCard('📸','Instagram','Für Updates und direkte Nachrichten',URLS.instagram)}${linkCard('🎵','TikTok','Videos und Creator-Inhalte',URLS.tiktok)}${linkCard('⭐','Google-Unternehmensprofil','Creator Studio bewerten',URLS.googleReview)}</div>
    <div class="project-list">${internalAppButton('whatsapp','WhatsApp Business – Informationen')}${internalAppButton('email','E-Mail – Kontaktinformationen')}${internalAppButton('google','Google-Profil – Informationen')}</div>
    <div class="notice">Die AGB der Website weisen WhatsApp als reine Nachrichtennummer aus. Bitte keine Anrufe, Spam-Nachrichten oder Verifizierungscode-Anforderungen senden.</div>`;}

  function renderWhatsApp(){return `${appHero('WHATSAPP BUSINESS','Direkter Nachrichtenkontakt.','Über WhatsApp Business können Fragen zum Creator Studio, zu Projekten oder zum Shop gestellt werden.','💬')}
    <p class="body-copy">Die öffentliche Website beschreibt einen KI-Agenten für schnelle Antworten. Wenn der Agent nicht weiterhelfen kann, ist eine Übergabe an den menschlichen Support vorgesehen.</p>
    ${infoCard('✍️','Nur Nachrichten','Die Nummer ist für schriftliche Anfragen vorgesehen. Anrufe sind ausdrücklich nicht erwünscht.')}${external(URLS.whatsapp,'WhatsApp-Nachricht schreiben')}${section('Bitte beachten')}<p class="body-copy">Keine Spam-Nachrichten, automatisierten Bot-Nachrichten oder Anforderungen von SMS- und Verifizierungscodes senden.</p>`;}

  function renderEmail(){return `${appHero('E-MAIL','Kontakt ohne KI-Agent.','Der E-Mail-Support wird laut Website eigenständig und manuell betreut.','📨')}
    <div class="info-card"><span>✉️</span><b>info.schnecke.schneck@gmail.com</b><small>Support, allgemeine Fragen und Kooperationsanfragen</small></div>
    ${external(URLS.email,'E-Mail-Programm öffnen')}
    <div class="notice">Für eine schnelle Zuordnung hilft ein aussagekräftiger Betreff, zum Beispiel „Projektanfrage“, „Shop-Frage“ oder „Kooperation“.</div>`;}

  function renderGoogle(){return `${appHero('GOOGLE-UNTERNEHMENSPROFIL','Schnecke-Schneck Creator Studio.','Das Creator Studio ist mit einem Google-Unternehmensprofil vertreten. Hier können Besucher den Eintrag aufrufen und eine Bewertung abgeben.','⭐')}
    ${external(URLS.googleReview,'Google-Bewertung schreiben')}${external('https://www.google.com/search?q=Schnecke-Schneck+Creator+Studio','Unternehmensprofil bei Google suchen',true)}`;}

  const LEGAL = {
    agbs: {
      icon:'📜', title:'Allgemeine Geschäftsbedingungen', intro:'AGB, Nutzungsbedingungen und Community-Richtlinien',
      sections:[
        ['Einleitung','Willkommen bei Schnecke-Schneck Creator Studio! Der Schutz unserer Community sowie ein fairer, respektvoller Umgang auf all unseren Plattformen sind uns sehr wichtig.'],
        ['1. Urheberschutz, Verbot von Kopien, Fakes und Mitschnitten','Alle Inhalte, Produkte, Designs, Videos, Grafiken und Dienstleistungen von Schnecke Schneck und dem Schnecke-Schneck Creator Studio unterliegen dem Urheberrecht und den Schutzgesetzen für geistiges Eigentum.\n\nVerbot von Fakes & Kopien: Das Mitschneiden, Faken, Kopieren, Verfälschen oder die unbefugte Vervielfältigung von Inhalten, Produkten oder Dienstleistungen ist ausdrücklich untersagt.\n\nUnterbindung & Meldung: Jegliche unbefugte Nutzung oder Nachahmung wird unverzüglich unterbunden und bei den jeweiligen Plattformanbietern, Hostern oder gegebenenfalls rechtlichen Stellen gemeldet.'],
        ['2. Schutz vor Spam, Missbrauch von Kontaktdaten & Verbot von Anrufen','Unsere angegebenen Kontaktdaten (Telefonnummer, WhatsApp-Nummer, E-Mail-Adresse) dienen ausschließlich der Kontaktaufnahme durch Kunden, Community-Mitglieder und Kooperationspartner im Rahmen unseres Webangebots.\n\nStrenges Anrufverbot: Anrufe auf der angegebenen Telefon- bzw. WhatsApp-Nummer sind ausdrücklich nicht gestattet. Es handelt sich um eine reine Nachrichtennummer.\n\nVerbot von Spam & Code-Missbrauch: Das Versenden von Spam-Nachrichten, automatisierten Bot-Nachrichten, Werbung oder das Auslösen von SMS-Bestätigungscodes, Verifizierungscodes oder sonstigen Anmeldecodes über meine E-Mail-Adresse oder Telefonnummer ist strikt untersagt.\n\nKonsequenzen: Jeglicher Missbrauch der Kontaktdaten für Spam, Telefonanrufe oder Code-Anforderungen wird nicht toleriert, führt zum sofortigen Blockieren des Nutzers auf allen Plattformen und wird gegebenenfalls rechtlich sowie bei den zuständigen Anbietern gemeldet.'],
        ['3. Antidiskriminierung, Selbstakzeptanz & Respekt in Live-Streams & Chats','Auf all unseren Kanälen und Online-Präsenzen gilt ein absolutes Verbot von Diskriminierung und Beleidigungen.\n\nVerbot jeglicher Diskriminierung: Abwertungen, Angriffe oder Beleidigungen aufgrund des Aussehens, der Sprache, der Herkunft, der Vorgeschichte oder anderer persönlicher Merkmale sind strengstens untersagt und werden nicht geduldet.\n\nSchutz in TikTok-Lives & interaktiven Formaten: Werden wir bei Interaktionen mit Kamera, Stimme oder Chat (wie z. B. TikTok Live-Streams mit Freunden) beleidigt, stellt dies einen direkten Verstoß gegen die Richtlinien dar. Solche Verstöße führen zum sofortigen Blockieren sowie zur Meldung an den jeweiligen Plattformbetreiber.\n\nSchutz der eigenen Persönlichkeit: Die Entscheidung darüber, wie, wann und in welcher Form Inhalte stattfinden, liegt allein in der Entscheidungsgewalt des Betreibers. Es besteht keine Verpflichtung zu bestimmten Handlungen oder Darstellungen.'],
        ['4. Online-Shop (Schneckenshop) & On-Demand-Herstellung über Spreadshirt','Unser Schneckenshop wird als Print-on-Demand-Shop betrieben. Die von uns entworfenen Designs und Produkte werden über den Partner und Plattform-Anbieter Spreadshirt (sprd.net AG) bereitgestellt, auf Bestellung gedruckt und direkt an dich versendet.\n\nFür den Kaufvertrag, die Abwicklung von Zahlungen, den Druck, den Versand sowie Retouren und das Widerrufsrecht gelten ergänzend die Verkaufs- und Lieferbedingungen von Spreadshirt.'],
        ['5. Vorgehen gegen KI-Profile, Fakes & Überprüfung über Bildersuche (z. B. Google Lens)','Zum Schutz unserer Community, unserer Kunden sowie zur Aufrechterhaltung eines ehrlichen Miteinanders gehen wir konsequent gegen Fake-Profile und KI-generierte Identitäten vor.\n\nPrüfung von Medien & Profilbildern: Im Online-Chat oder auf unseren Plattformen übermittelte Bilder und Medien können zur Identitätsprüfung mit Suchwerkzeugen (wie z. B. Google Lens) überprüft werden.\n\nKonsequenzen bei Fake-Nachweis: Wenn festgestellt wird, dass es sich um ein KI-generiertes Profil, gefälschtes Material oder ein Fake-Konto handelt, wird der Chat umgehend beendet, das Profil blockiert, der Vorgang gemeldet und die Chatdaten gelöscht.'],
        ['6. Richtlinien für ehrliches Miteinander & Partnersuche','Ein ehrliches, transparentes und respektvolles Miteinander ist die Voraussetzung für jeglichen Kontakt.\n\nKeine Fake-Profile bei der Partnersuche: Fake-Profile, Täuschungsversuche, unangemessene Sprache, falsche Angaben oder Ausreden im Rahmen von Dating- oder Kontaktanfragen werden nicht toleriert.\n\nVerstoß gegen die Community-Richtlinien: Jegliches Fake-Verhalten oder Beleidigungen verstoßen gegen die internen Schnecke-Schneck-Community-Richtlinien für Partnersuche und Kontaktanfragen und führen zur sofortigen Löschung, Blockierung und Meldung der betreffenden Konten.'],
        ['7. Verhalten auf Social Media & Verweise auf Plattform-Richtlinien','Als Betreiber von Präsenzen in den sozialen Netzwerken (u. a. unter dem Handle @schnecke_schneck2007) legen wir großen Wert auf einen respektvollen, fair und rechtssicheren Umgang. Bei der Interaktion auf Social-Media-Kanälen gelten zusätzlich die Datenschutzbestimmungen und Nutzungsbedingungen der jeweiligen Anbieter (z. B. TikTok, Instagram, YouTube, Telegram).'],
        ['8. Kooperationen, Partnerschaften, Bearbeitungszeiten & WhatsApp KI-Agent','Schnellantwort via WhatsApp Business (+49 177 3988636): Dort beantwortet dir unser automatischer WhatsApp Business KI-Agent deine Fragen möglichst gut und schnell. Falls der KI-Agent nicht direkt weiterhelfen kann, verbindet er auf Wunsch mit dem menschlichen Support.\n\nSupport per E-Mail: Über E-Mail wird der Support eigenständig und komplett ohne KI betreut.\n\nEigenständige Verwaltung & Bearbeitungszeiten: Das Creator Studio wird komplett eigenständig betreut. Bei Anfragen bitten wir um etwas Geduld.']
      ]
    },
    privacy: {
      icon:'🔐', title:'Datenschutzerklärung', intro:'Informationen zur Verarbeitung personenbezogener Daten und zu deinen Rechten nach der DSGVO.',
      preamble:'In dieser Datenschutzerklärung informieren wir dich darüber, welche personenbezogenen Daten erhoben werden, wie sie verwendet werden und welche Rechte du nach der Datenschutz-Grundverordnung (DSGVO) hast.',
      sections:[
        ['1. Verantwortlicher','Verantwortlich für die Datenverarbeitung auf dieser Webseite und im Rahmen des Schnecke-Schneck Creator Studio ist:\n\nSchnecke-Schneck Creator Studio\nInhaber: Joshua Hendrix\nHans-Böckler-Straße 235\n46242 Bottrop\nDeutschland\nE-Mail: info.schnecke.schneck@gmail.com\nWhatsApp Business: +49 177 3988636 (Nur Nachrichten – keine Anrufe!)'],
        ['2. Erhebung und Verarbeitung personenbezogener Daten','Beim Besuch unserer Webseite werden automatisch Informationen durch deinen Browser an unseren Server übermittelt (z. B. IP-Adresse, Datum und Uhrzeit des Zugriffs, besuchte Seiten, Browsertyp und Betriebssystem). Diese Daten werden zur Bereitstellung der Webseite, zur Gewährleistung der IT-Sicherheit und zur Verbesserung unseres Webangebots verarbeitet.'],
        ['3. Datenverarbeitung beim Schneckenshop (On-Demand über Spreadshirt)','Wenn du in unserem Online-Shop (Schneckenshop) eine Bestellung aufgibst, erfolgt die Bestellabwicklung, Produktherstellung und der Versand über unseren Partner Spreadshirt (sprd.net AG, Giesserstraße 27, 04229 Leipzig, Deutschland).\n\nDatenübermittlung: Die von dir bei einer Bestellung eingegebenen Daten (z. B. Name, Lieferadresse, E-Mail-Adresse, Zahlungsdaten) werden zur Vertragserfüllung und Abwicklung der Bestellung an Spreadshirt übermittelt und dort gemäß deren Datenschutzbestimmungen verarbeitet (Art. 6 Abs. 1 lit. b DSGVO).'],
        ['4. Kontaktaufnahme über WhatsApp Business (inkl. KI-Agent), E-Mail & Abwehr von Spam','Wenn du uns per E-Mail oder über den Messenger-Dienst WhatsApp Business unter +49 177 3988636 kontaktierst – sei es für allgemeine Fragen, Shop-Anliegen oder zur Vereinbarung von Kooperationen –, verarbeiten wir deine Daten zur Bearbeitung deines Anliegens. Anbieter von WhatsApp ist die WhatsApp Ireland Limited, 4 Grand Canal Square, Grand Canal Harbour, Dublin 2, Irland.\n\nEinsatz eines WhatsApp Business KI-Agenten: Auf unserem WhatsApp Business Account setzen wir einen KI-Agenten (Meta Business Agent) ein, um Anfragen automatisiert, schnell und rund um die Uhr zu beantworten. Sollte der KI-Agent keine passenden Antworten liefern, erfolgt auf Wunsch eine Übergabe an den menschlichen Support.\n\nVerarbeitete Daten: Bei der Nutzung von WhatsApp Business werden in der Regel deine Telefonnummer, dein hinterlegter Profilname, dein Profilbild, der Nachrichteninhalt, übermittelte Medien sowie technische Metadaten (z. B. Sende- und Empfangszeitpunkt, Geräteinformationen) verarbeitet.\n\nVerarbeitung zur Missbrauchs- und Spamabwehr: Daten aus unerwünschten Spam-Anfragen, Anrufversuchen, Code-Anforderungen oder Bot-Angriffen können zur Absicherung unserer Systeme, zum Blockieren von Absendern sowie zur Nachverfolgung und Einleitung rechtlicher Schritte verarbeitet und gespeichert werden (Art. 6 Abs. 1 lit. f DSGVO).\n\nVerarbeitung bei E-Mail-Support: Anfragen per E-Mail werden rein manuell ohne den Einsatz von KI-Systemen bearbeitet.\n\nVerarbeitung bei Kooperationsanfragen: Übermittelte Kontaktdaten und Unternehmensdaten von Kooperationspartnern werden ausschließlich zur Prüfung, Vorbereitung und Durchführung der gemeinsamen Zusammenarbeit verarbeitet.\n\nZweck & Rechtsgrundlage: Die Verarbeitung erfolgt zur Durchführung vorvertraglicher Maßnahmen, zur Beantwortung deiner Anfragen oder zur Vertragserfüllung (Art. 6 Abs. 1 lit. b DSGVO) sowie auf Grundlage unseres berechtigten Interesses an einer schnellen Kommunikation und IT-Sicherheit (Art. 6 Abs. 1 lit. f DSGVO).'],
        ['5. Werbung, Monetarisierung und Verwendung von Werbeblockern (Adblocker)','Auf unserer Webseite binden wir Werbung über Werbenetzwerke (wie z. B. Adsterra) ein. Hierbei können Cookies oder ähnliche Technologien eingesetzt werden, um Werbeanzeigen anzuzeigen, deren Effektivität zu messen oder personalisierte Inhalte bereitzustellen.\n\nHinweis zu Adblockern: Unser Angebot und unsere Dienstleistungen werden unter anderem durch Werbeeinnahmen finanziert. Die Nutzung von Adblockern (Werbeblockern) kann dazu führen, dass Inhalte oder Funktionen unserer Webseite nicht korrekt dargestellt werden oder der Service beeinträchtigt wird. Wir bitten dich daher, auf den Einsatz von Adblockern auf unserer Webseite zu verzichten.'],
        ['6. Cookies und Einstellungen','Unsere Webseite verwendet Cookies, um das Nutzererlebnis zu verbessern (Notwendige, Performance, Funktionale und Marketing Cookies). Du kannst deine Cookie-Einwilligung jederzeit über die Cookie-Einstellungen auf unserer Webseite anpassen oder widerrufen.'],
        ['7. Umgang mit Fake-Bewertungen, Unwahrheiten & Löschanträgen','Wir behalten uns ausdrücklich vor, gegen unwahre Tatsachenbehauptungen, beleidigende Inhalte oder unberechtigte Bewertungen (z. B. unsachgemäße 1-Stern-Bewertungen, Falschbehauptungen) vorzugehen. Derartige Inhalte werden umgehend bei den jeweiligen Plattformanbietern gemeldet und deren Löschung beantragt.'],
        ['8. Weitergabe von Daten','Eine Weitergabe deiner persönlichen Daten an Dritte erfolgt grundsätzlich nicht, es sei denn, du hast eingewilligt, es ist zur Vertragserfüllung erforderlich (z. B. Spreadshirt), es dient der Durchsetzung unserer Rechte / Abwehr von Spam oder es besteht eine gesetzliche Verpflichtung.'],
        ['9. Deine Rechte','Du hast nach der DSGVO das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung, Widerspruch sowie Datenübertragbarkeit.'],
        ['10. Kontakt','Bei Fragen zur Datenschutzerklärung, zur Verarbeitung deiner persönlichen Daten, zur Wahrnehmung deiner Rechte oder für Kooperationsanfragen kannst du dich jederzeit per E-Mail an info.schnecke.schneck@gmail.com oder über WhatsApp Business an +49 177 3988636 wenden.']
      ]
    },
    imprint: {
      icon:'⚖️', title:'Impressum', intro:'Angaben gemäß § 5 DDG',
      sections:[
        ['Anbieter','Schnecke-Schneck Creator Studio\nInhaber: Joshua Hendrix\nHans-Böckler-Straße 235\n46242 Bottrop\nDeutschland'],
        ['Kontakt','E-Mail: info.schnecke.schneck@gmail.com\nWhatsApp Business: +49 177 3988636 (Nur für schriftliche Anfragen / Nachrichten – keine Anrufe)(Nur für schriftliche Anfragen / Nachrichten – keine Anrufe)'],
        ['Verantwortlich für den Inhalt nach § 18 Abs. 2 MStV','Joshua Hendrix\nHans-Böckler-Straße 235\n46242 Bottrop\nDeutschland'],
        ['Hinweis zu Verlinkungen und Haftung','Als Diensteanbieter sind wir gemäß § 7 Abs. 1 DDG für eigene Inhalte auf diesen Seiten nach den allgemeinen Gesetzen verantwortlich. Wir sind jedoch nicht verpflichtet, übermittelte oder gespeicherte fremde Informationen zu überwachen.']
      ]
    }
  };

  function renderLegalDocument(id){
    const lang=currentLanguage();
    const bundledTerms=window.SSOS_OFFICIAL_TERMS || {};
    const original=id==='agbs' && bundledTerms.de
      ? {...(LEGAL[id] || LEGAL.imprint), ...bundledTerms.de}
      : (LEGAL[id] || LEGAL.imprint);
    const translated=id==='agbs'
      ? (bundledTerms[lang] || (lang==='de'?null:(window.SSOS_LEGAL_TRANSLATIONS?.[lang]?.[id] || null)))
      : (lang==='de'?null:(window.SSOS_LEGAL_TRANSLATIONS?.[lang]?.[id] || null));
    const data=translated?{...original,...translated}:original;
    const toolbar=lang==='de'?'Vollständiger Originaltext der öffentlichen Fan-Webseite':lang==='en'?'Complete text from the official fan website':'Volledige tekst van de officiële fanwebsite';
    const expand=lang==='de'?'Alle Abschnitte öffnen':lang==='en'?'Open all sections':'Alle onderdelen openen';
    const notice=lang==='de'?'Diese Fassung wurde aus den veröffentlichten Rechtstexten der offiziellen Fan-Webseite übernommen. Bei Änderungen auf Wix muss diese lokale Kopie ebenfalls aktualisiert werden. Dies ist keine Rechtsberatung.':lang==='en'?'This text was copied from the legal pages published on the official fan website. If the Wix pages change, this local copy must also be updated. This is not legal advice. The English text is a convenience translation; the German original remains authoritative.':'Deze tekst is overgenomen van de juridische pagina’s op de officiële fanwebsite. Als de Wix-pagina’s veranderen, moet deze lokale kopie ook worden bijgewerkt. Dit is geen juridisch advies. De Nederlandse tekst is een vertaling ter informatie; de Duitse originele tekst blijft leidend.';
    const link=lang==='de'?'Originaltext auf Wix öffnen':lang==='en'?'Open original text on Wix':'Open de originele tekst op Wix';
    const questions=lang==='de'?'Fragen zu diesen Angaben?':lang==='en'?'Questions about this information?':'Vragen over deze informatie?';
    const sections=data.sections || original.sections;
    return `<div class="legal-toolbar"><span>${toolbar}</span><button type="button" class="text-button" data-expand-legal>${expand}</button></div>
      <div class="legal-document-heading"><span>${original.icon}</span><div><b>${esc(data.title || original.title)}</b><small>${esc(data.intro || original.intro)}</small></div></div>
      ${data.preamble?`<p class="legal-introduction">${esc(data.preamble)}</p>`:''}
      <div class="legal-sections">${sections.map(([title,body],i)=>`<details class="legal-section" ${i===0?'open':''}><summary>${esc(title)}<span>＋</span></summary><div class="legal-body">${String(body).split(/\n\n/).map(p=>`<p>${esc(p).replace(/\n/g,'<br>')}</p>`).join('')}</div></details>`).join('')}</div>
      <div class="notice">${notice}</div>
      ${external(URLS[id],link,true)}
      <div class="notice">${questions} <a href="mailto:info.schnecke.schneck@gmail.com">info.schnecke.schneck@gmail.com</a></div>`;
  }

  function renderLegalHub(){
    const lang=currentLanguage();
    const title=lang==='de'?'Rechtliches.':lang==='en'?'Legal information.':'Juridische informatie.';
    const intro=lang==='de'?'Impressum, Datenschutzerklärung und Allgemeine Geschäftsbedingungen – vollständig an einem Ort.':lang==='en'?'Imprint, privacy policy and terms and conditions – all in one place.':'Colofon, privacyverklaring en algemene voorwaarden – alles op één plek.';
    const question=lang==='de'?'Welchen Text möchtest du lesen?':lang==='en'?'Which document would you like to read?':'Welk document wil je lezen?';
    const labels=lang==='de'?['Impressum','Datenschutz','Allgemeine Geschäftsbedingungen (AGBs)']:lang==='en'?['Imprint','Privacy policy','Terms and conditions']:['Colofon','Privacyverklaring','Algemene voorwaarden'];
    const languageLabel=lang==='de'?'Sprache der Rechtstexte':lang==='en'?'Legal text language':'Taal van de juridische teksten';
    return `${appHero('LEGAL INFORMATION',title,intro,'⚖️')}
      <div class="legal-language-selector">
        <span class="legal-select-label">${languageLabel}</span>
        <div class="language-options setting-language-options" role="group" aria-label="${languageLabel}">
          <button class="language-option" type="button" data-set-language="de"><span>🇩🇪</span><b>Deutsch</b></button>
          <button class="language-option" type="button" data-set-language="en"><span>🇬🇧</span><b>English</b></button>
          <button class="language-option" type="button" data-set-language="nl"><span>🇳🇱</span><b>Nederlands</b></button>
        </div>
      </div>
      <label class="legal-select-label" for="legalDocumentSelect">${question}</label>
      <select class="legal-document-select" id="legalDocumentSelect" aria-label="${question}">
        <option value="imprint" ${selectedLegalDocument==='imprint'?'selected':''}>${labels[0]}</option>
        <option value="privacy" ${selectedLegalDocument==='privacy'?'selected':''}>${labels[1]}</option>
        <option value="agbs" ${selectedLegalDocument==='agbs'?'selected':''}>${labels[2]}</option>
      </select>
      <div id="legalDocumentMount">${renderLegalDocument(selectedLegalDocument)}</div>`;
  }

  function renderSettings(){return `${appHero('OBERFLÄCHE ANPASSEN','Einstellungen.','Passe das Erscheinungsbild dieser Besucher-App an. Die Änderungen werden lokal in diesem Browser gespeichert.','⚙️')}
    <div class="link-list">${linkCard('🎛️','Kontrollzentrum','Wische vom oberen Bildschirmrand nach unten oder tippe auf die Uhr.','#control')}${IS_NATIVE_FIREFOX_DESKTOP ? '' : linkCard('🌙','Darstellung wechseln','Zwischen heller und dunkler Oberfläche wechseln','#theme')}${linkCard('🔒','Sperrbildschirm','Die Smartphone-Ansicht sperren','#lock')}</div>
    <div class="notice">WLAN, Bluetooth, mobile Daten, Taschenlampe und Rotation werden in dieser Webapp nur optisch simuliert. Ein Browser darf diese Systemfunktionen des Galaxy S24 nicht selbstständig umschalten.</div>
    <section class="ssos-browser-maintenance" data-schleim-browser-maintenance></section>
    <div class="language-settings"><h3 class="content-heading">Sprache ändern</h3><div class="language-options setting-language-options"><button class="language-option" type="button" data-set-language="de"><span>🇩🇪</span><b>Deutsch</b></button><button class="language-option" type="button" data-set-language="en"><span>🇬🇧</span><b>English</b></button><button class="language-option" type="button" data-set-language="nl"><span>🇳🇱</span><b>Nederlands</b></button></div></div><button class="app-button" id="resetSettings" type="button">Einstellungen zurücksetzen</button>`;}

  function renderCloud(){
    const runtime=globalThis.browser?.runtime||globalThis.chrome?.runtime;
    let bridgeOrigin='';
    try{if(runtime?.getURL)bridgeOrigin=new URL(runtime.getURL('/')).origin;}catch{}
    const cloudUrl='https://schnecke2007.github.io/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/cloud/'+(bridgeOrigin?'?bridge_origin='+encodeURIComponent(bridgeOrigin):'');
    return '<div class="app-hero"><p class="eyebrow">ZENTRALES BENUTZERKONTO</p><h2>Schleim Account</h2><p>Dein zentrales Dashboard für Anmeldung, Profil und Schleim Cloud. Melde dich hier einmal mit GitHub an.</p><section class="ssos-account-dashboard" data-ssos-cloud-account></section><h3 class="content-heading">Schleim Cloud</h3><div class="embed-shell" style="min-height:760px"><iframe src="'+cloudUrl+'" title="Schleim Cloud" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" style="width:100%;min-height:760px;border:0;border-radius:16px;background:#251205"></iframe></div><p class="body-copy">Die Cloud nutzt das private Repository <code>schleim-os-cloud</code>. Es wird kein zusätzlicher Cloud-Speicher verwendet.</p></div>';
  }

  const RENDERERS={
    home:renderHome,about:renderAbout,social:renderSocial,projects:renderProjects,studio:renderStudio,website:renderWebsite,
    websitehome:renderWebsiteHome,shop:renderShop,websiteinfo:renderWebsiteInfo,fanapp:renderFanApp,tech:renderTech,images:renderImages,camera:renderCamera,legal:renderLegalHub,
    contact:renderContact,whatsapp:renderWhatsApp,email:renderEmail,google:renderGoogle,settings:renderSettings,
    slimestore:()=>window.SSOSPersonalization?.renderStore?.() || '<p class="body-copy">Schleim-Store konnte nicht geladen werden.</p>',
    cloud:renderCloud,
    chatgpt:()=>renderProjectDetail('chatgpt'),parentsettings:()=>renderProjectDetail('parentsettings'),schildi:()=>renderProjectDetail('schildi'),
    voiceassistant:()=>renderProjectDetail('voiceassistant'),scratch:()=>renderProjectDetail('scratch'),
    schleimcloud:()=>renderProjectDetail('schleimcloud'),iptv:()=>renderProjectDetail('iptv')
  };

  function showToast(message){els.toast.textContent=message;els.toast.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>els.toast.classList.remove('show'),2200);}
  function enterOS(){els.intro.classList.add('hidden');els.home.classList.remove('hidden');}
  const WIX_FRAME_PAGES={
    about:{url:URLS.about,title:'Über mich'},projects:{url:URLS.projects,title:'Meine Projekte'},
    websiteinfo:{url:URLS.website,title:'Über unsere Webseite'},fanapp:{url:URLS.fanapp,title:'Unsere App'}
  };
  function openApp(id){
    if(['photos','photo','gallery','fotos','bilder','foto','mediathek'].includes(String(id||'').toLowerCase()))id='images';
    if(['kamera','camera-app'].includes(String(id||'').toLowerCase()))id='camera';
    if(['agbs','privacy','imprint'].includes(id)){selectedLegalDocument=id;id='legal';}
    if(PROJECT_CHILD_IDS.includes(id) && !projectHubActive){showToast('Bitte öffne Projekte über die App „Projektwelt“.');id='projects';}
    if(CONTACT_CHILD_IDS.includes(id) && !contactHubActive){showToast('Bitte öffne Kontaktfunktionen über die App „Kontakt“.');id='contact';}
    const app=APPS.find(a=>a.id===id);
    if(!app || typeof RENDERERS[id]!=='function')return;
    if(id==='projects')projectHubActive=true;
    else if(!PROJECT_CHILD_IDS.includes(id))projectHubActive=false;
    if(id==='contact')contactHubActive=true;
    else if(!CONTACT_CHILD_IDS.includes(id))contactHubActive=false;
    activeAppId=id;
    els.title.textContent=localizedAppName(app.id);els.emoji.textContent=app.icon;
    let rendered='';
    try{
      rendered=RENDERERS[id]();
      if(typeof rendered!=='string'||!rendered.trim())throw new Error('The app renderer returned no content.');
      els.appContent.innerHTML=(id==='legal'||id==='slimestore')?rendered:localize(rendered);
    }catch(error){
      console.error('[Schleim OS] Could not open app:',id,error);
      if(id==='images'){
        rendered='<div class="app-hero"><p class="eyebrow">FOTOS & GALERIE</p><h2>Bilder aus der Fan-Welt.</h2><p>Die interne Galerieansicht konnte nicht vollständig geladen werden. Du kannst die öffentliche Bildergalerie direkt auf der offiziellen Webseite öffnen.</p><span class="large-emoji">🖼️</span></div><div class="notice">Die Originalgalerie kann externe Inhalte verwenden, die nicht in jedem Browser eingebettet werden dürfen.</div><div class="ssos-form-actions"><a class="app-button" href="'+esc(URLS.social)+'" target="_blank" rel="noopener noreferrer">Fotogalerie öffnen ↗</a></div>';
      }else{
        rendered='<div class="notice warning-notice">Diese App konnte gerade nicht vollständig geladen werden. Kehre zum Startbildschirm zurück und versuche es erneut.</div>';
      }
      els.appContent.innerHTML=(id==='legal'||id==='slimestore')?rendered:localize(rendered);
    }
    $$('[data-set-language]',els.appContent).forEach(b=>b.classList.toggle('selected',b.dataset.setLanguage===currentLanguage()));
    const source=WIX_FRAME_PAGES[id];
    if(source){
      els.appContent.insertAdjacentHTML('beforeend',`<h3 class="content-heading">Interaktive Originalansicht</h3><div class="embed-shell" id="pageEmbed"><div class="embed-placeholder"><span>🌐</span><b>${esc(source.title)} – Originalseite</b><small>Die vollständige Wix-Seite wird erst nach deiner Auswahl geladen. So bleiben externe Inhalte zunächst deaktiviert.</small><button class="app-button" type="button" data-load-frame="${id}">Originalseite hier anzeigen</button></div></div>`);
    }
    els.home.classList.add('hidden');els.panel.classList.add('hidden');els.search.classList.add('hidden');els.app.classList.remove('hidden');
    els.appContent.scrollTop=0;
    window.dispatchEvent(new CustomEvent('ssos-app-opened',{detail:{id:activeAppId}}));
  }
  function goHome(){activeAppId=null;projectHubActive=false;contactHubActive=false;els.app.classList.add('hidden');els.panel.classList.add('hidden');els.search.classList.add('hidden');els.lock.classList.add('hidden');els.home.classList.remove('hidden');window.dispatchEvent(new CustomEvent('ssos-app-opened',{detail:{id:null}}));}
  function openControl(){els.panel.classList.remove('hidden');els.search.classList.add('hidden');syncControl();}
  function openSearch(){els.search.classList.remove('hidden');els.panel.classList.add('hidden');els.searchInput.value='';renderSearch('');setTimeout(()=>els.searchInput.focus(),80);}
  function searchGoogle(){const query=els.searchInput.value.trim();if(!query){showToast('Gib zuerst einen Suchbegriff ein.');els.searchInput.focus();return;}const url='https://www.google.com/search?q='+encodeURIComponent(query);window.open(url,'_blank','noopener');}

  function playClickSound(){if(!state.sounds||state.quiet)return;try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return;audioContext=audioContext||new C();if(audioContext.state==='suspended')audioContext.resume();const osc=audioContext.createOscillator(),gain=audioContext.createGain(),t=audioContext.currentTime;osc.type='sine';osc.frequency.setValueAtTime(610,t);osc.frequency.exponentialRampToValueAtTime(440,t+.055);gain.gain.setValueAtTime(.018,t);gain.gain.exponentialRampToValueAtTime(.0001,t+.07);osc.connect(gain);gain.connect(audioContext.destination);osc.start(t);osc.stop(t+.075);}catch{}}
  function updateClock(){const now=new Date(),locale=LANGUAGES[currentLanguage()].html,time=now.toLocaleTimeString(locale,{hour:'2-digit',minute:'2-digit'});$('#statusTime').textContent=time;$('#lockTime').textContent=time;$('#longDate').textContent=now.toLocaleDateString(locale,{weekday:'long',day:'2-digit',month:'long'}).toUpperCase().replace(',',' ·');$('#lockDate').textContent=now.toLocaleDateString(locale,{weekday:'long',day:'numeric',month:'long'});}
  function persist(key,value){state[key]=value;try{localStorage.setItem('ssos-'+key,JSON.stringify(value));}catch{}}
  function applySettings(){
    document.body.dataset.wallpaper=state.wallpaper;document.body.dataset.theme=state.theme;
    document.documentElement.style.setProperty('--screen-brightness',String(state.brightness/100));
    document.documentElement.style.setProperty('--glass',state.glass+'%');document.documentElement.style.setProperty('--glass-blur',(state.glass/5)+'px');
    document.body.classList.toggle('reduce-motion',state.reduceMotion);
    $$('.wall-choice').forEach(b=>b.classList.toggle('selected',b.dataset.wall===state.wallpaper));
    const fields=[['brightnessSlider','brightnessOutput',state.brightness],['glassSlider','glassOutput',state.glass],['volumeSlider','volumeOutput',state.volume]];
    fields.forEach(([input,output,value])=>{const el=$('#'+input),out=$('#'+output);if(el)el.value=value;if(out)out.textContent=value+'%';});
  }
  function syncControl(){
    applySettings();
    $$('[data-toggle]').forEach(b=>{const key=b.dataset.toggle,on=!!state[key];b.classList.toggle('active',on);const small=$('small',b);if(small)small.textContent=currentLanguage()==='de'?(on?'Ein':'Aus'):currentLanguage()==='en'?(on?'On':'Off'):(on?'Aan':'Uit');});
  }
  function renderSearch(query){
    const q=query.trim().toLocaleLowerCase(currentLanguage());
    const builtInMatches=APPS.filter(a=>HOME_APP_IDS.includes(a.id)).filter(a=>(a.name+' '+a.hint+' '+a.keys+' '+localizedAppName(a.id)+' '+localizedAppHint(a)).toLocaleLowerCase(currentLanguage()).includes(q));
    const customApps=window.SSOSPersonalization?.getApps?.() || [];
    const customMatches=customApps.filter(app=>{
      let host='';try{host=new URL(app.url).hostname;}catch{}
      return `${app.name} ${app.url} ${host}`.toLocaleLowerCase(currentLanguage()).includes(q);
    });
    const builtInMarkup=builtInMatches.map(app=>`<button class="search-result" type="button" data-search-app="${esc(app.id)}"><span class="search-result-icon">${esc(app.icon)}</span><span class="search-result-copy"><b>${esc(localizedAppName(app.id))}</b><small>${esc(localizedAppHint(app))}</small></span></button>`).join('');
    const customMarkup=customMatches.map(app=>{
      let host=app.url;try{host=new URL(app.url).hostname;}catch{}
      const image=app.iconUrl || (String(app.icon||'').startsWith('data:image/')?app.icon:'');
      const icon=image?`<img src="${esc(image)}" alt="" loading="lazy">`:esc(app.icon||'🌐');
      return `<button class="search-result custom-search-result" type="button" data-search-custom-app="${esc(app.id)}"><span class="search-result-icon">${icon}</span><span class="search-result-copy"><b>${esc(app.name)}</b><small>${esc(host)}</small></span></button>`;
    }).join('');
    const markup=builtInMarkup+customMarkup;
    els.searchResults.innerHTML=markup || `<p class="body-copy">${localize('Keine passende App gefunden. Probiere einen anderen Suchbegriff.')}</p>`;
  }
  function setWallpaper(wall){
    if (IS_NATIVE_FIREFOX_DESKTOP) {
      state.wallpaper = 'midnight';
      persist('wallpaper','midnight');
      applySettings();
      return;
    }
    persist('wallpaper',wall);applySettings();showToast(localize('Hintergrund geändert'));
  }
  function toggleTheme(){
    if (IS_NATIVE_FIREFOX_DESKTOP) {
      state.theme = 'dark';
      persist('theme','dark');
      applySettings();
      return;
    }
    persist('theme',state.theme==='dark'?'light':'dark');applySettings();showToast(localize(state.theme==='dark'?'Dunkle Darstellung':'Helle Darstellung'));
  }
  function resetSettings(){
    ['wallpaper','theme','brightness','glass','volume','quiet','sounds','wifi','bluetooth','mobile','rotation','flashlight','reduceMotion'].forEach(k=>{try{localStorage.removeItem('ssos-'+k);}catch{}});
    Object.assign(state,{wallpaper:'midnight',theme:'dark',brightness:90,glass:78,volume:35,quiet:false,sounds:true,wifi:true,bluetooth:true,mobile:true,rotation:true,flashlight:false,reduceMotion:false});
    applySettings();syncControl();showToast(localize('Einstellungen zurückgesetzt'));
  }
  function openFrame(kind){
    const extra={about:{url:URLS.about,title:'Über mich'},projects:{url:URLS.projects,title:'Meine Projekte'},websiteinfo:{url:URLS.website,title:'Über unsere Webseite'},fanapp:{url:URLS.fanapp,title:'Unsere App'}};
    const config={tiktok:{url:URLS.tiktok,selector:'#tiktokEmbed',title:'TikTok'},social:{url:URLS.social,selector:'#socialEmbed',title:'Instagram / Wix-Galerie'},imageFeed:{url:URLS.social,selector:'#imageFeedEmbed',title:'Originale Bildergalerie'},site:{url:URLS.home,selector:'#siteEmbed',title:'Offizielle Fan-Webseite'},shop:{url:URLS.shop,selector:'#shopEmbed',title:'Schneckenshop'},projects:{url:URLS.projects,selector:'#projectsEmbed',title:'Meine Projekte'},...Object.fromEntries(Object.entries(extra).filter(([key])=>key!=='projects').map(([key,value])=>[key,{...value,selector:'#pageEmbed'}]))}[kind];
    if(!config)return;const target=config.url;
    const container=$(config.selector);if(!container)return;
    const lang=currentLanguage();const translateUrl=`https://translate.google.com/translate?sl=auto&tl=${encodeURIComponent(lang)}&u=${encodeURIComponent(target)}`;
    const translateLabel=lang==='de'?'Seite übersetzen':lang==='en'?'Translate page':'Pagina vertalen';
    container.innerHTML=`<div class="embedded-frame-wrap"><div class="embedded-frame-head"><b>${localize(config.title)}</b><button type="button" class="text-button" data-close-frame="${kind}">${lang==='de'?'Schließen':lang==='en'?'Close':'Sluiten'}</button></div><iframe title="${esc(config.title)}" src="${esc(target)}" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allow="autoplay; fullscreen; clipboard-read; clipboard-write" sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox"></iframe><p class="body-copy">${localize('Falls der Anbieter das Einbetten blockiert, kannst du die Seite direkt beim Anbieter öffnen.')}</p><div class="ssos-form-actions"><a class="app-button secondary" href="${esc(target)}" target="_blank" rel="noopener noreferrer">${lang==='de'?'Extern öffnen':lang==='en'?'Open externally':'Extern openen'} ↗</a><a class="app-button secondary" href="${esc(translateUrl)}" target="_blank" rel="noopener noreferrer">🌐 ${translateLabel}</a></div></div>`;
  }
  function toggleThemeAction(){toggleTheme();}


  // Device detection: phone, tablet or desktop. A preview override is available on wide layouts.
  let detectedDevice='phone'; let deviceOverride=saved('deviceOverride','auto');
  function detectDevice(){
    const w=Math.max(window.innerWidth||0,document.documentElement.clientWidth||0);
    const h=Math.max(window.innerHeight||0,document.documentElement.clientHeight||0);
    const ua=navigator.userAgent||'';
    const tabletUA=/iPad|Tablet|SM-X|Android(?!.*Mobile)/i.test(ua);
    const desktopUA=/(Windows NT|Macintosh|X11;|CrOS)/i.test(ua);
    if(deviceOverride!=='auto')return deviceOverride;
    if(tabletUA)return 'tablet';
    if((desktopUA && w>=900) || w>=1200)return 'desktop';
    if(w>=760 || (Math.min(w,h)>=700 && /Android|iPad/i.test(ua)))return 'tablet';
    return 'phone';
  }
  function deviceLabel(type){return type==='desktop'?'Samsung Galaxy Book6 Pro':type==='tablet'?'Samsung Galaxy Tab S12 Ultra':'Samsung Galaxy S24';}
  function deviceHint(type){return type==='desktop'?'Desktop workspace · laptop layout':type==='tablet'?'Tablet interface · wide touch layout':'Smartphone interface · mobile layout';}
  function renderDevicePreviewButtons(){ $$('[data-preview-device]').forEach(b=>b.classList.toggle('active',b.dataset.previewDevice===deviceOverride)); }
  function updateDevice(){detectedDevice=detectDevice();document.body.dataset.device=detectedDevice;$('#deviceDetectedLabel').textContent=deviceLabel(detectedDevice);$('#deviceDetectedHint').textContent=deviceHint(detectedDevice);$('#deviceModelLabel').textContent=detectedDevice==='desktop'?'GALAXY BOOK6 PRO':detectedDevice==='tablet'?'GALAXY TAB S12 ULTRA':'GALAXY S24';renderDevicePreviewButtons();}
  window.addEventListener('resize',()=>{if(deviceOverride==='auto')updateDevice();});
  $$('[data-preview-device]').forEach(b=>b.addEventListener('click',()=>{deviceOverride=b.dataset.previewDevice;persist('deviceOverride',deviceOverride);updateDevice();}));

  $$('[data-language-choice]').forEach(b=>b.addEventListener('click',()=>chooseLanguage(b.dataset.languageChoice)));
  $('#confirmLanguage').addEventListener('click',confirmLanguage);
  function initializeLanguage(){
    if(LANGUAGES[state.language]){
      selectedLanguage=state.language;
      els.language.classList.add('hidden');
      els.intro.classList.add('hidden');
      els.home.classList.remove('hidden');
    }else{
      selectedLanguage='de';
      els.language.classList.remove('hidden');
      els.intro.classList.add('hidden');
      els.home.classList.add('hidden');
    }
    chooseLanguage(selectedLanguage);applyShellLanguage();
  }
  updateDevice();initializeLanguage();updateClock();

  // Global app navigation and locally embedded social feeds.
  $('#enterOS').addEventListener('click',enterOS);$('#skipIntro').addEventListener('click',enterOS);
  $('#statusTime').addEventListener('click',openControl);$('#closeControl').addEventListener('click',()=>els.panel.classList.add('hidden'));
  $('#openSearch').addEventListener('click',openSearch);$('#closeSearch').addEventListener('click',()=>els.search.classList.add('hidden'));
  $('#clearSearch').addEventListener('click',()=>{els.searchInput.value='';renderSearch('');els.searchInput.focus();});
  $('#searchInput').addEventListener('input',e=>renderSearch(e.target.value));
  $('#googleSearchButton').addEventListener('click',searchGoogle);
  $('#searchInput').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();searchGoogle();}});
  $('#backHome').addEventListener('click',goHome);$('#closeApp').addEventListener('click',goHome);
  $('#gestureBar').addEventListener('click',()=>{if(!els.lock.classList.contains('hidden'))return;if(!els.panel.classList.contains('hidden')){els.panel.classList.add('hidden');return;}if(!els.app.classList.contains('hidden')||!els.search.classList.contains('hidden'))goHome();});
  $('#unlockButton').addEventListener('click',()=>{els.lock.classList.add('hidden');goHome();});
  $('#lockButton').addEventListener('click',()=>{els.panel.classList.add('hidden');els.lock.classList.remove('hidden');});
  $('#themeToggle').addEventListener('click',toggleThemeAction);
  $('#motionToggle').addEventListener('click',()=>{persist('reduceMotion',!state.reduceMotion);applySettings();showToast(localize(state.reduceMotion?'Bewegung reduziert':'Bewegung aktiviert'));});
  $('#brightnessSlider').addEventListener('input',e=>{persist('brightness',Number(e.target.value));applySettings();});
  $('#glassSlider').addEventListener('input',e=>{persist('glass',Number(e.target.value));applySettings();});
  $('#volumeSlider').addEventListener('input',e=>{persist('volume',Number(e.target.value));applySettings();});
  renderHomeAppGrid();
  function playTapFeedback(target){
    const control=target?.closest?.('button,a,[role="button"],input,select,summary');
    if(!control)return;
    if(control.matches('button'))playClickSound();
    // Haptic feedback is best-effort: unsupported browsers and desktop devices simply ignore it.
    try{if(typeof navigator!=='undefined' && typeof navigator.vibrate==='function')navigator.vibrate(10);}catch{}
  }
  document.addEventListener('click',e=>playTapFeedback(e.target),true);
  window.addEventListener('ssos-custom-apps-changed',()=>{
    if(!els.search.classList.contains('hidden'))renderSearch(els.searchInput.value);
  });
  document.addEventListener('click',e=>{
    const appBtn=e.target.closest('[data-app]');if(appBtn){openApp(appBtn.dataset.app);return;}
    const customResult=e.target.closest('[data-search-custom-app]');if(customResult){window.SSOSPersonalization?.openCustomApp?.(customResult.dataset.searchCustomApp);return;}
    const result=e.target.closest('[data-search-app]');if(result){openApp(result.dataset.searchApp);return;}
    const toggle=e.target.closest('[data-toggle]');if(toggle){const key=toggle.dataset.toggle;persist(key,!state[key]);syncControl();return;}
    const wall=e.target.closest('[data-wall]');if(wall){setWallpaper(wall.dataset.wall);return;}
    const setLang=e.target.closest('[data-set-language]');if(setLang){state.language=setLang.dataset.setLanguage;persist('language',state.language);applyShellLanguage();openApp(activeAppId || 'settings');showToast(localize('Sprache geändert'));return;}
    const projectDemo=e.target.closest('[data-load-project-demo]');if(projectDemo){const id=projectDemo.dataset.loadProjectDemo;const mount=$(`#projectDemoMount-${id}`,els.appContent);if(mount){mount.innerHTML=projectFrameMarkup(id);projectDemo.disabled=true;}return;}
    const copyCode=e.target.closest('[data-copy-code]');if(copyCode){const code=copyCode.dataset.copyCode;if(navigator.clipboard?.writeText){navigator.clipboard.writeText(code).then(()=>showToast(localize('HTML-Code kopiert'))).catch(()=>showToast(localize('Kopieren nicht verfügbar')));}else{showToast(localize('Kopieren nicht verfügbar'));}return;}
    const frame=e.target.closest('[data-load-frame]');if(frame){openFrame(frame.dataset.loadFrame);return;}
    const closeFrame=e.target.closest('[data-close-frame]');
    if(closeFrame){
      const kind=closeFrame.dataset.closeFrame;
      const reset={
        social:'<div class="embed-placeholder"><span>📲</span><b>Instagram- und TikTok-Galerie</b><small>Externe Feeds werden erst nach deiner Auswahl geladen.</small><button class="app-button" type="button" data-load-frame="social">Instagram-Galerie in dieser App laden</button><button class="app-button secondary" type="button" data-load-frame="tiktok">TikTok-Seite in dieser App laden</button></div>',
        site:'<div class="embed-placeholder"><span>🌐</span><b>Fan-Webseite innerhalb des OS</b><small>Die Originalseite wird erst geladen, wenn du die Einbettung auswählst.</small><button class="app-button" type="button" data-load-frame="site">Originalseite hier laden</button></div>',
        tiktok:'<div class="embed-placeholder"><span>🎵</span><b>TikTok-Profil</b><small>Originalprofil in dieser App laden.</small><button class="app-button" type="button" data-load-frame="tiktok">TikTok hier laden</button></div>',
        shop:'<div class="embed-placeholder"><span>🛍️</span><b>Original-Shop in dieser App laden</b><small>Der Shop kann Einbettungen durch den Wix-/Spreadshirt-Anbieter blockieren.</small><button class="app-button" type="button" data-load-frame="shop">Shop hier laden</button></div>',
        imageFeed:'<div class="embed-placeholder"><span>📸</span><b>Originale Bildergalerie</b><small>Die Wix-/Instagram-Galerie wird nur auf ausdrückliche Auswahl geladen.</small><button class="app-button" type="button" data-load-frame="imageFeed">Galerie laden</button></div>'
      };
      const selector={social:'#socialEmbed',tiktok:'#tiktokEmbed',site:'#siteEmbed',shop:'#shopEmbed',projects:'#projectsEmbed',about:'#pageEmbed',websiteinfo:'#pageEmbed',fanapp:'#pageEmbed',imageFeed:'#imageFeedEmbed'}[kind];
      const shell=selector?$(selector):null;if(shell){shell.innerHTML=reset[kind]||'<div class="embed-placeholder"><span>🌐</span><b>Originalseite erneut laden</b><small>Die externe Seite wird erst nach Auswahl geladen.</small><button class="app-button" type="button" data-load-frame="'+kind+'">Originalseite hier laden</button></div>';}return;
    }
    const actionLink=e.target.closest('a[href="#control"],a[href="#theme"],a[href="#lock"]');
    if(actionLink){e.preventDefault();if(actionLink.hash==='#control')openControl();if(actionLink.hash==='#theme')toggleTheme();if(actionLink.hash==='#lock')els.lock.classList.remove('hidden');return;}
  });
  $('#heroStudio').addEventListener('click',()=>openApp('studio'));
  $('#openProfile').addEventListener('click',()=>openApp('cloud'));
  $('#showAllApps').addEventListener('click',openSearch);
  $('#openCloud').addEventListener('click',()=>openApp('projects'));
  $('#schleimVpn')?.addEventListener('click',async()=>{
    try{
      if(!globalThis.browser?.runtime?.sendNativeMessage) throw new Error('native messaging unavailable');
      const response=await browser.runtime.sendNativeMessage('browser',{action:'vpn.open'});
      if(!response?.ok) throw new Error(response?.error||'native action failed');
    }catch(_){
      const runtime=globalThis.browser?.runtime||globalThis.chrome?.runtime;
      const addonId=runtime?.getManifest?.()?.browser_specific_settings?.gecko?.id;
      if(addonId==='schleim-os-firefox@schneckeschneck.de'){
        alert('Die Schleim-VPN-Steuerung ist in diesem nativen Firefox-Fork noch nicht integriert.');
      }else{
        alert('Schleim VPN kann direkt in der Android-App im Browser-Menü geöffnet werden. Diese Extension kann den Android-VPN-Dienst nicht selbst starten.');
      }
    }
  });

  document.addEventListener('keydown',e=>{
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openSearch();}
    if(e.key==='Escape'){if(!els.lock.classList.contains('hidden'))els.lock.classList.add('hidden');else if(!els.search.classList.contains('hidden'))els.search.classList.add('hidden');else if(!els.panel.classList.contains('hidden'))els.panel.classList.add('hidden');else if(!els.app.classList.contains('hidden'))goHome();}
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='l'){e.preventDefault();els.lock.classList.remove('hidden');}
  });
  document.addEventListener('click',e=>{
    if(e.target.closest('[data-expand-legal]')){$$('.legal-section').forEach(d=>d.open=true);}
    if(e.target.closest('#resetSettings'))resetSettings();
  });
  document.addEventListener('change',e=>{
    if(e.target && e.target.id==='legalDocumentSelect'){
      selectedLegalDocument=['imprint','privacy','agbs'].includes(e.target.value)?e.target.value:'imprint';
      const mount=$('#legalDocumentMount',els.appContent);
      if(mount)mount.innerHTML=renderLegalDocument(selectedLegalDocument);
      els.appContent.scrollTop=0;
    }
  });

  // Pull down from the top edge to open the quick settings; swipe up to dismiss.
  let gestureStart=null;
  els.screen.addEventListener('pointerdown',e=>{
    if(e.pointerType==='mouse'&&e.button!==0)return;
    const rect=els.screen.getBoundingClientRect();
    gestureStart={y:e.clientY,x:e.clientX,fromTop:e.clientY-rect.top<82,fromPanel:!els.panel.classList.contains('hidden')};
  },{passive:true});
  window.addEventListener('pointerup',e=>{
    if(!gestureStart)return;
    const dy=e.clientY-gestureStart.y,dx=e.clientX-gestureStart.x;
    if(Math.abs(dx)<90){
      if(gestureStart.fromTop&&dy>48){openControl();}
      else if(gestureStart.fromPanel&&dy<-48){els.panel.classList.add('hidden');}
    }
    gestureStart=null;
  },{passive:true});
  window.addEventListener('pointercancel',()=>{gestureStart=null;},{passive:true});


  // The hosted Schleim Cloud portal never receives the GitHub token. The extension
  // proxies a small, path-restricted set of repository operations to its iframe.
  const CLOUD_PORTAL_ORIGIN='https://schnecke2007.github.io';
  window.addEventListener('message',async event=>{
    if(event.origin!==CLOUD_PORTAL_ORIGIN||!event.source)return;
    const frame=[...document.querySelectorAll('iframe')].find(item=>{
      try{return item.contentWindow===event.source&&new URL(item.src).origin===CLOUD_PORTAL_ORIGIN&&new URL(item.src).pathname.includes('/Schleim-OS-Das-offizielle-Browser-Betriebssystem-von-Schnecke-Schneck/cloud/');}
      catch{return false;}
    });
    const message=event.data;
    if(!frame||message?.channel!=='SSOS_CLOUD_PORTAL'||typeof message.requestId!=='string')return;
    const respond=(ok,result)=>event.source.postMessage({channel:'SSOS_CLOUD_PORTAL_RESPONSE',requestId:message.requestId,ok,...(ok?{result}:{error:String(result?.message||result||'Cloud-Anfrage fehlgeschlagen.')})},CLOUD_PORTAL_ORIGIN);
    try{
      const account=window.SSOSCloudAccount;
      if(!account)throw new Error('Schleim-Konto wird noch geladen. Bitte erneut versuchen.');
      let result;
      switch(message.action){
        case 'state':
          result={state:account.getState(),account:account.getAccount()};
          break;
        case 'open-account':
          openApp('cloud');
          account.mount();
          document.querySelector('[data-ssos-cloud-account]')?.scrollIntoView({behavior:'smooth',block:'center'});
          result={opened:true};
          break;
        case 'open-media':
          openApp('images');
          result={opened:true};
          break;
        case 'overview':
          result=await account.getPortalOverview();
          break;
        case 'list-files':
          result=await account.listPortalFiles();
          break;
        case 'download-file':
          result=await account.downloadPortalBlob(message.sha);
          break;
        case 'upload-file':
          result=await account.uploadPortalFile(message.name,message.contentBase64);
          break;
        case 'delete-file':
          result=await account.deletePortalFile(message.name,message.sha);
          break;
        default:
          throw new Error('Nicht unterstützte Cloud-Anfrage.');
      }
      respond(true,result);
    }catch(error){respond(false,error);}
  });

  applySettings();updateClock();setInterval(updateClock,15000);
  const requestedApp = new URLSearchParams(window.location.search).get('openApp');
  if (requestedApp && APPS.some(app => app.id === requestedApp)) {
    setTimeout(() => openApp(requestedApp), 450);
  }
})();
