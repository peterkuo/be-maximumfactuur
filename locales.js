'use strict';

const messages = {
  nl: {
    appTitle: 'Maximumfactuur (MAF)',
    regionBadge: 'BE · 2026 RIZIV/INAMI',
    langToggleLabel: 'FR',
    lawReviewText: 'Opgelet: de wettelijke periode 2026 (01/01–31/12/2026) eindigt of is verstreken. Controleer de geïndexeerde MAF-bedragen 2027 bij het RIZIV.',
    storageRecoveryMsg: 'Opgeslagen gegevens waren onleesbaar of uit een nieuwere versie. Standaardwaarden zijn actief.',
    storageRecoverBtn: 'Opslag resetten',
    storageConflictMsg: 'Een ander tabblad heeft de lokale opslag gewijzigd. Automatisch opslaan is gepauzeerd.',
    storageRollbackFailMsg: 'Lokaal opslaan mislukte en een deel van uw gegevens kon niet worden gewist. Klik op "Opslag resetten" om opnieuw te wissen.',
    storageDismissBtn: 'Sluiten',
    ariaSwitchLang: 'Taal wisselen naar Frans',
    ariaUndo: 'Ongedaan maken',
    ariaRedo: 'Opnieuw uitvoeren',
    ariaShareApp: 'App-link delen',
    ariaHelp: 'Hulp en instellingen',
    ariaCloseHelp: 'Sluiten',
    ariaSections: 'Secties',
    ariaPresets: 'Voorbeelden',
    errorRecovery: 'Onverwachte fout. Zet de invoer terug of herlaad de pagina.',
    reset: 'Herstellen',
    tabResult: 'Resultaat',
    tabInput: 'Invoer',
    tabDetail: 'Details',
    heroLabel: 'Gezinsplafond Maximumfactuur 2026 (MAF)',
    statusBelow: 'Plafond nog niet bereikt',
    statusReachedHousehold: 'Gezinsplafond bereikt · Terugbetaling',
    statusReachedChildOnly: 'Kinderplafond <19 bereikt · Terugbetaling',
    statusInvalid: 'Invoer ongeldig of uitgesloten',
    barCapLabel: 'Gezinsplafond',
    barCopayLabel: 'MAF-remgeld',
    barRefundLabel: 'MAF-terugbetaling',
    barRemainLabel: 'Rest tot plafond',
    kpiCapLabel: 'Actief regime & plafond',
    kpiCopayLabel: 'Totaal MAF-remgeld',
    kpiRefundLabel: 'Geschatte terugbetaling',
    kpiRemainLabel: 'Rest tot gezinsplafond',
    compareTitle: 'Wettelijke berekening (ZIV-wet art. 37sexies–37vicies)',
    traceLabel: 'Actieve regel',
    rowTierLabel: 'Inkomensschijf (inkomen 2024)',
    rowBaseCapLabel: 'Basisplafond (Inkomens / Sociaal)',
    rowChronicLabel: 'Vermindering chronisch zieken',
    rowChildLabel: 'Kind <19 individueel plafond',
    rowSuppLabel: 'Uitgesloten supplementen (niet in MAF)',
    copySummary: 'Samenvatting kopiëren',
    exportCsv: 'CSV exporteren',
    printBtn: 'A4 afdrukken',
    shareBtn: 'Delen',
    shareIncludeLabel: 'Scenario meesturen',
    inputsTitle: 'Gezinsinkomen 2024, statuut & remgelden 2026',
    presetTier4: 'Gezin · Schijf 4',
    presetTier1: 'Laagste schijf 1',
    presetSocial: 'Sociale MAF + chronisch',
    presetChild: 'Kind <19 · Schijf 6',
    incomeLabel: 'Netto belastbaar gezinsinkomen 2024 (€)',
    socialScopeLabel: 'Sociale MAF (bevestigde groep, art. 37octies–37novies)',
    socialNone: 'Geen (enkel Inkomens-MAF)',
    socialAll: 'Alle gezinsleden bevestigd Sociale MAF (€ 548,55)',
    socialMixed: 'Gemengd gezin (deels BIM/VT — buiten bereik)',
    chronicStatusLabel: 'Statuut chronische aandoening in 2026?',
    noOption: 'Nee',
    yesChronicOption: 'Ja (−€ 121,90 op plafond)',
    chronicSectionTitle: 'MAF chronisch zieken: remgelden 2024 & 2025 (zelfde persoon)',
    prior2024Label: 'Persoonlijk remgeld 2024 (€ · drempel € 516,92)',
    prior2025Label: 'Persoonlijk remgeld 2025 (€ · drempel € 527,27)',
    childSectionTitle: 'Kind jonger dan 19 jaar (leeftijd op 01/01/2026)',
    hasChildLabel: 'Focuskind <19 jaar in gezin?',
    yesChildOption: 'Ja (eigen plafond € 792,35)',
    childChronicLabel: 'Kind <19 zelf chronisch ziek?',
    yesChildChronicOption: 'Ja (kindplafond € 670,45)',
    childCopaysLabel: 'MAF-remgelden van kind <19 in 2026 (€)',
    copaysSectionTitle: 'Overige MAF-remgelden & uitgesloten supplementen (2026)',
    otherCopaysLabel: 'MAF-remgelden overige gezinsleden (€)',
    supplementsLabel: 'Ereloon-/kamersupplementen & cat. D (€ · uitgesloten)',
    legalNote: 'Richtberekening voor kalenderjaar 2026 (RIZIV/INAMI). Gezin en leeftijd <19 op 01/01/2026; Inkomens-MAF gebruikt het netto belastbaar gezinsinkomen van 2024. Vanaf 01/01/2026 tellen alle psychiatrische ligdagen mee (365-dagengrens opgeheven). Uitgesloten: gemengde BIM/niet-BIM-gezinnen, meerdere kinderen <19 boven hun eigen plafond (€ 792,35 / € 670,45), bijzondere gezinssamenstellingen (art. 37decies) en historisch kindplafond verhoogde kinderbijslag.',
    undoBtn: 'Ongedaan maken',
    helpTitle: 'Hulp, officiële bronnen (BE 2026) & privacy',
    sourcesHeading: 'Officiële rechtsgrondslag 2026',
    sourcesBody: 'Gecoördineerde ZIV-wet van 14 juli 1994 (art. 37sexies–37vicies), Wet van 5 juni 2002, KB van 15 december 2013 (statuut chronische aandoening), RIZIV/INAMI omzendbrief V.I. 2025/380 – 3998/73 (Informatieblad 2026/1 p. 81: € 270,60 / € 548,55 / € 792,35 / € 1.219,00 / € 1.706,60 / € 2.194,20; chronische vermindering € 121,90; remgelddrempels € 516,92 [2024] & € 527,27 [2025]), omzendbrief 2024/160 (Sociale MAF-groep) en Programmawet 19/12/2025 art. 24 (psychiatrische opnames).',
    assumptionsHeading: 'Rekenregels & afbakening',
    assumptionsBody: 'Exacte BigInt-eurocentberekening. Statuut chronische aandoening vereist 8 opeenvolgende kwartalen over 2 volledige kalenderjaren (≥ € 387,27 [2024], € 400,20 [2025], € 411,09 [2026]) of het chronisch zorgforfait; voor zeldzame ziekten (Orphanet, 5 jaar) zijn zowel de 8-kwartalendrempel als een specialistisch attest vereist. Enterale voeding via sonde/stoma (<19), radio-isotopen en medische zuurstof tellen indicatief mee; ereloon-/kamersupplementen en cat. D tellen nooit mee.',
    saveLocalLabel: 'Invoer lokaal op dit toestel bewaren (standaard uit)',
    saveLocalBtn: 'Lokaal bewaren',
    clearSavedBtn: 'Bewaarde gegevens wissen',
    updates: 'Updates & offline',
    updateBtn: 'App bijwerken',
    browserUpdates: 'De app controleert automatisch op updates wanneer u online bent.',
    downloadOffline: 'Offline-HTML downloaden',
    downloadHelp: 'Bewaar één enkel volledig offline bruikbaar HTML-bestand.',
    fixedVersion: 'Vaste offline versie.',
    copied: 'Samenvatting gekopieerd.',
    csvDownloaded: 'CSV gedownload.',
    shareCopied: 'Link gekopieerd.',
    shareFailed: 'Kopiëren mislukt.',
    toastReset: 'Standaardwaarden hersteld.',
    toastSavedClear: 'Opgeslagen gegevens gewist.',
    toastClearFailed: 'Wissen van opslag mislukt. Probeer opnieuw.',
    toastQuotaFail: 'Lokaal bewaren mislukt (opslag vol of geblokkeerd).',
    toastSaveFailed: 'Wijziging kon niet lokaal worden opgeslagen.',
    errMixedSocial: 'Gemengde BIM/niet-BIM-gezinnen worden niet berekend: volgens ZIV-wet art. 37octies–37novies en omzendbrief 2024/160 geldt de Sociale MAF enkel voor de rechthebbende BIM-leden. Raadpleeg uw ziekenfonds.',
    errChildCopayNeedsChild: 'Schakel eerst "Focuskind <19 jaar in gezin" in voordat u remgelden voor een kind <19 invult.',
    errChildChronicNeedsChild: 'Schakel eerst "Focuskind <19 jaar in gezin" in voordat u chronische ziekte van het kind inschakelt.',
    errOutOfWindow: 'Deze rekenmodule dekt enkel kalenderjaar 2026 (01/01/2026–31/12/2026). Uitvoer is ingetrokken.',
    errCorruptStorage: 'Lokale opslag is beschadigd. Klik op "Opslag resetten" of "Bewaarde gegevens wissen".',
    errInvalidHash: 'Deel-link bevat ongeldige parameters. Pas een veld aan of druk op Herstellen.',
    errInvalidInput: 'Controleer de gemarkeerde invoervelden (gebruik komma of punt als decimaalteken, zonder negatieve bedragen).',
    author: "TaiOne klinkt als Taiwan. Als deze kleine hulpmiddelen je dag iets makkelijker maken, hoop ik dat ze Taiwan een stukje dichter bij je hart brengen.",
    shareApp: "Deel deze app"
  },
  fr: {
    appTitle: 'Maximum à facturer (MàF)',
    regionBadge: 'BE · 2026 INAMI/RIZIV',
    langToggleLabel: 'NL',
    lawReviewText: 'Attention : la période légale 2026 (01/01–31/12/2026) touche à sa fin ou est dépassée. Vérifiez les montants indexés 2027 sur le site de l’INAMI.',
    storageRecoveryMsg: 'Les données enregistrées étaient illisibles ou issues d’une version plus récente. Valeurs par défaut actives.',
    storageRecoverBtn: 'Réinitialiser le stockage',
    storageConflictMsg: 'Un autre onglet a modifié le stockage local. L’enregistrement automatique est en pause.',
    storageRollbackFailMsg: 'L’enregistrement local a échoué et une partie des données n’a pas pu être effacée. Cliquez sur « Réinitialiser le stockage » pour réessayer.',
    storageDismissBtn: 'Fermer',
    ariaSwitchLang: 'Passer en néerlandais',
    ariaUndo: 'Annuler',
    ariaRedo: 'Rétablir',
    ariaShareApp: 'Partager le lien de l’application',
    ariaHelp: 'Aide et paramètres',
    ariaCloseHelp: 'Fermer',
    ariaSections: 'Sections',
    ariaPresets: 'Exemples',
    errorRecovery: 'Erreur inattendue. Réinitialisez les champs ou rechargez la page.',
    reset: 'Réinitialiser',
    tabResult: 'Résultat',
    tabInput: 'Saisie',
    tabDetail: 'Détails',
    heroLabel: 'Plafond annuel du ménage 2026 (MàF)',
    statusBelow: 'Plafond non encore atteint',
    statusReachedHousehold: 'Plafond ménage atteint · Remboursement',
    statusReachedChildOnly: 'Plafond enfant <19 atteint · Remboursement',
    statusInvalid: 'Saisie invalide ou hors champ',
    barCapLabel: 'Plafond ménage',
    barCopayLabel: 'Tickets MàF',
    barRefundLabel: 'Remboursement MàF',
    barRemainLabel: 'Reste à charge',
    kpiCapLabel: 'Régime actif & plafond',
    kpiCopayLabel: 'Total tickets MàF',
    kpiRefundLabel: 'Remboursement estimé',
    kpiRemainLabel: 'Reste avant plafond',
    compareTitle: 'Calcul légal (Loi AMI art. 37sexies–37vicies)',
    traceLabel: 'Règle active',
    rowTierLabel: 'Tranche de revenus (revenus 2024)',
    rowBaseCapLabel: 'Plafond de base (Revenus / Social)',
    rowChronicLabel: 'Réduction malades chroniques',
    rowChildLabel: 'Plafond individuel enfant <19',
    rowSuppLabel: 'Suppléments exclus (hors MàF)',
    copySummary: 'Copier le résumé',
    exportCsv: 'Exporter en CSV',
    printBtn: 'Imprimer A4',
    shareBtn: 'Partager',
    shareIncludeLabel: 'Inclure le scénario',
    inputsTitle: 'Revenus du ménage 2024, statut & tickets modérateurs 2026',
    presetTier4: 'Ménage · Tranche 4',
    presetTier1: 'Tranche 1 la plus basse',
    presetSocial: 'MàF social + chronique',
    presetChild: 'Enfant <19 · Tranche 6',
    incomeLabel: 'Revenu net imposable du ménage 2024 (€)',
    socialScopeLabel: 'MàF social (groupe confirmé, art. 37octies–37novies)',
    socialNone: 'Aucun (MàF revenus uniquement)',
    socialAll: 'Tous les membres confirmés MàF social (548,55 €)',
    socialMixed: 'Ménage mixte (BIM partiel — hors champ)',
    chronicStatusLabel: 'Statut affection chronique en 2026 ?',
    noOption: 'Non',
    yesChronicOption: 'Oui (−121,90 € sur le plafond)',
    chronicSectionTitle: 'MàF malades chroniques : tickets 2024 & 2025 (même personne)',
    prior2024Label: 'Tickets modérateurs 2024 (€ · seuil 516,92 €)',
    prior2025Label: 'Tickets modérateurs 2025 (€ · seuil 527,27 €)',
    childSectionTitle: 'Enfant de moins de 19 ans (âge au 01/01/2026)',
    hasChildLabel: 'Enfant ciblé <19 ans dans le ménage ?',
    yesChildOption: 'Oui (plafond individuel 792,35 €)',
    childChronicLabel: 'Enfant <19 lui-même malade chronique ?',
    yesChildChronicOption: 'Oui (plafond enfant 670,45 €)',
    childCopaysLabel: 'Tickets modérateurs MàF de l’enfant <19 en 2026 (€)',
    copaysSectionTitle: 'Autres tickets MàF & suppléments exclus (2026)',
    otherCopaysLabel: 'Tickets MàF des autres membres du ménage (€)',
    supplementsLabel: 'Suppléments honoraires/chambre & cat. D (€ · exclus)',
    legalNote: 'Estimation pour l’année civile 2026 (INAMI/RIZIV). Ménage et âge <19 évalués au 01/01/2026 ; le MàF revenus utilise les revenus nets imposables de 2024. Dès le 01/01/2026, toutes les journées d’hospitalisation psychiatrique comptent (limite de 365 jours supprimée). Exclus : ménages mixtes BIM/non-BIM, plusieurs enfants <19 dépassant chacun leur plafond (792,35 € / 670,45 €), exceptions de ménage (art. 37decies) et protection historique allocations familiales majorées.',
    undoBtn: 'Annuler',
    helpTitle: 'Aide, sources officielles (BE 2026) & confidentialité',
    sourcesHeading: 'Bases légales officielles 2026',
    sourcesBody: 'Loi coordonnée du 14 juillet 1994 (art. 37sexies–37vicies), Loi du 5 juin 2002, AR du 15 décembre 2013 (statut affection chronique), circulaire INAMI O.A. 2025/380 – 3998/73 (Bulletin d’information 2026/1 p. 81 : 270,60 € / 548,55 € / 792,35 € / 1 219,00 € / 1 706,60 € / 2 194,20 € ; réduction chronique 121,90 € ; seuils 516,92 € [2024] & 527,27 € [2025]), circulaire 2024/160 (groupe MàF social) et Loi-programme 19/12/2025 art. 24 (séjours psychiatriques).',
    assumptionsHeading: 'Règles de calcul & limites',
    assumptionsBody: 'Arithmétique exacte en centimes BigInt. Le statut affection chronique exige 8 trimestres consécutifs formant 2 années civiles complètes (≥ 387,27 € [2024], 400,20 € [2025], 411,09 € [2026]) ou le forfait malade chronique ; pour les maladies rares (Orphanet, 5 ans), le seuil des 8 trimestres ET le certificat d’un spécialiste sont tous deux requis. Alimentation entérale par sonde/stomie (<19), radio-isotopes et oxygène médical comptent à titre indicatif ; suppléments d’honoraires/chambre et cat. D sont toujours exclus.',
    saveLocalLabel: 'Enregistrer les données localement sur cet appareil (désactivé par défaut)',
    saveLocalBtn: 'Enregistrer localement',
    clearSavedBtn: 'Effacer les données',
    updates: 'Mises à jour & hors ligne',
    updateBtn: 'Mettre à jour',
    browserUpdates: 'L’application vérifie automatiquement les mises à jour en ligne.',
    downloadOffline: 'Télécharger HTML hors ligne',
    downloadHelp: 'Enregistrez un fichier HTML autonome utilisable 100 % hors ligne.',
    fixedVersion: 'Version hors ligne autonome.',
    copied: 'Résumé copié.',
    csvDownloaded: 'CSV téléchargé.',
    shareCopied: 'Lien copié.',
    shareFailed: 'Échec de la copie.',
    toastReset: 'Valeurs par défaut restaurées.',
    toastSavedClear: 'Données enregistrées effacées.',
    toastClearFailed: 'Échec de l’effacement du stockage. Réessayez.',
    toastQuotaFail: 'Échec de l’enregistrement local (stockage plein ou bloqué).',
    toastSaveFailed: 'La modification n’a pas pu être enregistrée localement.',
    errMixedSocial: 'Les ménages mixtes BIM/non-BIM sont hors champ : selon la Loi AMI art. 37octies–37novies et la circulaire 2024/160, le MàF social ne couvre que les membres BIM éligibles. Consultez votre mutualité.',
    errChildCopayNeedsChild: 'Activez d’abord « Enfant ciblé <19 ans dans le ménage » avant de saisir des tickets modérateurs pour cet enfant.',
    errChildChronicNeedsChild: 'Activez d’abord « Enfant ciblé <19 ans dans le ménage » avant d’activer la chronicité de l’enfant.',
    errOutOfWindow: 'Ce calculateur couvre uniquement l’année civile 2026 (01/01/2026–31/12/2026). Résultats retirés.',
    errCorruptStorage: 'Stockage local corrompu. Cliquez sur « Réinitialiser le stockage » ou « Effacer les données ».',
    errInvalidHash: 'Le lien partagé contient des paramètres invalides. Modifiez un champ ou cliquez sur Réinitialiser.',
    errInvalidInput: 'Vérifiez les champs en surbrillance (utilisez une virgule ou un point décimal, sans montants négatifs).',
    author: "TaiOne se prononce presque comme Taïwan. Si ces petits outils vous plaisent, j’espère qu’ils vous feront aimer Taïwan un peu plus.",
    shareApp: "Partager cette app"
  }
};

