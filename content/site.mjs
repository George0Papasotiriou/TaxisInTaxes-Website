// Every word on the site. Sentences that come from the client's old pages are read from old.json by path and position, so they
// stay exactly as written, except for the corrections listed in FIX (each one is reported in CONTENT-CHANGES.md).
import fs from 'node:fs';
export const OLD = JSON.parse(fs.readFileSync(new URL('./old.json', import.meta.url), 'utf8'));
export const LANGS = ['el', 'en', 'fr'];
export const SITE = 'https://taxisintaxes.gr';
export const FIRM = { name: 'Taxis in Taxes', tel: '+302105313383', telShow: '+30 210 531 3383', tel2: '+302102203174', tel2Show: '+30 210 220 3174', email: 'taxisintaxes@protonmail.com', street: 'Δωδεκανήσου 104', zip: '12134', since: 2002,
  map: 'https://www.google.com/maps/search/?api=1&query=Dodekanisou%20104%2C%20Peristeri%20121%2034%2C%20Greece' };

export const PATHS = {
  home: { el: '/', en: '/english/', fr: '/francais/' },
  individuals: { el: '/για-ιδιωτες/', en: '/english/individuals/', fr: '/francais/particuliers/' },
  businesses: { el: '/για-επιχειρήσεις/', en: '/english/businesses/', fr: '/francais/entreprises/' },
  legal: { el: '/νομική-υποστήριξη/', en: '/english/legal-support/', fr: '/francais/assistance-juridique/' },
  programmes: { el: '/προγράμματα/', en: '/english/subsidised-programmes/', fr: '/francais/programmes-subventionnes/' },
  about: { el: '/about-us/', en: '/english/about-us/', fr: '/francais/a-propos/' },
  contact: { el: '/contact/', en: '/english/contact/', fr: '/francais/contact/' },
  privacy: { el: '/privacy/', en: '/english/privacy/', fr: '/francais/confidentialite/' }, // new
};

// [language, old text, new text, why]
export const FIX = [
  ['el', 'Σχεδιασμό εξατομικευμένου οικονομικού πλάνου πάνω στις ανάγκες σας', 'Σχεδιασμός εξατομικευμένου οικονομικού πλάνου πάνω στις ανάγκες σας', 'case of the noun, to match the other lines'],
  ['el', 'Έλεγχο δαπανών και φορολογικών εργασιών', 'Έλεγχος δαπανών και φορολογικών εργασιών', 'case of the noun, to match the other lines'],
  ['el', 'Οργάνωση προϋπολογισμού και παρακολούθηση αυτού Κοστολόγηση', 'Οργάνωση προϋπολογισμού και παρακολούθηση αυτού, κοστολόγηση', 'two services had run together'],
  ['el', 'Σύνταξη και υποβολή της δήλωσης εισοδήματος (Ε1- Ε2) στο Taxisnet', 'Σύνταξη και υποβολή της δήλωσης εισοδήματος (Ε1, Ε2) στο Taxisnet', 'spacing'],
  ['el', 'Ίδρυση / Διακοπή/ Μεταβολή εργασιών', 'Ίδρυση, διακοπή και μεταβολή εργασιών', 'spacing and capitals'],
  ['el', 'e – Παράβολα', 'e-Παράβολα', 'spacing'], ['el', 'e – Ακινησία οχημάτων', 'e-Ακινησία οχημάτων', 'spacing'],
  ['el', 'για την ένταξη των πελατών της σε προγράμματα χρηματοδότησης (επιδότησης), μέσω των Προγραμμάτων του ΕΣΠΑ', 'για την ένταξη των πελατών μας σε προγράμματα χρηματοδότησης (επιδότησης), μέσω των Προγραμμάτων του ΕΣΠΑ', '"her clients" read as someone else\'s; now "our clients"'],
  ['el', 'για την ένταξη των πελατών της σε προγράμματα χρηματοδότησης (επιδότησης), μέσω των Προγραμμάτων της Δ.Υ.ΠΑ (ΠΡΩΗΝ ΟΑΕΔ)', 'για την ένταξη των πελατών μας σε προγράμματα χρηματοδότησης (επιδότησης), μέσω των Προγραμμάτων της Δ.ΥΠ.Α. (πρώην ΟΑΕΔ)', 'the same, and the usual spelling of the abbreviation'],
  ['el', 'Προγράμματα Δ.Υ.Π.Α (ΠΡΩΗΝ ΟΑΕΔ)', 'Προγράμματα Δ.ΥΠ.Α. (πρώην ΟΑΕΔ)', 'capitals and the usual spelling of the abbreviation'],
  ['el', 'Όλα για την επιχείρηση σου', 'Όλα για την επιχείρησή σας', 'missing accent, and the polite plural used everywhere else'],
  ['el', 'Στηρίζουμε τον ιδιωτικό τομέα', 'Στηρίζουμε τους ιδιώτες', '"private sector" means companies; the page is about private people, as the English version says'],
  ['fr', 'taxisintaxes@protonmail.com, du lundi au vendredi de 09h00 à 19h00', 'taxisintaxes@protonmail.com, du lundi au vendredi de 9 h à 19 h', 'usual French time format'],
];
const fix = (l, t) => FIX.filter((f) => f[0] === l).reduce((s, f) => s.replace(f[1], f[2]), t);
const old = (page, l, tag) => OLD[PATHS[page][l]].blocks.filter((b) => b[0] === tag).map((b) => fix(l, b[1]));
const li = (page, l) => old(page, l, 'li'), ps = (page, l) => old(page, l, 'p'), h2 = (page, l) => old(page, l, 'h2');

