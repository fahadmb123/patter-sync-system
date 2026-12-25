export type SyncMode = 'unicode' | 'karthika';

export interface MobileTranscript {
  id: string;
  unicode: string;
  karthika: string;
  timestamp: string;
}

export const MOCK_LIVE_STREAM: MobileTranscript[] = [
  {
    id: 'live-1',
    unicode: 'നമസ്കാരം, എല്ലാവർക്കും സ്വാഗതം.',
    karthika: '\\\\nk¡mchpw, FÃmhÀ¡pw kzmKXw.',
    timestamp: 'Just now',
  },
  {
    id: 'live-2',
    unicode: 'ഇന്നത്തെ മീറ്റിംഗ് അഞ്ച് മിനിറ്റിനുള്ളിൽ ആരംഭിക്കും.',
    karthika: 'C¶s¯ aoänwKv A©v an\u0027än\\pÅnÂ Bcw`n¡pw.',
    timestamp: 'Just now',
  },
  {
    id: 'live-3',
    unicode: 'ഔദ്യോഗിക കത്ത് വേഡ് ഡോക്യുമെന്റിലേക്ക് പേസ്റ്റ് ചെയ്യാൻ തയ്യാറാണ്.',
    karthika: 'HuZy¥nI I¯v thUv tUmIypsaânse¡v t]Ìv sN¿m³ X¿mdmWv.',
    timestamp: 'Just now',
  },
];

export const INITIAL_MOBILE_HISTORY: MobileTranscript[] = [
  {
    id: 'm-1',
    unicode: 'നമസ്കാരം, എല്ലാവർക്കും സ്വാഗതം.',
    karthika: '\\\\nk¡mchpw, FÃmhÀ¡pw kzmKXw.',
    timestamp: '10:42 AM',
  },
  {
    id: 'm-2',
    unicode: 'ഔദ്യോഗിക കത്തുകൾ തയ്യാറാക്കുന്നതിനായി പുതിയ ഫോണ്ട് പരിശോധിക്കുക.',
    karthika: 'HuZy¥nI I¯pIÄ X¿mdm¡p¶Xn\\mbn ]pXnb t^m−v ]cntim[n¡pI.',
    timestamp: '09:15 AM',
  },
  {
    id: 'm-3',
    unicode: 'അടുത്ത ആഴ്ചയിലെ കാര്യപരിപാടി ഇമെയിൽ വഴി അയച്ചിട്ടുണ്ട്.',
    karthika: 'ASp¯ BgvPbnsâ Imcy]cn]mSn CsaPnÂ hgn Ab¨n«p−v.',
    timestamp: 'Yesterday, 06:30 PM',
  },
];