function matchLanguage(tag) {
  if (!tag || typeof tag !== 'string') return null;
  const low = tag.toLowerCase();
  if (low.startsWith('fr')) return 'fr';
  if (low.startsWith('nl')) return 'nl';
  return null;
}

function detectLanguage(list) {
  if (Array.isArray(list)) {
    for (const item of list) {
      const m = matchLanguage(item);
      if (m) return m;
    }
  }
  return 'nl';
}


/* taione-brand-footer */
;(function(){
  var _b = {"en":{"author":"TaiOne sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.","moreApps":"More apps by TaiOne ↗","feedback":"Report issue / suggestion / wish"},"zh-TW":{"author":"TaiOne，諧音「臺灣」。希望你喜歡這些小工具，也因此多喜歡臺灣一點。","moreApps":"查看 TaiOne 的其他應用程式 ↗","feedback":"回報問題／建議／敲碗"},"zh-CN":{"author":"TaiOne，谐音“台湾”。希望你喜欢这些小工具，也因此多喜欢台湾一点。","moreApps":"查看 TaiOne 的其他应用 ↗","feedback":"反馈问题／建议／许愿"},"ja":{"author":"TaiOne は「台湾」と響きが似ています。この小さなツールを気に入って、台湾のことも少し好きになってくれたらうれしいです。","moreApps":"TaiOne の他のアプリを見る ↗","feedback":"不具合報告・ご提案・リクエスト"},"ko":{"author":"TaiOne은 대만의 영어 이름인 Taiwan과 발음이 비슷해요. 이 작은 도구들이 마음에 드셨다면 대만도 조금 더 좋아해 주시면 좋겠어요.","moreApps":"TaiOne의 다른 앱 보기 ↗","feedback":"문제 신고 / 제안 / 새 앱 요청"},"es":{"author":"TaiOne suena a Taiwán. Si te gustan estas pequeñas herramientas, espero que también le tomes un poco más de cariño a Taiwán.","moreApps":"Más apps de TaiOne ↗","feedback":"Reportar problema / sugerencia / idea"},"pt":{"author":"TaiOne soa como Taiwan. Se você gostar destas pequenas ferramentas, espero que goste um pouquinho mais de Taiwan também.","moreApps":"Mais apps de TaiOne ↗","feedback":"Relatar problema / sugestão / ideia"},"fr":{"author":"TaiOne se prononce presque comme Taïwan. Si ces petits outils vous plaisent, j’espère qu’ils vous feront aimer Taïwan un peu plus.","moreApps":"Plus d’apps de TaiOne ↗","feedback":"Signaler un bug / suggestion / idée"},"de":{"author":"TaiOne klingt wie Taiwan. Wenn dir diese kleinen Helfer gefallen, hoffe ich, dass dir auch Taiwan ein wenig mehr ans Herz wächst.","moreApps":"Weitere Apps von TaiOne ↗","feedback":"Problem melden / Vorschlag / Wunsch"},"it":{"author":"TaiOne suona come Taiwan. Se questi piccoli strumenti ti piacciono, spero che ti facciano amare un po’ di più anche Taiwan.","moreApps":"Altre app di TaiOne ↗","feedback":"Segnala problema / suggerimento / idea"},"ru":{"author":"TaiOne созвучно слову «Тайвань». Надеюсь, если вам понравятся эти маленькие инструменты, Тайвань тоже станет вам чуточку ближе.","moreApps":"Другие приложения TaiOne ↗","feedback":"Сообщить о проблеме / идея / пожелание"},"tr":{"author":"TaiOne, Tayvan gibi okunuyor. Umarım bu küçük araçları beğenir ve Tayvan’ı da biraz daha seversiniz.","moreApps":"TaiOne’un diğer uygulamaları ↗","feedback":"Sorun bildir / öneri / yeni uygulama isteği"},"ar":{"author":"يُشبه نطق TaiOne اسم تايوان. إذا أعجبتك هذه الأدوات الصغيرة، فأتمنى أن تحبّ تايوان أكثر قليلًا أيضًا.","moreApps":"المزيد من تطبيقات TaiOne ↗","feedback":"الإبلاغ عن مشكلة / اقتراح / أمنية"},"hi":{"author":"TaiOne सुनने में ताइवान जैसा लगता है। उम्मीद है कि अगर आपको ये छोटे-छोटे टूल पसंद आएँ, तो ताइवान भी थोड़ा और प्यारा लगेगा।","moreApps":"TaiOne के अन्य ऐप ↗","feedback":"समस्या रिपोर्ट / सुझाव / नए ऐप का अनुरोध"},"bn":{"author":"TaiOne নামটি শুনতে তাইওয়ানের মতো। আশা করি এই ছোট ছোট টুলগুলো আপনার ভালো লাগলে তাইওয়ানকেও আরেকটু বেশি ভালো লাগবে।","moreApps":"TaiOne-এর অন্যান্য অ্যাপ ↗","feedback":"সমস্যা জানান / পরামর্শ / নতুন অ্যাপের অনুরোধ"},"id":{"author":"TaiOne terdengar seperti Taiwan. Jika Anda menyukai alat-alat kecil ini, semoga Anda juga makin menyukai Taiwan.","moreApps":"Aplikasi TaiOne lainnya ↗","feedback":"Laporkan masalah / saran / ide aplikasi"},"vi":{"author":"TaiOne nghe gần giống Taiwan, tên tiếng Anh của Đài Loan. Nếu bạn thích những công cụ nhỏ này, hy vọng bạn cũng sẽ yêu Đài Loan thêm một chút.","moreApps":"Ứng dụng khác của TaiOne ↗","feedback":"Báo lỗi / góp ý / đề xuất ứng dụng"},"th":{"author":"TaiOne ออกเสียงคล้ายกับคำว่าไต้หวัน ถ้าคุณชอบเครื่องมือเล็ก ๆ เหล่านี้ ก็หวังว่าคุณจะชอบไต้หวันมากขึ้นอีกนิดด้วย","moreApps":"แอปอื่น ๆ ของ TaiOne ↗","feedback":"แจ้งปัญหา / ข้อเสนอแนะ / ขอแอปใหม่"}};
  if (typeof messages === 'object' && messages) {
    for (var _k in messages) {
      if (!Object.prototype.hasOwnProperty.call(messages, _k)) continue;
      var _src = _b[_k] || _b[_k.split('-')[0]] || _b.en;
      var _o = messages[_k];
      if (!_o || typeof _o !== 'object') continue;
      var _add = {};
      if (!_o.author) _add.author = _src.author;
      if (!_o.moreApps) _add.moreApps = _src.moreApps;
      if (!_o.feedback) _add.feedback = _src.feedback;
      if (Object.keys(_add).length) {
        if (Object.isExtensible(_o)) Object.assign(_o, _add);
        else if (Object.isExtensible(messages)) messages[_k] = Object.freeze(Object.assign({}, _o, _add));
      }
    }
  }
})();