// Services, grouped. The numbers are positions in the client's own list; every one of the 60 appears exactly once.
const G = {
  individuals: [
    [[0, 5, 7, 9, 8], { el: 'Δηλώσεις και εφορία', en: 'Tax returns and the tax office', fr: 'Déclarations et administration fiscale' }],
    [[1, 3, 4, 10], { el: 'Ακίνητα και ενοίκια', en: 'Property and rent', fr: 'Immobilier et loyers' }],
    [[2, 6], { el: 'ΑΦΜ και κωδικοί', en: 'Tax number and access codes', fr: 'Numéro fiscal et codes d’accès' }],
    [[11, 14, 12, 13], { el: 'Επιδόματα και παροχές', en: 'Benefits', fr: 'Allocations et aides' }],
    [[15, 16, 17, 18, 19], { el: 'Έγγραφα και ψηφιακές υπηρεσίες', en: 'Documents and online services', fr: 'Documents et services en ligne' }],
  ],
  businesses: [
    [[0, 1, 3, 16, 17, 18, 9], { el: 'Λογιστήριο και βιβλία', en: 'Accounting department and books', fr: 'Service comptable et tenue des livres' }],
    [[22, 20, 21, 14, 10, 5], { el: 'Φόροι, δηλώσεις, έλεγχοι', en: 'Taxes, returns and audits', fr: 'Impôts, déclarations et contrôles' }],
    [[27, 6], { el: 'Προσωπικό', en: 'Staff', fr: 'Personnel' }],
    [[7, 12, 8, 13, 33], { el: 'Ίδρυση και αλλαγές εταιρείας', en: 'Setting up and changing a company', fr: 'Création et évolution de société' }],
    [[19, 24, 25, 26, 30, 15], { el: 'Ισολογισμοί και καταστάσεις', en: 'Balance sheets and statements', fr: 'Bilans et états financiers' }],
    [[11, 28, 4, 29, 23], { el: 'Προϋπολογισμός, κόστος, ταμείο', en: 'Budget, costs and cash', fr: 'Budget, coûts et trésorerie' }],
    [[2, 35, 31, 32, 34, 36, 37, 38, 39], { el: 'Σχέδια, αποτιμήσεις, μελέτες', en: 'Plans, valuations and studies', fr: 'Projets, évaluations et études' }],
  ],
};
// Words people type that the official names don't contain. They only help the search box find a line; they are never shown.
const HINT = {
  individuals: ['εφορία φόρος εισόδημα μισθός φορολογική εκκαθαριστικό επιστροφή φόρου συνταξιούχος μισθωτός δήλωση refund tax return salary income impot revenus declaration', 'ενφια σπίτι ακίνητο οικόπεδο διαμέρισμα κληρονομιά γονική παροχή δωρεά αγορά σπιτιού enfia property tax house flat land property inheritance maison appartement terrain heritage', 'αφμ ξένος αλλοδαπός πρώτη φορά foreigner tax number afm vat etranger numero fiscal', 'ενοίκιο ενοικιαστήριο νοικιάζω μίσθωση σπίτι rent lease landlord tenant loyer bail location proprietaire', 'airbnb booking ενοίκιο νοικιάζω διαμέρισμα σπίτι rent flat apartment loue louer appartement τουρίστες διακοπές holiday let short term vacances saisonniere', 'λάθος διόρθωση παλιά εκπρόθεσμη ξέχασα mistake late correct old erreur retard corriger', 'κωδικοί taxisnet κλειδάριθμος σύνδεση password login codes mot de passe', 'τεκμήρια αυτοκίνητο σκάφος εισόδημα deemed income car presumed train de vie', 'κατάσχεση τράπεζα λογαριασμός χρέη χρέος seizure bank debt saisie banque dettes', 'δόσεις χρωστάω χρέη χρέος οφειλές ρύθμιση εφορία εφκα debt instalments owe dettes echelonnement', 'ενοίκιο φόρος ακίνητα μείωση lower rental tax reduire loyers', 'επίδομα παιδί α21 οπεκα ενοίκιο θέρμανση benefits child allowance enfant aide', 'διακοπές voucher τουρισμός holiday vacances', 'ρεύμα δεη κοτ λογαριασμός electricity bill facture electricite', 'ανεργία άνεργος απόλυση δυπα οαεδ unemployed lost job chomage', 'παράβολο τέλη διαβατήριο fee fees frais timbre', 'αυτοκίνητο πινακίδες ακινησία τέλη κυκλοφορίας car plates vehicle voiture plaques', 'gov.gr ποινικό μητρώο υπεύθυνη δήλωση εξουσιοδότηση online αυθεντικοποίηση', 'εφκα εισφορές ένσημα σύνταξη ασφάλιση ασφαλιστικά pension insurance social security retraite', 'πιστοποιητικό γέννηση γάμος θάνατος ληξιαρχείο birth marriage death certificate naissance mariage deces'],
  businesses: ['λογιστής λογιστήριο accountant bookkeeping comptable', 'λογιστής μηνιαία accountant monthly comptable suivi', 'πλάνο σχέδιο plan', 'βιβλία τιμολόγια έσοδα έξοδα mydata books invoices livres factures', 'κόστος παραγωγή προϊόν cost product cout', 'χρέη χρωστάω δόσεις οφειλές ρύθμιση εφορία debt instalments dettes', 'υπάλληλος εργαζόμενος προσλάβω πρόσληψη απόλυση σύμβαση employee hire contract employe embauche contrat', 'γεμη άνοιγμα ανοίξω ξεκινάω εταιρεία ικε επε αε ίδρυση επενδυτής ξένος open start new company foreign investor ouvrir creer societe nouvelle investisseur etranger', 'έδρα κύπρος βουλγαρία γραμματεία cyprus bulgaria seat chypre bulgarie siege', 'δημόσιο γεμη φορολογική ενημερότητα εφορία γραφειοκρατία εξουσιοδότηση public paperwork authorities administrations', 'έλεγχος εφορία audit inspection controle fiscal', 'προϋπολογισμός budget report rapport', 'ανοίξω άνοιγμα ξεκινάω επιχείρηση μαγαζί κατάστημα καφέ καφετέρια εστιατόριο κομμωτήριο eshop καδ start business shop cafe restaurant commerce magasin έναρξη επάγγελμα μπλοκάκι ατομική ελεύθερος επαγγελματίας κλείσιμο freelancer sole trader open close auto entrepreneur ouvrir fermer', 'μετατροπή συγχώνευση merger conversion fusion', 'έξοδα δαπάνες expenses depenses', 'διεθνή πρότυπα ifrs ias standards normes', 'νέο λογιστήριο new department nouveau', 'διαδικασίες procedures', 'επίβλεψη supervision', 'ισολογισμός υπογραφή λογιστή balance sheet bilan', 'εταιρική δήλωση φόρος εισοδήματος corporate tax impot societes', 'δήλωση φόρου tax return', 'φπα vat tva intrastat ευρωπαϊκή ένωση', 'ταμείο ρευστότητα cash flow tresorerie', 'καταστάσεις statements etats', 'κατάσταση εταιρείας position situation', 'ανάλυση analysis analyse', 'μισθοδοσία εργάνη απδ εισφορές μισθοί ένσημα εργαζόμενοι πρόσληψη προσλάβω υπάλληλος payroll salaries wages hire employee staff paie salaires embaucher employe', 'προϋπολογισμός budget κόστος', 'ταμείο μήνας cash monthly mensuel', 'αναφορές reports rapports', 'business plan επιχειρηματικό σχέδιο δάνειο loan pret', 'αξία πώληση εταιρείας value sell valeur vendre', 'εξαγορά αγορά εταιρείας buy company merger acheter', 'έλεγχος πριν την αγορά due diligence', 'σχεδιασμός planning', 'κίνδυνοι risk risques', 'βιωσιμότητα viability viabilite', 'αναδιάρθρωση χρέη restructuring dettes', 'σκοπιμότητα feasibility faisabilite'],
};
export const services = (page, l) => { const L = li(page, l); return G[page].map(([ids, name]) => ({ name: name[l], items: ids.map((i) => ({ id: `${page[0]}${i}`, text: L[i], hint: HINT[page][i] })) })); };
{ // the grouping must hold each line once
  for (const p of ['individuals', 'businesses']) { const n = G[p].flatMap((g) => g[0]); for (const l of LANGS) if (new Set(n).size !== n.length || n.length !== li(p, l).length) throw new Error(`services ${p} ${l}`); if (HINT[p].length !== n.length) throw new Error('hints ' + p + HINT[p].length); }
}
// Three lines that only stood on the old home page
const homeOnly = (l) => li('home', l).slice(6);
export const extra = (l) => [[5, 'x5', 'εταιρεία εξωτερικό ελλάδα ίδρυση επενδυτής επένδυση ξένος company abroad start open foreign investor invest societe etranger investisseur investir ouvrir'], [6, 'x6', 'τράπεζα λογαριασμός άνοιγμα bank account open banque compte'], [7, 'x7', 'έλεγχος εφορία audit controle fiscal']].map(([i, id, hint]) => ({ id, text: homeOnly(l)[i], hint }));

