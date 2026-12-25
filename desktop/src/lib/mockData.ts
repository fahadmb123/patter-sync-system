// [lib] Typed Malayalam + ML-TT Karthika sample transcripts for desktop preview & testing

export interface TranscriptEntry {
  id: string;
  unicode: string;
  karthika: string;
  timestamp: string;
}

export const MOCK_LIVE_PHRASES: readonly TranscriptEntry[] = [
  {
    id: 'live-1',
    unicode: 'നമസ്കാരം, എല്ലാവർക്കും സ്വാഗതം.',
    karthika: '\\\\nk¡mchpw, FÃmhÀ¡pw kzmKXw.',
    timestamp: 'Just now',
  },
  {
    id: 'live-2',
    unicode: 'ഇന്നത്തെ മീറ്റിംഗ് അഞ്ച് മിനിറ്റിനുള്ളിൽ ആരംഭിക്കും.',
    karthika: "C¶s¯ aoänwKv A©v an'än\\pÅnÂ Bcw`n¡pw.",
    timestamp: 'Just now',
  },
  {
    id: 'live-3',
    unicode: 'ഔദ്യോഗിക കത്ത് വേഡ് ഡോക്യുമെന്റിലേക്ക് പേസ്റ്റ് ചെയ്യാൻ തയ്യാറാണ്.',
    karthika: 'HuZy¥nI I¯v thUv tUmIypsaânse¡v t]Ìv sN¿m³ X¿mdmWv.',
    timestamp: 'Just now',
  },
];

export const LIVE_MOCK_TRANSCRIPT: TranscriptEntry = MOCK_LIVE_PHRASES[0];

export const INITIAL_HISTORY: TranscriptEntry[] = [
  {
    id: 'hist-1',
    unicode: 'നമസ്കാരം, എല്ലാവർക്കും സ്വാഗതം. ഇന്നത്തെ മീറ്റിംഗ് ആരംഭിക്കാം.',
    karthika: '\\\\nk¡mchpw, FÃmhÀ¡pw kzmKXw. C¶s¯ aoänwKv Bcw`n¡mw.',
    timestamp: '10:42 AM',
  },
  {
    id: 'hist-2',
    unicode: 'ഔദ്യോഗിക കത്തുകൾ തയ്യാറാക്കുന്നതിനായി പുതിയ ഫോണ്ട് ക്രമീകരണം പരിശോധിക്കുക.',
    karthika: 'HuZy¥nI I¯pIÄ X¿mdm¡p¶Xn\\mbn ]pXnb t^m−v {IaoIcWw ]cntim[n¡pI.',
    timestamp: '09:15 AM',
  },
  {
    id: 'hist-3',
    unicode: 'അടുത്ത ആഴ്ചയിലെ പൊതുപരിപാടിയുടെ കാര്യപരിപാടി ഇമെയിൽ വഴി അയച്ചിട്ടുണ്ട്.',
    karthika: 'ASp¯ BgvPbnsâ s]mXp]cn]mSnbpsS Imcy]cn]mSn CsaPnÂ hgn Ab¨n«p−v.',
    timestamp: 'Yesterday, 06:30 PM',
  },
  {
    id: 'hist-4',
    unicode: 'ജില്ലാ കലോത്സവ വേദികളുടെ പട്ടിക ഉച്ചയ്ക്ക് ശേഷം പ്രസിദ്ധീകരിക്കും.',
    karthika: 'PnÃm ItimÂkh thZnIfpsS ]«nI D¨bv¡v tijw {]kn²oIcn¡pw.',
    timestamp: 'Yesterday, 02:18 PM',
  },
];