/* taione-share-result-i18n */
;(function(){
  var _sr = {"en":{"shareResult":"Share Result","shareCopied":"Result & link copied"},"zh-TW":{"shareResult":"分享結果","shareCopied":"已複製試算結果與連結"},"zh-HK":{"shareResult":"分享結果","shareCopied":"已複製試算結果與連結"},"zh-CN":{"shareResult":"分享结果","shareCopied":"已复制试算结果与链接"},"ja":{"shareResult":"結果を共有","shareCopied":"試算結果とリンクをコピーしました"},"ko":{"shareResult":"결과 공유","shareCopied":"계산 결과와 링크를 복사했습니다"},"de":{"shareResult":"Ergebnis teilen","shareCopied":"Ergebnis & Link kopiert"},"fr":{"shareResult":"Partager le résultat","shareCopied":"Résultat et lien copiés"},"es":{"shareResult":"Compartir resultado","shareCopied":"Resultado y enlace copiados"},"pt":{"shareResult":"Compartilhar resultado","shareCopied":"Resultado e link copiados"},"it":{"shareResult":"Condividi risultato","shareCopied":"Risultato e link copiati"},"nl":{"shareResult":"Resultaat delen","shareCopied":"Resultaat en link gekopieerd"},"sv":{"shareResult":"Dela resultat","shareCopied":"Resultat och länk kopierade"},"da":{"shareResult":"Del resultat","shareCopied":"Resultat og link kopieret"},"nb":{"shareResult":"Del resultat","shareCopied":"Resultat og lenke kopiert"},"no":{"shareResult":"Del resultat","shareCopied":"Resultat og lenke kopiert"},"pl":{"shareResult":"Udostępnij wynik","shareCopied":"Skopiowano wynik i link"},"ar":{"shareResult":"مشاركة النتيجة","shareCopied":"تم نسخ النتيجة والرابط"},"hi":{"shareResult":"परिणाम साझा करें","shareCopied":"परिणाम और लिंक कॉपी किए गए"},"id":{"shareResult":"Bagikan Hasil","shareCopied":"Hasil & tautan disalin"},"ms":{"shareResult":"Kongsi Hasil","shareCopied":"Hasil & pautan disalin"},"th":{"shareResult":"แชร์ผลลัพธ์","shareCopied":"คัดลอกผลลัพธ์และลิงก์แล้ว"},"vi":{"shareResult":"Chia sẻ kết quả","shareCopied":"Đã sao chép kết quả và liên kết"},"fil":{"shareResult":"Ibahagi ang Resulta","shareCopied":"Nakopya ang resulta at link"},"ru":{"shareResult":"Поделиться","shareCopied":"Результат и ссылка скопированы"},"tr":{"shareResult":"Sonucu Paylaş","shareCopied":"Sonuç ve bağlantı kopyalandı"},"bn":{"shareResult":"ফলাফল শেয়ার করুন","shareCopied":"ফলাফল ও লিঙ্ক কপি হয়েছে"}};
  if (typeof messages === 'object' && messages) {
    for (var _k in messages) {
      if (!Object.prototype.hasOwnProperty.call(messages, _k)) continue;
      var _src = _sr[_k] || _sr[_k.split('-')[0]] || _sr.en;
      var _o = messages[_k];
      if (!_o || typeof _o !== 'object') continue;
      var _add = {};
      if (!_o.shareResult) _add.shareResult = _src.shareResult;
      if (!_o.shareCopied) _add.shareCopied = _src.shareCopied;
      if (Object.keys(_add).length) {
        if (Object.isExtensible(_o)) Object.assign(_o, _add);
        else if (Object.isExtensible(messages)) messages[_k] = Object.freeze(Object.assign({}, _o, _add));
      }
    }
  }
})();
if (typeof module !== 'undefined') {
  module.exports = { messages, matchLanguage, detectLanguage };
}