// the programmes page as one line of the search
export const funded = (l) => ({ id: 'x8', text: { el: 'Επιδοτούμενα προγράμματα (ΕΣΠΑ, ΔΥΠΑ)', en: 'Subsidised programmes (ESPA, DYPA)', fr: 'Programmes subventionnés (ESPA, DYPA)' }[l], hint: 'εσπα επιδότηση επιχορήγηση χρηματοδότηση αναπτυξιακός νόμος οαεδ δυπα espa grant funding subsidy subsidies subvention aide financement' });

const T = (el, en, fr) => ({ el, en, fr });
export const UI = {
  seek: T('Ψάχνετε λογιστή στην Αθήνα; Θα μας βρείτε στο Περιστέρι.', 'Looking for an accountant in Athens? You’ll find us in Peristeri.', 'Vous cherchez un comptable à Athènes ? Nous sommes à Peristeri.'),
  tagline: T('Λογιστικό φοροτεχνικό γραφείο', 'Accounting and tax office', 'Cabinet comptable et fiscal'),
  skip: T('Μετάβαση στο περιεχόμενο', 'Skip to the content', 'Aller au contenu'),
  menu: T('Μενού', 'Menu', 'Menu'), close: T('Κλείσιμο', 'Close', 'Fermer'), language: T('Γλώσσα', 'Language', 'Langue'), mainNav: T('Κύριο μενού', 'Main menu', 'Menu principal'), footNav: T('Μενού υποσέλιδου', 'Footer menu', 'Menu de pied de page'), crumbs: T('Βρίσκεστε εδώ', 'You are here', 'Vous êtes ici'),
  nav: { home: T('Αρχική', 'Home', 'Accueil'), individuals: T('Για ιδιώτες', 'For individuals', 'Particuliers'), businesses: T('Για επιχειρήσεις', 'For businesses', 'Entreprises'), legal: T('Νομική υποστήριξη', 'Legal support', 'Assistance juridique'), programmes: T('Επιδοτούμενα προγράμματα', 'Subsidised programmes', 'Programmes subventionnés'), about: T('Σχετικά με εμάς', 'About us', 'À propos'), contact: T('Επικοινωνία', 'Contact', 'Contact'), privacy: T('Απόρρητο', 'Privacy', 'Confidentialité') },
  call: T('Καλέστε μας', 'Call us', 'Appelez-nous'), write: T('Στείλτε email', 'Email us', 'Écrivez-nous'), more: T('Περισσότερα', 'More', 'En savoir plus'),
  hours: T('Δευτέρα – Παρασκευή, 09:00-19:00', 'Monday – Friday, 09:00-19:00', 'Du lundi au vendredi, 9 h - 19 h'),
  directions: T('Οδηγίες στο Google Maps', 'Directions on Google Maps', 'Itinéraire sur Google Maps'), newTab: T('ανοίγει σε νέα καρτέλα', 'opens in a new tab', 's’ouvre dans un nouvel onglet'),
  address: T('Δωδεκανήσου 104, Περιστέρι 12134, Αθήνα', '104 Dodekanisou St, Peristeri 12134, Athens', '104 rue Dodekanisou, Peristeri 12134, Athènes'),
  mapCredit: T('Χάρτης: © συνεισφέροντες OpenStreetMap. Τα ύψη των κτιρίων είναι σχηματικά.', 'Map: © OpenStreetMap contributors. Building heights are schematic.', 'Carte : © les contributeurs d’OpenStreetMap. Les hauteurs des bâtiments sont schématiques.'),
  mapAlt: T('Τρισδιάστατος χάρτης της γειτονιάς: το γραφείο στη Δωδεκανήσου 104, ανάμεσα στην Αροανίας και τη Θηβών, κοντά στο μετρό Ανθούπολη.', 'Three-dimensional map of the neighbourhood: the office at 104 Dodekanisou St, between Aroanias St and Thivon Avenue, near Anthoupoli metro station.', 'Carte en trois dimensions du quartier : le cabinet au 104 rue Dodekanisou, entre la rue Aroanias et l’avenue Thivon, près de la station de métro Anthoupoli.'),
  metro: T('Κοντά στο μετρό Ανθούπολη', 'Near Anthoupoli metro station', 'Près du métro Anthoupoli'),
  pageMissing: T('Αυτή η σελίδα δεν υπάρχει.', 'This page doesn’t exist.', 'Cette page n’existe pas.'),
};
export const TOOL = {
  title: T('Τι χρειάζεστε;', 'What do you need?', 'De quoi avez-vous besoin ?'),
  lead: T('Γράψτε το με δικά σας λόγια, προσθέστε ό,τι σας ταιριάζει στον φάκελό σας και στείλτε μας τη λίστα.', 'Type it in your own words, add what fits to your folder, and send us the list.', 'Écrivez-le avec vos mots, ajoutez ce qui vous convient à votre dossier et envoyez-nous la liste.'),
  label: T('Αναζήτηση υπηρεσίας', 'Search for a service', 'Rechercher un service'),
  tries: T(['ενοίκιο', 'έναρξη επαγγέλματος', 'μισθοδοσία', 'χρέη'], ['rent', 'new company', 'payroll', 'debt'], ['loyer', 'nouvelle société', 'paie', 'dettes']), try: T('Δοκιμάστε:', 'Try:', 'Essayez :'),
  none: T('Δεν βρήκαμε κάτι σχετικό στη λίστα μας. Αυτό δεν σημαίνει ότι δεν το αναλαμβάνουμε: ρωτήστε μας στο', 'We found nothing like that in our list. It doesn’t mean we can’t help: ask us on', 'Nous n’avons rien trouvé de tel dans notre liste. Cela ne veut pas dire que nous ne pouvons pas vous aider : demandez-nous au'),
  found: T('{n} υπηρεσίες', '{n} services', '{n} services'), found1: T('1 υπηρεσία', '1 service', '1 service'),
  add: T('Προσθήκη στον φάκελο', 'Add to folder', 'Ajouter au dossier'), added: T('Στον φάκελο', 'In your folder', 'Dans le dossier'), remove: T('Αφαίρεση', 'Remove', 'Retirer'),
  folder: T('Ο φάκελός σας', 'Your folder', 'Votre dossier'), empty: T('Ο φάκελος είναι άδειος. Κάθε υπηρεσία που προσθέτετε γίνεται ένα φύλλο εδώ.', 'Your folder is empty. Each service you add becomes a sheet here.', 'Votre dossier est vide. Chaque service ajouté devient une feuille ici.'),
  full: T('Ο φάκελος χωράει 12 υπηρεσίες. Στείλτε μας αυτές και συνεχίζουμε στο τηλέφωνο.', 'The folder holds 12 services. Send us these and we’ll go on by phone.', 'Le dossier contient 12 services. Envoyez-nous ceux-ci et nous continuerons par téléphone.'),
  send: T('Στείλτε το με email', 'Send it by email', 'Envoyer par e-mail'), copy: T('Αντιγραφή κειμένου', 'Copy the text', 'Copier le texte'), copied: T('Αντιγράφηκε.', 'Copied.', 'Copié.'), clear: T('Άδειασμα', 'Empty it', 'Vider'), open: T('Δείτε τον φάκελο', 'See your folder', 'Voir le dossier'),
  subject: T('Ενδιαφέρομαι για υπηρεσίες', 'I’m interested in your services', 'Je m’intéresse à vos services'),
  hello: T('Γεια σας,\n\nμε ενδιαφέρουν τα εξής:', 'Hello,\n\nI’m interested in the following:', 'Bonjour,\n\nje souhaite des informations sur les services suivants :'),
  bye: T('Παρακαλώ επικοινωνήστε μαζί μου.\n\nΌνομα:\nΤηλέφωνο:', 'Please get in touch with me.\n\nName:\nPhone:', 'Merci de me contacter.\n\nNom :\nTéléphone :'),
  paste: T('Το κείμενο αντιγράφηκε. Επικολλήστε το στο email.', 'The text is copied. Paste it into the email.', 'Le texte est copié. Collez-le dans l’e-mail.'),
  note: T('Ανοίγει το δικό σας πρόγραμμα email με έτοιμο κείμενο. Τίποτα δεν στέλνεται πριν το πατήσετε εσείς. Μη γράφετε κωδικούς στο μήνυμα.', 'Opens your own email app with the text ready. Nothing is sent until you press send. Please don’t put passwords in the message.', 'Ouvre votre messagerie avec le texte prêt. Rien n’est envoyé avant que vous n’appuyiez sur envoyer. N’écrivez pas de mots de passe dans le message.'),
  one: T('{n} υπηρεσία', '{n} service', '{n} service'), many: T('{n} υπηρεσίες', '{n} services', '{n} services'),
  whoI: T('Ιδιώτες', 'Individuals', 'Particuliers'), whoB: T('Επιχειρήσεις', 'Businesses', 'Entreprises'),
};

