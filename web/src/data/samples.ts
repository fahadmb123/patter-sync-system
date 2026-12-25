// [data] Malayalam Unicode and ML-TT Karthika preview samples

export interface MalayalamSample {
  id: string;
  title: string;
  unicode: string;
  karthika: string;
}

export const MALAYALAM_SAMPLES: MalayalamSample[] = [
  {
    id: 'greeting',
    title: 'Greeting',
    unicode: 'നമസ്കാരം, എല്ലാവർക്കും സ്വാഗതം.',
    karthika: '\\\\nk¡mchpw, FÃmhÀ¡pw kzmKXw.',
  },
  {
    id: 'official-letter',
    title: 'Official Letter',
    unicode: 'ഔദ്യോഗിക കത്തുകൾ തയ്യാറാക്കുന്നതിനായി പുതിയ ഫോണ്ട് പരിശോധിക്കുക.',
    karthika: 'HuZy¥nI I¯pIÄ X¿mdm¡p¶Xn\\mbn ]pXnb t^m−v ]cntim[n¡pI.',
  },
  {
    id: 'press-notice',
    title: 'Press Notice',
    unicode: 'ജില്ലാ കലോത്സവ വേദികളുടെ പട്ടിക ഉച്ചയ്ക്ക് ശേഷം പ്രസിദ്ധീകരിക്കും.',
    karthika: 'PnÃm ItimÂkh thZnIfpsS ]«nI D¨bv¡v tijw {]kn²oIcn¡pw.',
  },
];

export const MOBILE_STREAM_PHRASES: string[] = [
  'നമസ്കാരം, എല്ലാവർക്കും സ്വാഗതം.',
  'ഇന്നത്തെ മീറ്റിംഗ് അഞ്ച് മിനിറ്റിനുള്ളിൽ ആരംഭിക്കും.',
  'ഔദ്യോഗിക കത്ത് വേഡ് ഡോക്യുമെന്റിലേക്ക് പേസ്റ്റ് ചെയ്യാം.',
];