// The headline starts with T in every language: that letter is the firm's own mark.
export const HERO = { rest: T('άξη', 'axes', 'out'), second: T('στους φόρους', 'in order', 'en ordre'), read: T('Τάξη στους φόρους', 'Taxes in order', 'Tout en ordre'),
  lead: T('Λογιστικό γραφείο στο Περιστέρι, στην Αθήνα. Από το 2002 αναλαμβάνουμε τη γραφειοκρατία ιδιωτών και επιχειρήσεων.', 'An accounting and tax office in Peristeri, Athens. Since 2002 we’ve taken care of the paperwork for individuals and businesses.', 'Un cabinet comptable et fiscal à Peristeri, Athènes. Depuis 2002, nous nous occupons des formalités des particuliers et des entreprises.'),
  cta: T('Βρείτε την υπηρεσία σας', 'Find your service', 'Trouvez votre service') };

export const home = (l) => { const p = ps('home', l); return {
  name: T('«Τάξις» θα πει τάξη', '“Taxis” is Greek for order', '« Taxis » veut dire ordre en grec')[l],
  nameText: T('Το κάθε χαρτί στη θέση του, την ώρα που πρέπει. Αυτό φέρνουμε στα φορολογικά σας.', 'Every paper in its place, at the right time. That’s what we bring to your taxes.', 'Chaque papier à sa place, au bon moment. C’est ce que nous apportons à votre fiscalité.')[l],
  about: p.slice(0, 2), aboutContact: p[2], servicesTitle: T('Οι υπηρεσίες μας', 'Our services', 'Nos services')[l],
  ind: { title: UI.nav.individuals[l], lead: p[3], items: li('home', l).slice(0, 6) }, bus: { title: UI.nav.businesses[l], lead: p[4], items: homeOnly(l) },
  abroad: { title: T('Επενδύετε στην Ελλάδα;', 'Investing in Greece?', 'Vous investissez en Grèce ?')[l], text: ps('about', l)[aboutAt(l)[0]], more: UI.nav.about[l], langs: ps('about', l)[aboutAt(l)[1]] },
}; };
function aboutAt(l) { const p = ps('about', l); return [p.findIndex((t) => /Για πελάτες από το εξωτερικό|For clients from abroad|Pour nos clients étrangers/.test(t)), p.findIndex((t) => /στα ελληνικά και στα αγγλικά|in Greek and English|en grec et en anglais/.test(t))]; }

export const inner = {
  individuals: (l) => ({ h1: old('individuals', l, 'h1')[0], sub: h2('individuals', l)[0], lead: ps('individuals', l)[0], groups: services('individuals', l) }),
  businesses: (l) => ({ h1: old('businesses', l, 'h1')[0], sub: h2('businesses', l)[0], lead: ps('businesses', l)[0], groups: services('businesses', l) }),
  legal: (l) => { const p = ps('legal', l), h = h2('legal', l); return { h1: old('legal', l, 'h1')[0], sub: h[0], lead: p[0], second: h[1], text: p[1], intro: p[2], items: li('legal', l) }; },
  programmes: (l) => { const p = ps('programmes', l), h = h2('programmes', l); return { h1: old('programmes', l, 'h1')[0], sub: h[0], text: p, second: h[1], items: li('programmes', l), link1: 'https://www.espa.gr/en/Pages/default.aspx', link2: 'https://www.dypa.gov.gr/proghrammata-anoikhta' }; },
  about: (l) => { const p = ps('about', l), h = h2('about', l); return { h1: old('about', l, 'h1')[0], sub: h[0], who: p.slice(0, 4), second: h[1], goals: p.slice(4) }; },
  contact: (l) => ({ h1: h2('contact', l)[0], lead: ps('contact', l)[0], where: old('contact', l, 'h4')[0], phone: old('contact', l, 'h4')[1], info: old('contact', l, 'h4')[2], person: T('Παπακοσμάς Χάρης', 'Haris Papakosmas', 'Haris Papakosmas')[l], kind: T('Λογιστικό γραφείο, σύμβουλοι επιχειρήσεων', 'Accounting office, business consultants', 'Cabinet comptable, conseil aux entreprises')[l] }),
  privacy: (l) => ({ h1: T('Απόρρητο', 'Privacy', 'Confidentialité')[l], lead: T('Τι κάνει και τι δεν κάνει αυτός ο ιστότοπος με τα στοιχεία σας.', 'What this website does and doesn’t do with your details.', 'Ce que ce site fait, et ne fait pas, de vos données.')[l],
    parts: T([['Ο ιστότοπος', 'Δεν χρησιμοποιεί cookies, δεν μετράει επισκέπτες και δεν φορτώνει τίποτα από άλλες εταιρείες. Οι γραμματοσειρές, τα γραφικά και ο χάρτης βρίσκονται στον ίδιο διακομιστή.'], ['Ο φάκελός σας', 'Οι υπηρεσίες που προσθέτετε στον φάκελο μένουν στη συσκευή σας και σβήνονται όταν κλείσετε την καρτέλα. Δεν τις βλέπουμε, εκτός αν μας τις στείλετε εσείς με email.'], ['Όταν επικοινωνείτε μαζί μας', 'Αν μας καλέσετε ή μας γράψετε, λαμβάνουμε όσα μας πείτε εσείς. Για οτιδήποτε αφορά τα στοιχεία σας, επικοινωνήστε με το γραφείο.'], ['Σύνδεσμοι', 'Οι σύνδεσμοι προς το Google Maps, το ΕΣΠΑ και τη Δ.ΥΠ.Α. ανοίγουν άλλους ιστότοπους, με δικούς τους όρους.']],
      [['The website', 'It uses no cookies, doesn’t count visitors and loads nothing from other companies. The fonts, graphics and map are on the same server.'], ['Your folder', 'The services you add to the folder stay on your device and are deleted when you close the tab. We don’t see them unless you email them to us.'], ['When you contact us', 'If you call or write, we receive what you tell us. For anything about your details, contact the office.'], ['Links', 'Links to Google Maps, ESPA and DYPA open other websites, with their own terms.']],
      [['Le site', 'Il n’utilise pas de cookies, ne compte pas les visiteurs et ne charge rien d’autres entreprises. Les polices, les graphismes et la carte se trouvent sur le même serveur.'], ['Votre dossier', 'Les services ajoutés au dossier restent sur votre appareil et sont effacés à la fermeture de l’onglet. Nous ne les voyons pas, sauf si vous nous les envoyez par e-mail.'], ['Quand vous nous contactez', 'Si vous appelez ou écrivez, nous recevons ce que vous nous dites. Pour toute question sur vos données, contactez le cabinet.'], ['Liens', 'Les liens vers Google Maps, l’ESPA et la DYPA ouvrent d’autres sites, avec leurs propres conditions.']])[l] }),
};
export const META = {
  home: T(['Λογιστής στο Περιστέρι, Αθήνα | Λογιστικό γραφείο Taxis in Taxes', OLD_DESC()], ['Accountant in Athens, Greece | Taxis in Taxes accounting office', 'Accounting and tax office in Peristeri, Athens, since 2002. Tax returns, bookkeeping, company formation, support for foreign investors. Tel. +30 210 531 3383.'], ['Comptable à Athènes, Grèce | Cabinet fiscal Taxis in Taxes', 'Cabinet comptable et fiscal à Peristeri, Athènes, depuis 2002. Déclarations, comptabilité, création de société, investisseurs étrangers. Tél. +30 210 531 3383.']),
  individuals: T(['Φορολογική δήλωση Ε1, Ε9 για ιδιώτες, Αθήνα | Taxis in Taxes', 'Φορολογική δήλωση Ε1, Ε9, ΑΦΜ και κωδικοί Taxisnet, μισθωτήρια, Airbnb, ρυθμίσεις οφειλών, επιδόματα. Λογιστικό γραφείο στο Περιστέρι, Αθήνα.'], ['Greek tax returns for individuals, Athens | Taxis in Taxes', 'Income tax returns (E1), property (E9), Greek tax number (AFM), leases, short-term rentals, payment plans and benefits. Accounting office in Athens.'], ['Déclarations fiscales en Grèce, particuliers | Taxis in Taxes', 'Déclarations de revenus (E1) et de biens (E9), numéro fiscal grec (AFM), baux, locations de courte durée, échéanciers. Cabinet comptable à Athènes.']),
  businesses: T(['Λογιστικές υπηρεσίες για επιχειρήσεις, Αθήνα | Taxis in Taxes', 'Τήρηση βιβλίων, ΦΠΑ, μισθοδοσία, ίδρυση εταιρείας, ισολογισμοί, έλεγχοι και επιχειρηματικά σχέδια από ένα λογιστικό γραφείο στο Περιστέρι, Αθήνα.'], ['Accounting services for businesses, Athens | Taxis in Taxes', 'Bookkeeping, VAT, payroll, company formation, balance sheets, tax audits and business plans from one accounting office in Athens.'], ['Comptabilité d’entreprise à Athènes | Taxis in Taxes', 'Comptabilité, TVA, paie, création de société, bilans, contrôles fiscaux et business plans auprès d’un seul cabinet comptable à Athènes.']),
  legal: T(['Νομική υποστήριξη επιχειρήσεων, Αθήνα | Taxis in Taxes', 'Νομική υποστήριξη σε συνεργασία με δικηγορικό γραφείο της Αθήνας, και εξωτερικές λογιστικές εργασίες για την εταιρεία σας.'], ['Legal support for businesses, Athens | Taxis in Taxes', 'Legal support with a partner law firm in Athens, and external accounting tasks for your company.'], ['Assistance juridique d’entreprise à Athènes | Taxis in Taxes', 'Assistance juridique avec un cabinet d’avocats partenaire à Athènes, et démarches comptables externes pour votre société.']),
  programmes: T(['Επιδοτούμενα προγράμματα ΕΣΠΑ και ΔΥΠΑ | Taxis in Taxes', 'Ενημέρωση, αιτήσεις και υποστήριξη για προγράμματα ΕΣΠΑ, Αναπτυξιακού Νόμου και Δ.ΥΠ.Α. (πρώην ΟΑΕΔ).'], ['Subsidised programmes (ESPA, DYPA) | Taxis in Taxes', 'Information, applications and support for ESPA, National Development Law and DYPA (formerly OAED) programmes.'], ['Programmes subventionnés (ESPA, DYPA) | Taxis in Taxes', 'Information, demandes et accompagnement pour les programmes ESPA, de la loi sur le développement et de la DYPA (anciennement OAED).']),
  about: T(['Λογιστικό γραφείο στο Περιστέρι από το 2002 | Taxis in Taxes', 'Ποιοι είμαστε και τι θέλουμε για κάθε πελάτη: λογιστικό γραφείο στο Περιστέρι από το 2002, για ιδιώτες, επιχειρήσεις και επενδυτές.'], ['Accounting office in Athens since 2002 | Taxis in Taxes', 'Who we are and what we want for every client: an accounting office in Athens since 2002, for individuals, businesses and investors.'], ['Cabinet comptable à Athènes depuis 2002 | Taxis in Taxes', 'Qui nous sommes et ce que nous voulons pour chaque client : cabinet comptable à Athènes depuis 2002, pour particuliers, entreprises et investisseurs.']),
  contact: T(['Επικοινωνία: λογιστής στο Περιστέρι, Αθήνα | Taxis in Taxes', 'Λογιστικό γραφείο: Δωδεκανήσου 104, Περιστέρι 12134, Αθήνα. Τηλ. +30 210 531 3383 και +30 210 220 3174. Δευτέρα έως Παρασκευή, 09:00-19:00.'], ['Contact our accountants in Athens | Taxis in Taxes', '104 Dodekanisou St, Peristeri 12134, Athens. Tel. +30 210 531 3383 and +30 210 220 3174. Monday to Friday, 09:00-19:00.'], ['Contact : votre comptable à Athènes | Taxis in Taxes', '104 rue Dodekanisou, Peristeri 12134, Athènes. Tél. +30 210 531 3383 et +30 210 220 3174. Du lundi au vendredi, 9 h - 19 h.']),
  privacy: T(['Απόρρητο | Taxis in Taxes', 'Τι κάνει και τι δεν κάνει αυτός ο ιστότοπος με τα στοιχεία σας.'], ['Privacy | Taxis in Taxes', 'What this website does and doesn’t do with your details.'], ['Confidentialité | Taxis in Taxes', 'Ce que ce site fait, et ne fait pas, de vos données.']),
};
function OLD_DESC() { return 'Λογιστής και λογιστικό γραφείο στο Περιστέρι, Αθήνα, από το 2002. Φορολογικές δηλώσεις Ε1, Ε9, τήρηση βιβλίων, ίδρυση επιχειρήσεων, ρυθμίσεις οφειλών. Τηλ. +30 210 531 3383.'; }
