"use client";

// Colourful animated ASCII portrait (canvas). Koi image file nahi chahiye.
// Use: <AsciiPortrait />  ya  <AsciiPortrait className="mx-auto" caption="Happy Birthday" petals={90} />
// Flow: pehle cake dikhta hai -> tap karo = candles bujhengi + music shuru + cake kat-ta hai -> phir portrait reveal.
// Effects: decode-reveal, "HAPPY BIRTHDAY GOLU" ASCII banner (portrait ke neeche), udte hue ballons,
// sakura petals, uthte dil, chamakti light-sweep, sparkle, mouse/touch ripple, background music (mute button).
// Music file: public/ami-dur-hote.mp3  (ya music="/koi-aur.mp3" prop do)
// AUTOPLAY: page khulte hi gana try hota hai. Browser ne roka to muted chalta hai aur
// user ke pehle touch/click/key par awaaz aa jati hai.

import { useEffect, useRef, useState } from "react";

// ---- Music coordination: is page par aate hi baaki sab gane band, jaate hi wapas chalu ----
const OWN = new WeakSet<HTMLMediaElement>(); // is component ka apna gana
const SEEN = new Set<HTMLMediaElement>(); // baaki jitni audio ne play() kiya
const HELD = new Set<HTMLMediaElement>(); // jo humne roki, wapas chalani hain
let screensOn = 0; // kitne AsciiPortrait abhi screen par hain
let playPatched = false;

function patchPlay() {
  if (playPatched || typeof window === "undefined") return;
  playPatched = true;
  const orig = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function (this: HTMLMediaElement) {
    if (!OWN.has(this)) {
      SEEN.add(this);
      // is page par hain to dusra gana start hone hi na do, baad me resume karenge
      if (screensOn > 0) {
        HELD.add(this);
        return Promise.resolve();
      }
    }
    return orig.apply(this);
  };
}
// module load par hi patch: dusre component ka gana pehle shuru ho to bhi record me aaye
patchPlay();

// document + same-origin iframes (jaise /birthday.html, /last.html) ke andar ki saari audio/video
function collectMedia(doc: Document, out: Set<HTMLMediaElement>, depth = 0) {
  doc
    .querySelectorAll("audio,video")
    .forEach((a) => out.add(a as HTMLMediaElement));
  if (depth > 3) return;
  doc.querySelectorAll("iframe").forEach((f) => {
    try {
      const d = (f as HTMLIFrameElement).contentDocument;
      if (d) collectMedia(d, out, depth + 1);
    } catch {
      // cross-origin iframe: andar nahi jaa sakte
    }
  });
}
// jo bhi dusra gana chal raha hai use roko (HELD me yaad rakho)
function sweep() {
  const all = new Set<HTMLMediaElement>(SEEN);
  collectMedia(document, all);
  all.forEach((a) => {
    if (!OWN.has(a) && !a.paused && !a.ended) {
      a.pause();
      HELD.add(a);
    }
  });
}
let sweepTimer: ReturnType<typeof setInterval> | null = null;

function takeOver() {
  screensOn++;
  if (screensOn !== 1) return;
  sweep();
  // iframe ya script baad me gana shuru kare to use bhi roko
  sweepTimer = setInterval(sweep, 400);
}
function giveBack() {
  screensOn = Math.max(0, screensOn - 1);
  if (screensOn !== 0) return;
  if (sweepTimer) clearInterval(sweepTimer);
  sweepTimer = null;
  HELD.forEach((a) => a.play().catch(() => {}));
  HELD.clear();
}

const COLS = 140;
const ROWS = 88;

// har line ek row ke akshar hai (brightness ke hisaab se). Rang alag se COLORS se aata hai.
const LINES: string[] = [
  "                                                                                                                                            ",
  "                                                                            .......                                                         ",
  "                                                                 ...  .... ...............                                                  ",
  "                                                   .....    .............      .,,............                                              ",
  "                                                ........ .......  .......             ....,,.......                                         ",
  "                                            .  ..........,.,...,,.,,,,,....   .           .,,..........                                     ",
  "                                           .........,,,,,,,,..,,,,,,,.,,,.....              ......,,......                                  ",
  "                                 ..       ...,,.,,,,,,,,,...,,,,,,,.......,,.......  ..      .,,,,.....,..                                  ",
  "                               ....   ....,,.,,,,,,,.,,,...,,.....  .   ...........  ...   .    ......... ..                                ",
  "                               ...   ..  .,,,:,,,,,....                    ..,,..  .........      .,.,,......                               ",
  "                          .    ...  .,...,,,,,,..,.                            ...,,...     ..      ......                                  ",
  "                                .....,,,,:,.  .                                   ............     .. ..                                    ",
  "                                ..,...,,,,,.                                          .         .. .... ......                              ",
  "                             ...... .,:,,.                   ....      .              .....            ........                             ",
  "                       .       .....,,,...           . ...,. ....      .,...               ........    ...........                          ",
  "                      ... ...... .. ..,....       .. .,,,,..,::;;;:::,,::,,.,,,.                 .,,.   ......,....                         ",
  "                      ... ..,.       ,,..,.    .,,..,,,.,:,:=+*#%#***+++=+==-;;:,...        .       .,.    ..,,,......                      ",
  "                    ...,....,       ,,,,,,    .,:::::::,,;-*#%%%%%@@@%%%%%%%#*+==---;:,.      ..     .,..    .,,,,,.,..                     ",
  "                   ..,::::,,.     .:;;:,,...  ...,;::;-=+*#%%%@@@@@@@@@@@@@@@@%%%%###*+=;:.    ...     ....   .,,,,,,.                      ",
  "                   .,:;--;--,    .:::::,,,,..  ..:=:,=+*#%%@@@@@@@@@@@@@@@@@@@@@@@%%%%%#*+--:.     ...   .,..  ...,,...   ..                ",
  "                 ..,:;---==;.   .:::::,,::..  ...;=-;=###%@@@@%%%%%%%%%%%%%%@@@@@@@@@%%%###**=;,.        .,,,,. ........  ,,    .           ",
  "                ...::;;;;;,,    .,:::,,:,.. ...,:;-=+*##%%@%%%%%##########%%%%%%%@@@@@@%%%%%##*=;:.       ...,,.......... .,. .,,..         ",
  "              .....,::::.      .,...,,,,......,:;-=+*##%%%%%####################%%%%%%%%%%%%%%#**+;.          .,...........:. ..,..         ",
  "           ..,.....,,:,.       ..  .,,,...   .:-=***##%%%%########********##########%%%%%%%%%%%%#*=:.       ...   ....,.. .:,    ....       ",
  "       .. .,::,......,..         ..,.  ..    ,;=****#%%%%######****************#########%%%%%%%%#*=;:.      ...  ...,,,,...::. ..,...       ",
  "      .. .,:::,.........      ......   .  ..:--=+*###%%%#######*************************###%%%%%#*+-:,      ..    ..,...,..:;::,,,...       ",
  "     ....,::::..,...,.       .....       .,:---+**###%%%#########*************************#######*+-;:.     ...  . .,,.....::,...,,,.       ",
  "     ...,::::,,,,,,,.       ......     ....,:-*#*###%%%%%############**************************#**+=;:,.         .,.,:,......    .,,.  .    ",
  "    ..,,,::;;;::,,,,.      .......        ,;+#%%%%%%%%%%%%%%#############**************************=-;:.     ..  .:,:,:,...      .,,,. ..   ",
  "    ..,,::;;;;:,,,,::,.   ........       ,=###%%%%@@@@%%%%%%%%%%%%%###########*********####***#***+=-;;:.    .,   ,:::::,. .        ,,...   ",
  "     ..,::;:,,..,,,,,,.   .......       :+####%%%@@@@@@@@@@@@@@@%%%%%%%######**##################*+==--;.     .,  ,-;:::,.           ....   ",
  "    .,,::;;........ ...  .......       :*####%%@@@@#***##**##%%@@@@%%%%%####***##########%#######**++=-;.     .::.,=-,,,,,..           ..   ",
  "   .,,,::;:.......      .......       ;##%%%%@%#*=-;--;;:,.,:::-=+*#####*#*****####################**+=;.    ,..:,:-=:.,...,...       .,.   ",
  "  .,,,,:;;,.....,,.   . ......       ,*#****+=;:,,,,:;;;;,...   ...,:;==+++****;;*****##############*+=;.    ,. ::,;-:,.    .:-;.     .,.   ",
  " ..,..::;,.....,,......   ..           .        ,:;--==-;;:,,..........,:-=+***++*+++++++****##%#####*=;,    ., ,;.;=,,.      ,:,.          ",
  ".....,:;:.......,... .,:,.          :;;--,    ,-=+++**+=---;;;,,......,,:;=+**#*++==-;;::;;;-=+**####**-,  . ., :;,--,,,.....    ,,         ",
  "....,::;,........   .=**-,         ;*####*:  ,-;;:;;:;--:::.,....,,,,...:=*####+=-;;:........  ..,:;-=++;     .,:;,=-,.,.  .,,,.            ",
  "....::;,....    ....-=;:.        ,+#%%%#**=  --;:,:,.......     ....,,;:..;*%%#*+-::,.....           .,;-      ,,,,=:  .,:;;:,,.  ,,   .    ",
  "..,,:::.. ....  .  .=,          ,#%%%@@@@@#..=-:,. ..            ....,;++,  ,:;;;:,..........,,,,,:,,:,.,      .   ;. ;==+++=-:,........    ",
  ".,,::,.,...        ,:          .*%%%@@@@@@%:,*++;. ...     .:,    ...:;-++.             ....,:::;;--;---:,.    .   :. :=:+*+=---;:,.  .   ..",
  "..........    .    ..         .-%%%@@@@@@@@+;%#*=;,.....   ...     ,---=+=  ,::.        .,,:;::,::::;;::,..,.  ..  :.. ,=+++====---;:,.     ",
  "   ......    ..               .+%%%@@@@@%%%%=*%#**+=;,.....    ...,-=++==,.=#%*-.       .      ..,,,,,,,    :,    .. :..=+=++++===---;:,,.. ",
  "     ...    ..       ,..,.  . .*%%%@@@%%%%%%#+%%###**+=---;::::;-=++**=+;.=@@@@#:  .   ..      ..    ..     ,-      .,,+**+-*+++==---;;::,,.",
  "     ...    .       .;-+-,  . ,*%%%@@@%%#######%%#**####******##%%%##*=;:+@@@@@@=  . . ..     .:,           :-      ,-*###+-**+=-----;;::,,,",
  "       .. ... ..     -##=;,.. .+##%%@%%########**###%########%%%%%%%#=::*@@@@@@%+, .,,,...... ..      ..   .=,      ,**#%*+**++=----;;;:::,,",
  "   ...........,.     =#++*; ...-###%%%##########**#%%%%%%%%%%%@@%%%%=;=#%@@@@@@%+:..:-;;;:,,,,,,....,:::   ==        -##==***+=---;;;;:::,,,",
  "  ......... .,,.     -*+*+;, ..;**####*******##########%%%%%%%%%%#*=-*#%%@@@@@@@*=:..-++===---;;;;;;---;. ;*.         ;===++===--;;;;::::,,,",
  "   ......,, .:,,.    .+*#++-. .,=*####**********########********++==+####%@@@@@@#+-,:;=************++++-,-=.        .  ,-=---;----;;;:::::,,",
  "   ......,,.,::,. .   -####+, ..;+*##*************#######**++++++==++**##%@@@@@@#=;;-+=*##%####%####***+*-              ,-+==-;-----;;::,,,,",
  "   ......,,,,,,.. .   :##+=+..:,:=******************######***+++==+##+=#%%@@@@@%*-::-=*###%%%%%%%%######-               ,.:;-+==-;--;;::,,,.",
  "   ......,,,,..       ,%#=*#::;:.=++****+******************++====+#%@@%%%##%%#*+==-:-+**##########%%%##*;        ..   . .:. :-=----;;:::,,,.",
  "   .......,,... ..     -#%@@--=:,=++****+++++***++******++++==+==+*+-;;;-==+++-;:;=--+##%%###*#**######*,        ,:    :. ;: ,;-;--;:::,,,,.",
  "    ......,,.....:,..   ,;;, ;+;;+++++++++++***++++++++====++*#*=;:,  ...,:;;:,..,:--+*#%%%%%%########*=         ,-=,  ,-..-, ,;;;;:::,,,,..",
  "    .....,,,,..  ,;,,,.      ;*;-**++++==+++++++++++++====+*#%%%#=-;;-=-;,,....  .,;-=+*##############*:         ,-*=;. :- .;. :-;;:::,,,...",
  "     .,,.,,....,..::.,..     ;*-+##*++++===+++=++++++++++*##%%%%%%%%###+;:;:......:-==+****###########+.          ,-+#=. :, ,: .;;;;:,,,,...",
  "   ..,:,.,,,.,:::,,,.        ,++#%%#**+==============++*####%%%%%%%%%%#=;-+=:,,,:;==+++***************,          ..:+*+=. ,  ;. :;:::,,,,,..",
  "  .,,::;;::,.,:,,:,..         -*#%%%#**+===========+++**++*##%%%%%%#****++#*=----=++++++++*+++++==++*-        ..  :=++-=-.   :, ,;:::,,,....",
  "  .,,::;;:,,...,..:,.         ,###%%##**++++++++++++++=====+*+=-;;::::::;;:;;;=+=+++++++=+=====----==,        ,:. .+*+==+,   :, ,;:::,,,... ",
  "  .,,:::::,.,..,,..:.          =##%%%###****+++++**++=-;:,.,,..      ..........:====+++===-----;;;-;:,       ..... :--;;=-,  :, ,;::,,,.... ",
  "   ..,,,,,......,,...          ,##%%%####***+++***++==;:::,...,,:;:,,...        ,;-;-==------;;;;;:,:;.     .,...,, ,:-=-+:  :, :;::,,..... ",
  "     .....  .....,:,            -##%%###***+++++++===--=+**+-;::;--+=-;:;;,,..   .,:;---;-;;:::;:,.:=##:    ......,. ,=+-:  ., ,;::,,,....  ",
  "     ..     .....,:,.            -######**++++++===-==+**##*+=-;:,,,,,::;-;;:,.    ,;-----;;:,,...:+#%%#=-;.   ..    .==: .....;;::,,,....  ",
  "      .      .....,,,,..    ..    =##%#***+++++======++***#*++=-;:,.....,,.....,,:::;--;-;;:,.. .,-#%@%%%%%=        . ,;  ,.,:;;::,,,....   ",
  "      .     ........,,,,    .     .=*#****++++++++++++*********+=;:,.........,,:----;-;;;:,,..,. ,+%@@@%%%%#:       ...,. .:-;;;::,,,...    ",
  "     ..    .  .....,,,,.           :-=+***+++++++********#######*+=-;;:,,,,,::;;----;;:,,,....,;-*%@@@%%%%%%+.....   .,,,,;;;;;::,,,...     ",
  "               ...,,.,,.  :,       :;;-=+++===++++***####%%%%%%%%%%##**+=----==---;;:,,..  .:=*%@@@@@@@%*%@%*, ..  ...,,;-;;;::::,,....     ",
  "               ......,....,,,.     :=;;;;--======++**###%%%%%%%@@@@@@@@%%##**++=-;;:,..  .:=#@@@%%@@@@@%*%%##-.:,....,...,,:::::,,,...      ",
  "             .......,,.,,,,....    :+=;:,::;;----=++**###%%%%@@@@@@@@@@@%%%%#++-;;:,. .,-#@@@%%%%%%@@@@%*#%**+,,. ..,...    .........       ",
  "          .........,.,,........    ;*+=;:,,,,,:;;-==+**###%%%@@@@@%%%%%%###*++=-;:..,-#@@@%%%%%%%%%@@@%%++#**;   .,:,...                    ",
  "         .....  ....,,,........    ;++++-:,,,,,,::;-==+**##########*###***++=--;,,;*%@@%%%%%%%%%%%%%#*+=-+**+.   .,....                     ",
  "         ..... .....,,,........    :=+**+=;:,,,,,,,,,;-=++********++++*++==--;:,-#@@%%%%%%%%%%%%%%%*==-;=**+-     ...       .               ",
  "           ...... ...,....,,..     ,==+**+=-;:,,,,,,,,,::;--====---====--;;;::-#%%%%%%%%%%%%%%%%%#*===-=++==;     ..        .               ",
  "                  ...........      ,-=++**+==-;:,..,,,,,,,,,,,:::::;;;;::,,,;*%%#########%%%%%%%*+===---;;:;:    ...        .               ",
  "                  ...     ..       :-==++++++=--;:,...,,,,,........,,,,..,-*%%############%##**+=----;;::::--.   ..        ..               ",
  "                    .             ,;;-===++**+=---;:,,...............  :+#%%###############*+=--;-;;::::::;--,   ..        .                ",
  "                                 ,;:;--====+++++==--;:,............  .=%@%######****####**+=-;;;;;::,,::;:::,    ...                        ",
  "                                ,:;::;---======++===-;:,,.....       +@%%#####**********+=-;;;:::,,,,:::,,,.     ...                        ",
  "                               .::::::;;-----=========--;:,.....    ;%%%###*****+++++*++=-;:::,,,,,,,,,,,:,        .                        ",
  "                           ..,,::,::::;;;;;-------====---;;:,..... .+%###***++++++++++=-;::::,,,,,,...,,::.                                 ",
  "                        ...,,,,::,::,::;;;;;;;;;;--------;;;:,....,=*#***+++++========-;::::,,,...........                                  ",
  "                       ......,,,:,,:,,:::;;;;;;;;;;;;;;;;;;::,,...;+***+++===========-;;:::,..... .....                                     ",
  "                         .....,,,,,,,,,,,::;;;;;;;;;;;;;;;;:::,,,:-=+++=====-----------;:,,,...      .....                                  ",
  "                           ......,,,,,,,,,::::;;;;;;;;;;;;;;;;;;;:;-=====----------------:,..      ......,,..                               ",
  "                              .....,..,,,,,,,:::::::;;;;;;;;;;;;;::-=------;;;;;;;;;;;;--;,.     ..............                             ",
  "                                ......,,,,,,,,,,,::::::::::::::;:::;---;;;;;;;;;;;;;;;;;;;,     .............                               ",
  "                                   .....,,..,,,,,:::::,,,:::::::,,,:;;;;;;::::::::::::::::,.   ...........                                  ",
  "                                     .........,,,,,,:,.,,:,::::,,,,:::::::::::::::::::::::,.   .......                                      ",
  "                                          ..........,,.,,:,,,,:,,,,,,:::::,,,,,,,,,,,,,,,,,,    .                                           ",
];

// har akshar ka asli rang: 3 hex digit (r g b). Ek row = 140 akshar x 3 digit.
const COLORS: string[] = [
  "c62c61c61c61c62c62c62c62c62c62c62c62c62c63c63c63c63c62c62c62c62c62c62c62c62c62c71a80980a90ba1c94ca4cc1bc3bc5bc5bc2ac2bc4bb4981860870880992ac6ac7ac6ac4aa2c92c93cb4cb4ca3bc4bc4cc4cb3ca2cb2c93ca3ca2ca0c90c70c80c80c80c81d92c81c80c70c82fb7fcaeaafabfbbfbbfbcfbcfbcfbcfbcfcdfcdfbdfbdfbdfbdfadfadfadfadfacfacfacfacfacfacfacf9bf9bf9bf9bf9bf9af9af9af9af9af9af99f99f9af9af9af9af9af9af9af9af9af9af9af9af9bf9bf7af37f16f16e16f16f39f5b",
  "c62c62c62c62c62c62c62c62c62c62c62c62c62c62c62c63c63c63c63c62c62c62c62c62c62c62c80ca0ca2ca3ca2c95c94ca0cb1cc3cc3cc1a90850850970aa2bb3aa28817819b3ac5bc4c93c93c93ca3ca4ca4ca4ca4c94c93c92c92c92c82c72c70c61c61c71c70c70c81c82c82c81c73e96fa9faafbbfbbfbbfbbfbbfbcfbcfccfccfbcfbcfbcfacfacfacfadfacfadfadfacfadfbdfbdfacfacfacf9cf9bf9bf9bf9bf9bf9bf9af9af9af9af9af99f99f99f99f99f99f9af9af9af9af9af9af9af8af7af48f27f16e15e16f4af5cf4b",
  "c62c62c62c62c62c62c62c62c63c63c62c62c62c62c62c63c63c63c63c63c62c62c62c62c62c72c80ca0ca3ca5c93c84c84c90c90ca1cc2cc2cb1b80a80cc3bc5bc5cc4ba2c82c94c94c94c84c84c84c84c84c86c76c76c76c75c75c74c73c73c73c74c64c75c75c73c72c72c72c73c73c86c87c88d99d99eaaeabfabfabfabfbbfccfccfbcfbcfbcfacfacfacfacfacfacfacfadfadfbdfbdfadfadfacfacf9cf9bf9bf9bf9bf9bf9bf9af9af9af9af9af99fa9fcafb9f99f89f8af8af9af9af9af8af68f37f26f26f06f17f3bf4cf3af4a",
  "c62c62c62c62c62c62c63c63c62c62c62c62c62c63c63c63c63c62c62c62c62c62d62d72d62c71c80c90c90c90c81c84c83c90c91c92ca3cb2cb1cb0cb2cc5bc6bc5cc5ca4c95c95c85c85c85c76c87c88c89c89c89c89c78c77c77c76c87c87c77c77c78c89c9ac89c87c76c86c88c78c79c8ac8ac78c88c99d99c89c89c89d9ad9ae9afacfacfacfacfacfacf9cf9cf9cf9cfacfadfadfadfbdfbdfadfacf9cf9cf9bf9bf9bf9bf9bf9bf9af8af79f79f78f68f88f87f56f47f57f68f79f79f79f58f27f26f45f44f27f3af4bf3af39f4a",
  "c62c62c62c62c63c63c63c63c63c63c63c63c63c63c63c63c63c63c62c62c62c62d72e72e81d70c80c80c80c80c81d83c83c91c91c92c91c80b90ca1cb3ca4cc6bc6cc6ca5ca4c93c84c86c88c88c89c89c89c89c89c88c89c89c89c89c8ac9ac8ac89c89c89c9ac89c9ac9bc9cc9bc8ac8ac9bc9cc9cc9cc9cc9cc8bc8bc7ac78c78c78c78e8af9bf9bf9cf9bf9bf9cf9cf9cfacfadfbdfbdfbdfbdfadfadfacfacf9cf9bf9bf9af8af58e47f47f16f16f26f16f26f27f27f27f27f37f48f38f38f37f36f25f15f06f19f3af5bf6bf5cf7e",
  "c62c62c62c63c63c63c63c63c63c63c63c63c62c62c62c62c62c62c62c62c62c62d72f91fb3fb2d90ea2fc7fd9fd9fc7ea4c81c81c90c90c80c71c92ca3cb4cb5cb5ca5c94c83c73c76c88c87c77c88c88c89c89c89c9ac9ac9ac9ac9ac9bc9bc9ac8ac9ac9ac8ac89cacb9cb9ccacc9bb9cb9cb9cb9cb9cc8c958a79b7ab68b79c8ac79c79c68c68e8ae8ae7ae8ad79d7ae8bf9cfadfadfadfadfadfadfacfacf9cf8bf8af58f36f26f16f16f06e05d05d05e05f06f06f17f17f17f17f28f27f27f36e25e15f17f39f4af5bf3af7df8ee3a",
  "c62c62c62c62c62c63c63c63c63c63c63c63c63c63c63c63c63c62c62c62c62c62e72fa2febfebfc4fd9fffffffffffefc7e91c80c80c80c80c71c82c82c93c93c83c83c73c75c87c76c77c87c89c89c89c89c89c89c9ac9ac9ac9ac9bc9bc9ac9ac9ac9ac8ac89c8ac9bc9bcacb9cb9ca9ca9ca9ca9cb9c97ab8bb9cb9cc9cb8a957c7ab68b68c69c68c68d69d79d79e8ae7af9cf9cf9cf9cfacfadfacfacf9bf58f26f25e15e05e05e27f5cf5cf2af19e19e18f18f18f07f08f29f18f18f18f27f25e05f07f4af7cf6bf39f4bf4cd18c05",
  "c61c61c62c62c63c73c73c73c73c63c63c63c63c63c63c63c63c62c62c62c62c62e82fa2fd6fc5d91eb4feafecfebfd8fb4d81c81c80c90c90c82c82c82c73c73c73c63c76c88c89c87c87c87c89c99c89c89c89c9bc9bc9bc9ac9bc9bc9bc9bc9ac9ac9ac8ac8ac9bc9bc9cc9cb9cb9ca9ca9ca9ca9ca9ca9ca9cb9cb9cb9cb9cb9cc9cc8bb7ac8bc8bc8bc7ac79c79d79d79d79d69d79e7af8bf9cf9cf7af57f46f26f26e26f26f37f58f7cf4cf2cf2cf2df3df4ef4ef4df5ef7ff5ef4df4cf49f48f39f4bf4bf29f19f29e17c05c05d06",
  "c62c62c62c63c63c73c73c62c62c62c63c63c63c63c63c63c62c62c62c62c62d72e72e81f91d80c90c80c80c81d92ea3c82c80c81c80c90c81c72c73c74c75c86c86c87c88c99c99c99c87c88c89c89c89c89c9ac9ac8ac9bc9bc9bc9ac9bc9bc9ac9ac8ac8ac9ac8ac9ac9bc9cc9cb9cb9cb9ca9ca9ca9ca9ca9cb9cb9ca9cb9cb9cb9cc9cc9cb9cb9cb9cb9cc9cc8bc7ac68c68c68c58c58d68e69f47f35f34f55f36f26f16e05e04e15f5af4af07f07f07f08f19f1af2bf5df7ef4cf4df3cf5af8af5af28e17d06d06c06d17e28f3af28",
  "c62c63c63c63c63c63c63c63c63c63c63c63c62c62c62c62c62c62c62c62c62c62c62c62c71c81c90c90c90c90c82c83c82c80c71c81c81c71c62c62c64c76c88c89c9ac9ac9ac9ac9ac99c9ac89c89c89c89c89c89c89c8ac8aa67967645957957856967a67956855c8ac9aa78a79c9cc9cc9ccacc9cb9cb9cb9cb9cb9cb9cb9cb9ca9ca9ca9ca8ca9ca8cb8cc8cc8cc8bc7ac69c68c58e7af69e36f45f44f44f45f35f24e04d04c03c03e06f19e06d04c04c04c04c05c05d16e18d06d05d05d26e58e69d69d69d27e28f3af4ae39d17c16",
  "c63c63c63c63c63c63c63c63c63c63c63c63c63c62c62c63c62c62c62c62c62c62c62c62c72c83c93c91c90c80c81c72c71c71c70c70c72c73c75c75c87c99c9ac9bc9bc9bc9ac9ac89c9bc89b66c77c78a55955843522744744311533533633522522522622623745a78634634623846968c9bc8bc9bc9cc9cc9cc9bc9ac9bc9cb9cb9ca8ca8ca8ca9ca9ca9cb9cc9cc8bc7ac8bc8bc7ac69c56c35c44e34d13d03e13e13d03c03c03c03d04e06e06d05d05c04c04c04c04d05d05e05e06e48c7ac8bc9bc58d26d16d16c15c15d05d05d15",
  "c63c63c63c63c63c63c63c63c63c63c63c63c63c63c63c63c63c63c62c62c62c62c62d73c72c82c92c81c80c70c71c81c71c71c71c72c74c76c87c87c89c9ac9bc9ac89c78c88a66b77c89a55721b65944622622310521733211422211410500511411310410522311422100211533957745745957967968b8ac8bc8bc9bc9bc9cc9cb9cc9cc9cc9cb9ca9ca8cb8cb9cc8cc8bc9bc9cc9cc8bc68d24c24c13d14d13e13d03d03d03c03c03c03c03c04c04c04c04c04c04c04d05d05c04c04c15c26c36c79c47c05d16e27f5af49f17e16c15",
  "c63c63c63c63c63c63c63c63c63c63c63c63c63c63c63c63c63c63c63c63c63c63c63c62c72c80c90c70c70c81c81c81c71c71c72c74c87c88c99c9ac9bcabc9bc9a855522855522844844832720721622200521621832c54a54833a54c64c54c65b54a43822621621732632622732944521411300210211523845a56c89c8bc8cc8cc9cb9cb8cb8cb8cb8cb8cb8cb8cc8bc8ac8bc9cc9cc9bc8bc79c47c24e14e24f13f14e03d03d03c03c03c03c03c03c03c03d04e04c04c04c04c04c04c04c04c15c79c69f38f4af4af5ae38d15d15d15",
  "c62c62c63c63c63c63c63c63c63c63c63c63c63c63c63c63c63c63c63c63c63c63c62c62c72c70c70c70c72c84c73c72c72c73c75c76c87c98c9ac9ac9bc9bc8b856633523322411721932b42c53c53c64943c76c66c65c76c65c65c76c76c76c77c76c65c65c65c66c77c77c77c76c66c65a54732622511411511622633a67c8ac8bc8bc9cc9cb9cb8ca8ca8ca8ca8ca8c87a869b7bc8cc8bc8bc8ac7ac68c46c24e24f14e03d03d03d03d03e03d03c03c03c03c03c03c03c03c04c04c04c04c15c15c68c8ad37d16c15c15c15e27f39f28",
  "c62c63c63c63c62c62c62c62c62c62c63c62c62c62c63c63c63c63c63c63c63c63c63c62c61c70c80c70c60c60c60c61c73c76c87c88c99c99c9bcacc9cc9ca7a957633521843a54b54c64c65c65c65c65c65c76c77c76c76c76c76c76c76c76c76c77c77c77c77c77c77c87c87c77c87c77c77c76c76c65a43944521411522856b79c8ac8bc8bc8bc9cc9cb9cb8cb8ca8ca9ca8c758646958b7ac8bc8ac7ac79c68c35d14e03e03e03d03d03c03c13c02c02c02c02c03c04c15d27e38e38f49f5ae17c47c9ac58c47c37c15c15e26e27d16",
  "c62c62c63c63c63c63c63c63c63c63c62c62c61c61c62c62c62c62c62c62c62c62c62c62c61c60c70c60c60c60c60c61c74c87c87c77c88c9ac9cb9cb8cb9cb9cc9c857b66c76c76c76c76c76c76c76c76c76c76c76c76c76c76c76c65c65c76c76c66c76c76c76c66c76c76c76c76c76c76c76c76c76c76c76c66c77c66943822733644b79c8bc9bb8bb8bb8ba7ab8bb8cb9cb9cb9cc9cc7a957958c8bc8ac8ac79c68c35d14e13e03d02c03c02c02c03c02c03c03c04d05e17f5bf6bf49f38f28d37c69c9bc8bc69c37c15c15c15c15c15",
  "c62c62c62c63c63c63c63c63c63c63c63c62c63c62c63c62c62c62c62c62c62c62c62c62c61c60c70c60c71c61c61c62c63c64a53a54c77c9bcabc9cb9cb9cb9cb8b979c8ac77c76c76c76c76c76c76c76c76c76c76c76c76c65d76d87e87e97e98e98e97e87e87d87d87d87d87d87d87d77c76c76c65c76c76c66c66c66c66c65c54b55734956967c8bc9bc8c968958969969969b8cc8cc9cc8ba68846734a57c79c68c46c24c24e03e02d03d03d03d13c03c03c03c04d04c04c05c05c04c04c15c37c47c36c15c15c15d16d16e27e27e17",
  "c62c62c62c62c62c63c63c63c63c63c63c62c62c62c62c62c62c62c62c62c62c62c61c60c60c70c60c71c72c62c61b40a40a42b64c87c9ac9bc9bcaccacb9cb9c869a8ac9ac88c77c76c76c76c76c76c76c75c65c65c75d76e87e98fa8fa9fa9fa9fbafbafbafbafaafaafaafaafaaea9ea9e98e98d87d76d76d76c75c75c65c65c64c64c54c54b54844967c8bc8bc8bb7b858969858a6ac8cc8cc8bc8a745634735c68c57c24e03c13d14f04f03f14e14d13c03c03c03c03c03c03c04c04c04c04c14c14c14c14c14c15d26f38f49e38d27",
  "c62c62c62c62c62c62c62c62c62c62c62c62c62c62c62c62c62c62c62c62c62e71f91f90e90d70c71c71c61c50c50930832954c88c9ac9acabc9bc9cc9cc9cb9cb9cc9cc9bc88c77c76c76c76c76c76c76c75d76d86e97e97fa8fa9fa9fbafbafbbfbbfcbfcbfbbfbbfbbfbbfccfbbfbbfbbfbbfaaea9ea9ea9ea8e98e97e97e87d76d75c65c64c64c64c65b55a56c89c9bc9bc8cb8b969858969c8cb7bc8ac79845723a56c56c24e13d13d24e14e13d03c03c02c03c03c03c03c03c03c03c04c04c15c15c15c14c14c15c25e27e48d7ac69",
  "c62c62c62c62c62c62c62c62c62c62c62c62c62c62c62c62c62c62c62c62c61f91fc4fd8fc5d91ea3ea3c60c60c50c51c74c88c99c9ac9ac9ac9bc9bc9ccaccacc9cc9bc8ac88c76c75c75c76c76c76d86e86e97f98fa8fa9fbafbafbafcbfcbfcbfcbfccfccfccfccfccfccfccfccfccfccfccfbbfbbfbbfbbfbafaafa9fa9fa8f98e97e86d76c75c65c65c64c54c54834b78c8ac8bc8bc8b968757a69b7ac7ac79c78a56a45c56c24c13c13d13f03e02c03c03c03c03c35c36c14c04c04c04c05c15c25c25c25c15c47c58c26c36c9bcab",
  "c62c62c62c62c62c62c62c62c62c62c62c62c62c62c62c62c62c62c62c61e81f90fc4fe9fc6fd8ed8c83c60c50b40b53c87c99c99c9ac9ac9ac9bc9bcabcabc9bc9bc9bc89c77c76c75c76c76c76c76d86e97f98fa8fb9fbafbafcbfcbfcbfccfccfccfccfccfccfccfccfddfcdfcdfccfccfccfccfccfccfbbfbbfbbfbafbafaafa9fa9e98e97e97e86d86c75c65c64c54c54a45734746857a69a68a69c8bc8ac8ac7ac79c68c67c35c24c14c23e03d02d02d03c03c03c58c89c25c04c14d26e48f48d68c79c89c58c68cabc79c36c9ac7a",
  "c62c62c62c62c62c62c62c62c62c62c62c62c62c62c62c62c62c62c62d71d71f80f90e90d80c81c71c70c50c51a41c64c77c88c99c99c99c99c9acabc9bc9bc9bc9bc9ac99c87c76c76c76c76d86d87e97f98fa8fa9fbafbafcbfcbfcbfccfccfccfccfdcfdcfdcfccfdcfccfccfccfccfccfccfccfccfcbfcbfbbfbbfbbfbbfbafbafaafa9fa9fa8f98e97e87d76c75c65c64c54a43633312634a58958735846a68c79c79c79c78c46c13c13c13c24c13c03c03c03c03c36c79c36c14d26f79fbcfbceacd9ac9adbcc9bcabdacc8ac8ac37",
  "c62c62c62c62c62c62c62c62c61c62c62c62c62c62c62c62c62c62c62c62d71d71c60c60c60c50c50c50c51b41c52c75c87c87c88c99c99c99c9ac9bc9ac9bc9bc9bc9ac88c87c76c76c76d87e87e98fa8fa9fb9fbafbafcbfcbfcbfccfccfdcfdcfdcfdcfdcfccfccfccfccfccfccfccfccfccfccfcbfcbfbbfbbfbbfbbfbbfbafbafbafbafbafa9fa9fa9e98e97d87d76c75c65c64b43311211423856846856634534745b58c78c78c35c03c03c13c35c14c03c03d04c25c79c46d05e16f58f8bf9bdabd68d7adacc79c36c7ad9bc69c15",
  "e82c72c62c62c62d82ea4d93c61c61c62c72d93d93c62c62c62c62c62c62c61c61c61c60c50c51c61c50a40b51c62c64a53953a65c88c9ac9ac9ac9ac9ac9ac9ac99c88c87c87c87c87d87e98e98fa8fa9fb9fbafbafbafcbfcbfccfccfccfdcfdcfdcfdcfccfccfccfccfccfccfccfccfccfcbfcbfcbfbbfbbfbbfbbfbbfbbfbafbafbafbafbafbafaafa9fa9ea9e98e97d86c65c65c54c43411100100211423635734b67b67845b57c68c24c03c03c35c35c14d03d03d14c68c58d04d05d15e26d58dabd8ad8ac79c36c15c15d16d05d05",
  "fd8fb4d72d72e93fd8febfc6d72d72e82fc7febfd7d82c61c61c61c62c62c61c61c61c61c60c50a40830620831842621621a54c87c89c89b78c88c99c99c89c88c89c88c87c87c87d97e98e98e98fa9fb9fbafbafcbfcbfcbfcbfcbfccfccfccfccfccfccfccfccfccfccfccfccfcbfcbfcbfbbfbbfbbfbbfbbfbbfbbfbafbafbafbafbafbafbafbafbafa9fa9fa9ea9e98d87c75c65c65c54b42311000000111423623834945945734b67c57c35c25c14c35c45c13d03d03d57d79d15d15d36d68e69e69e69e58d26d15c05c04d05d05d05",
  "feaea3d71e82fc6febfe9ea2d71e82fc6febfebfb5d71c61c61c61c61c61c61c61c60c50c60c50830510520610510521843b76c87a65844854b88c99b77c89c99c89c88c88c87c87d97e98ea8fa9fa9fbafbafcbfcbfcbfcbfcbfcbfccfccfccfccfccfccfccfccfccfccfccfcbfcbfcbfcbfbbfbafbbfbbfbbfbafbafbafbafbafbafbafbafbafbafbafa9fa9fa9fa8e98e87d76c65c65c65c54822100000322312311411623945b56945c78c68c25c13c13c13c24d03d03d46d89d68d69d69e59f59f49f49f38f17e06c25c15c04c04d05",
  "fd7e82e81fb4feafebfc6e82f92fd6febfecfd9e92c61c62c62c62c62c61c61c61c50c50c50930930830620510510621842842632632743a65a65a66c89c9ac99c99c88c87c87d87e98e98fa8fa9fb9fbafbafcbfcbfccfccfccfccfccfccfccfccfccfccfccfccfccfccfccfcbfcbfcbfbbfbafbafbbfbafbafbafbafbafbafbafb9fb9fb9fb9fa9fa9fa9fa9ea8e98e97e87d76c65c65c65c65c54411100523311200201522733834c78b68c89c58c24c03c02c24d03d13c57d79d57e26f15f27f48f69f59f38f27f16c68c57c04c04d05",
  "fb4f93fc6feafecfe9fa3fb5fe9febfecfebfb5d81c71c61c62c62c62c61c61c50c61730831a41720410410410520831941731510521844965b77c99c99c99c88c87c76c76d87e97e98fa8fa9fa9fb9fbafcbfcbfcbfccfccfccfccfccfccfccfccfccfccfccfccfccfccfccfcbfcbfcbfbbfbbfbbfbafbafbafbafbafbafbafbafb9fb9fbafa9fa9fa9fa9ea8ea8e98e97e87d86c75c65c65c65c64b53422111211523322311733734b67c8ac7ac7ac67c35c13c02c13d03d13d13e03e04f04f04f36e79d9ae48f06e16d8ac79c14c47c79",
  "fc6feafeafe9febfe9fd8febfeafeafebfe9fc5fa3e81d71c61c61c62c62c61c61c51c62b62a41c62830720830830730620620510953843632b77c88c88c87c76c75d86e97e98fa8fa8fa9fa9fb9fbafbafcbfcbfccfccfccfccfccfccfccfdcfdcfdcfdcfccfdcfccfccfccfccfcbfcbfcbfbbfbafbafbafbafbafbafbafbafbafb9fb9fbafb9fa9fa9fa9e98e98e98e97e87d87c76c65c65c65c65c54511100000422a78a67834845b68c8ac8ac8ac68c45c24e02e02e02d02c02c02d02e03e04e36d47d57d89d36d25d8ad8ac47c9bc8a",
  "feafd7fa3fa2fc6fd8fd8fc5fc5febfecfd8fc4e92e81c61c62c62c63c63c73c63c61c61b51c62930830720720620520520510842621621954c76c65c64c64c75e86e97e97f98fa8fa9fb9fbafbafbbfcbfcbfccfccfdcfdcfdcfdcfdcfdcfdcfdcfdcfdcfccfccfccfccfccfcbfcbfcbfbbfbbfbafbafbafbafbafbafbafbafbafbafbafbafbafa9fa9fa9fa9fa8e98e98e87d86c76c65c65c65c65c64832100100212a78c8a957745a67c8ac9ac8ac78c56c35c24c13c02e02d02c02c02c02d02e03e03e14d57d79d68d9bd9ac58d9bd68",
  "e81d71d71d71e71f81fa2fc6feafecfd9ea2d71c61c60c61c62c74c75c76c76c75c62c61c51b40830620510410410410510620510410843b65932c52c64d75e86e97f97f97fa8fa8fb9fbafbafcbfcbfccfccfdcfdcfdcfdcfdcfdcfdcfdcfccfccfccfccfcbfcbfcbfcbfcbfcbfbbfbafbafbafbafbafbafbafbafbafbafbafbafbafbafbafbafbafa9fa9fa9fa9ea8e98e97d86c76c75c65c65c65c65b43411111645645c8bc8a845957c8ac9bc8ac67c45c34c24c24c13c02d02d02c01c01c01c01d02d02d13d36d68d9bd9bd36d58d8a",
  "c61c61d71e71f93fc6feafe9feafe9fc4c71c61c61c61c61c62c63c62c63c75c76c74942830720510300311310310310620621632844633510c52c64d85e86e97f97f97fa8fa8fb9fbafbafbaeaaeaadaadaaebbebbdaadaaebbebbebbebbfbbfcbfbbfbafbafbafbafbafbafbafbafbafbafbafbafbafbafbafbafbafbafbafb9fbafbafbafbafa9fa9fa9fa9ea9ea8e98e97d87d76c76c65c65c65c64b54421422856867c8bc9cc9bc8ac8bc9bc9bc79c57c35c24e13d02c12d02d01c01c01c01c01c01c01c02d02e14d79d9ae26f05f16",
  "c61d71e81fb4fe9feafc6fd7feafd8e92c71c61c61c61c61c61c61c50c50c50a41721621621732532322422422421731831832732732410c52c64d86e97f97f97f97fa8fa9fa9ea9d99d88c88c88c88c88c88c88c88c88c88c88c88c88c88c88c98d99ea9ea9fa9fa9fa9fa9fa9fa9fa9fa9fa9fa9fa9fa9fbafa9fa9fa9fa9fa9fa9fa9fa9fa9fa9fa9fa9fa8ea9e98e98e98e87d87d76c76c65c65c65833211312968c9bb8ab7ac9cc9bc9cc9cc9cc8bc57c35c13d02f02f12f02e12e02d01d01c01c01c01c01c12c46c78d89d25e04f05",
  "d71e92fd7feafd8fa3fb3feafebfc5d71c61c61c61c61c62c62c62c61c61c62c63954522410420310310310620730721521310732732a41c64d86e97e97d97ea8ea8d98c98c98c98c88c88c88c88c88c88c88c88c87c87c76c76c76c76c77c77c77c77c77c77c77d87e98e98e98e98fa8fa8fa9fa9fa9e77e77fa9fa9fa8fa8fa8fa8fa8fa8fa9fa9fa8e98e98e98e98e98e98e98d87d87c76c65c65c65833100101424c9bc9b968c9bc9bc9bc9cc9bc8ac78c34c02c02c02c01e01f33f85f54f12d01c01c01c01c02c46c89c68c13d02f03",
  "e93fd8feafc7e92e82fd7febfd7d81c61c61c61c61c62c62c62c62c62c74c74c75c74c64c64a52841730620620510410310521743510831c64c74c73c86c9ac9ac8aa78a78c89c78c77c77c87c87c88c88c88c88c88c88c88c88c88c77c77c77c77c76c66c65c65c65c76c76d86e87e98e98ea8fa9fa9ea9e98e98e98e98e97e97e97e97e97e97e98e98e98e98e98e98e98e98e98e98d87c76c76c65c65943412868534968c9b746c9bc9bc9bc9cc9bc8ac56c23c02c02c02c01c01d01e22f43f23f02e02d01d01c01c01c12c02c01c01e02",
  "fd7febfc6e81d81fb4feafe9ea3c61c61c61c61c62c62c62c62c73c74c74c75c65c65c65c64b52a42720410200310520410532831c53c64c64c75c75c76c87c77a67a67c77c76d87d87d87d87d87d98d98d98c87c77c77c77c77c77c76c76c76c76c77c77c76c66c76c65c65c75d86e97e98ea8ea9ea9e98e97e98e87d87d86c76c76c76c76c76c77c77c77c87c87d88d88d98d98d98d88c87c76c76c65b43533c9c968a7ac9b857c9bc9bc9bc9bc9bc79c56c34c23c12e13e13e12d01c01c01e01f43f43f02e01d01c01c01c01c01c01c01",
  "febfd8e92d81e92fd8febfc5d71c61c61c61c62c63c63c63c73c74c64c64c65c76c76c65c65c75943732621410621620621a42c53c64d86e86e86e87e97e86c75c77a66c76d87d76c76c76c76c77c77c88c88c88c78c77c77c77c76c66c66c66c65c66c66c76c76c76c76c76c76e97e98ea9ea9ea9ea8e98e87d86d76c76c65c65c65c66c76c77c77c77c77c77c77c77c78c88c88c88c88c88c87c76c76c54533968545434b8bc9bc9bc9bc8bc9bc9ac88c77c87c66c44c23d13f24f23f24e12d01d01e11f01f01e01e01d01d01c01c01c01",
  "febfc5e81e92fd7febfd7d81c61c61c61c61c61c61c62c62c74c76c77c76c66c65c76c76c87633521532621521521731a42c75c75e87fa8fa8fa8f98e97e97e87c76c76d87d87d76c76c77c87c87c78c78c78c8ac8ac89c78c77c77c66c66c66c65c65c65c65c65c65d76c76c77c77c88eaaebaea9e98e98e87d76c65c65c65c65c65c65c65c65c65c66c66c66c77c66c67c67c67c78c78c78c88c77c76c54201212323111535c9bc8bc8ac8ac9bc8ac77c87c76c76c66c56e46e46f35f24f24f14f14f34f44f12e02f12f23f02c01c01c01",
  "febfc5fb4fd8feafd7e92c61c61c61c61c61c61c62c63c64c64c63a42c53c54c43831943842732520310310410855c78c76e97fa8fa8fa9fb9fb9fb9fb9fb9fa9c87c77e88d87c77c77c78c78c88c89c67c77c89b79b78b67c78c89c78c77c66c66c65c65c65c65c65d76e87e98c87c78c79c99c99c99c98c87c76c76c76c77c77c77c77c77c77c77c66c66c67c77c77c77c77c77c78c88c88c89c8bc78c66111111100100211b8aa68a57c79c9ac78c55c66c66c67d78e78e78e78e67e67e46e35e25e25e25f25f25f34f24e03d02e23e33",
  "fe9febfeafd8fb4e81c71c61c61c61c61c62c62c51c51c50c50a40930c53c53a31831721731843521310421b77c8ac78d86fa8fa8fb9fb9fb9fbafcafcafbafbac76c66ea9e99d99c87c76c66c78c89c89c77c77c77c67c77c89c89c89c78c66c66c65c65c66c66c76d76d87e98d98c88c78c79c9ac8ac66c56c66955b67c77c66c66c66c66c66c66c66c66c66c66c66c66c66c66c66c66c66c77c77c78c89a8a657657545423868745623a67c8ac56c54c66c67c56e78e89e88e78e78e78e88e78e77d56d45d24d24e35e35e26f25f45f56",
  "e82e93e92d71d71c61c62c62c62c61c51b40c50c50c50c50c50930621c54c53c42c53931820620721621b66c89c99c86f97fa8fa8fb9fb9fbafbafcafcafbafbae99d77fbaeaaea9e98d77c76c66c77c77c88c88c78c77c78c88c78c77c66c77c66c65c66c77c87c87d87e98d88d99c88c77c65d65c65c65c65a55956c77c56c66c66c66c77c78c78c78c88c78c77c67c66c66c66c66c66c66c66c66c65c66c89c8a857646879b9b98a323857c8ac55c55c55c67d78d78e78e89e89e89e89e99e99e99e99e89e88e78d67c45c35d35e36e36",
  "c62c62c61c61c61c62c62c62c62c51c40b40c50c61c51c50b40b51842943c53b31c41c42b31b30c30c41c88c88c77d86fa7fa8fa8fb9fb9fbafcafcafcafcbfcbfcbf88faafbafaaea9ea9e99d88c76c65c65c65c65c65c65c65c65c65c65c66c66c66c77c87d88d98d98d88d99c99c66d87ea9fa9e98d76c65a56c78c67c67c77c77c78c78c78c89c8bc8ac79c79c78c78c77c66c66c66c65c55c55c55522522834c79c79846735645867c9bc89c55c66c65c66c78d89c78d99e9ae9ae9ae9aeaaeabeabfabfaae9ae9ae89e78d78d67d46",
  "c62c62c62c62c62c62c62c62c62c61c50c50c62c62c40930c62b53943942c52c53c53c42c53c42c52c65c88c77c75d86fa7fa8fa8fb9fb9fbafcafcafcbfcbfcbfcbfbaf99fbafbafaafa9fa9ea9e99e98e88d87d87d77c77c76c76c76c77c77d88d88d98e98e98ea9d98d99c89c65e87fbafccfcbfbae99c65c56c78c77c67c78c78c89c8aa57c67c68c78c67c67c79c78c68c67c67c56c55c55c54a33411522724c58c8a745635834a56a55c67c66c66c67c78d9ad99d9ac89e9beabeabeabeabeabeabeabeabeabeabeabe9ae9ae89e89",
  "c61c62c62c62c62c62c63c63c62c62c51c50c61c51b40c52b53953732521c53c54c65c65c54c53c43c66c78c66c75e86f97fa8fa8fb9fb9fbafcafcafcbfcbfcbfcbfcbfbbfaafbbfbafa9fa9fa9fa9fa9fa9ea9e99e99e99e98e98e99ea9ea9ea9ea9fa9fa9fa9e99e99d78d76f98fbafcbfccfccfbbfbad87c54c55c67c67c77c77c78c88c78c67c67c67c67c78c89c78c68b46c57c56c55c54c44933522623825c7ac8a745312211211622c55c67c78c89c8aeabdabd9ac89eabeaceaceabeabeaceaceaceaceaceaceaceaceabeabeab",
  "c63c63c62c62c62c62c62c62c62c51c62c62c51c50c63c65c65732410310b42c64d87d87c64c54c65c77c88c77c76d86f97fa7fa8fb9fb9fbafbafcafcafcbfcbfcbfdcfdcfbbfaafaafbafbafbafbafbafa9fa9fa9fa9fa9fa9fa9faafbafbafbafbafaafa9faae89e66e76fa8fbafbbfcbfccfccfbbfaad88c65c54c55c77c77c66c66c66c66c66c66c66c66c67c67c67c67c56c56c56c55c55c54c45734a58b59c9cc79412200100200622c55c67c89c79d9aeabd9ac8ad9beaceaceaceaceaceaceaceaceaceaceaceacebcebcebceac",
  "c63c63c63c63c63c63c63c63c63c61c62c62c51c63c76c77a54732732832b53c76d87c65c65d86c65c76c78c88c76d76f97f97fa8fa8fb9fb9fb9fb9fbafcafcafcbfcbfcbfccfcbfbbfbbfbbfbbfbbfbafbafbafbafbafbafbafbafbafbafbafbafbafbbfbaf88f87f97fa9fbafbafbbfcbfccfccfcbfaae88c76c55c34c66c76c76c66c66c66c65c65c55c55c55c65c65c65c65c65c66c66c66c66c66b58c7bc9cc78634100100200401a44c67c57c79d9ac9ac8ac8ad9beaceace9ce9cd9cdacdacdacdaceaceadeadeadebdebcebcebc",
  "c63c63c63c63c63c63c63c63c63c62c62c51c62c76c88c78b77944943c75b53c75d76c75d65d75c65c76c76c87c87c76e97f97fa7fa8fb9fb9fb9fb9fb9fb9fbafcafcbfccfdcfdcfccfccfcbfbbfbbfbafbbfbbfbbfbbfbbfbbfbbfbbfbbfbbfbbfabfaaf87f87fa8fb9fbafbafbafcbfcbfccfccfccfbae99d87c66c54c44d77d87d87d87d77d77d76d76d76c65c65c65c66c66c66c76c76c66c66c67c7ac9cc68c24411200100300401934c56c69b58c8ac8ac8ac8ac8bd9bd8bd9bd9cd9cdacdacdaddacdadeadeadeadebdebdebdebd",
  "c63c63c63c63c63c63c62c62c63c63c64c51c62c87c88c88c88a65c77c76943c64c75d86e87d75c75c86c76c76c76c76e86f96fa7fa8fb9fb9fa9fb9fb9fb9fbafbafcafcbfccfdcfdcfdcfccfcbfbafbafbafbafaafaafaafaafa9fa9fa9fa9fa9f98f98f98fa8fa9fa9fa9fa9fbafcbfccfccfccfccfbbe99e98d76c65d66d66e88e98e88e88e88e88e98e88e88e87d87d87d87d77c76c76c77c77c78c9bc79c35411511300300300511722823c68c68c69c7ac7ac8ac8ac8bc8bc8bc9bd9cd9ddaddadeadeaddaddadebddbedcedcedce",
  "c63c63c63c63c63c63c62c61c62c63c64c63c63c88c89c89c89b66c88b76521732c75d86e97e96d96c85c64c75c76c76d75f96f97fa8fa8fa8fa9fa9fb9fb9fb9fbafbafcbfcbfcbfccfccfccfccfcbfcbfcbfbbfbafbafa9fa9fa9fa9fa9fa9fa9f98f98f98fa8fa9fa9fa9fb9fbafbafcbfccfccfcbfbbe99d87d76d76d76e87e87e88e99e99e99e99e98e98e98e99e98e98e98d88d87d77c77c78c89c67b34622300400300200300611722611923c67a56c68c8ac8bc8bc8bc8bc8bc8bd9cd9deadeadebeebeebdeaddaddbddbedbedbe",
  "c63c63c63c63c63c63c62c51c62c64c64c75c76c87c88c89c89a66c88c77621621c75ea7d95c74c73d84c64c65c75c76c75e86f97fa7fa8fa8fa8fa9fb9fb9fb9fbafbafbafbafbafcbfcbfcbfcbfcbfcbfcbfbafbafbafbafa9fa9fa9fa9fa8f98e98fa9fa9fbafa9e98fbafbafb9fbafcbfccfcbfbafaae99d87c76d76d76e87e98f99f99fa9faafa9fa9fa9fa9ea9ea9e99e99e99e99d99d89d88c66b55833411200200200200611933722511511c57c67c79c8bc8bc8bc7bc8bd9cd9ce9dd9dd9deadebdebdebdeaddaddaddaddaddad",
  "c63c63c63c63c63c63c63c62c62c63c63c75c75c76c88c88c89a66c77c77721721c74ea6ea6c62d83ea6c74c75c75c75c75e86f97f97fa8fa8fa8fa8fa9fb9fb9fb9fb9fb9fb9fbafbafbafbbfbbfbafbafbafbafbafbafa9fa9fa9fa8fa8f98e98fa9fa9fbafbafbafbafbafa9fa9fa9fbafbafa9f98e98e87d87d87d76e76e87f98f98f98f98fa9f99f99f99f9af9af99f99f99f99e99e98d88c77c66843511411300200200200822c67c56822511834c79c58c69c8ac7ac7ac8bc8bd9cd9cd9ddaddadeadeaddaddaddadebeebedbedbd",
  "c63c63c63c63c63c63c63c62c62c63c64c75c63c63c76c78c89c89b66c88a55732953c96d96eb7fc8ec8c85c75c75c75c75e86f96f97fa7fa8fa8fa8fa8fa9fa9fa9fb9fb9fb9fbafb9fb9fbafbafb9fb9fb9fb9fa9fa9fa9fa9fa8fa8fa9e98e98fa8fa9fa8e87d76c86d86e87f97f87f97f97f87e86d76d76d76d87d87e86e98fa9fa9fa9fa9fa9fa9f99f98f99f99f99e99e99e98e98e98d87c76c66622621400200200200300722c79c78c56823301c58c7ac69c7bc8bc8ac7ac8bc8bd8cd9cdaddaddaddaddaddaddaddaddbedbedbd",
  "c63c63c63c63c63c63c62c62c62c63c74c74c62c63c75c76c88c9ac88c88c78c77a53931c86c96c95c74c53c75d85c75c75e86f96f96f97fa7fa8fa8fa8fa8fa9fb9fb9fb9fb9fb9fa9fa9fa9fa9fa9fa9fa9fa9fa9fa8fa9fa9fa9fa9fbafbae98e87e86d65c54c44c54c54c54c65d76e76e76d75d65c54c54c65d76d87d87e97e98fa9fa9fa9fa9faafaafa9fa9fa9f99e98e98e98e98e88d87c76c55622621511300200410300723c78c79c79c68a24b46c79c7ac69c7ac8bc8ac7ac7bc8bd9cd9cd9dd9dd9ddaddadd9ddaddaddaddad",
  "c61c61c61c61c61c61c61c61c61c63c64c63c63c61c63c65c66c89c9ac99c89c89c77c76733521510510821c75d86c75d86f97f97f97f97fa7fa7fa7fa7fa8fa8fa8fa9fb9fa9fa9fa9fa9fa9fa9fa9fa9fa9fa8fa8fa9fa9faafbafbbfbbfbbfbae98e87e87e76e87e87e87d76d65d65c64c64c54c54c43c43c54d65d76d87e87e98fa8fa9fa9fa9fa9fa9fa9fa9fa9fa9fa9e98e98e98e88d77c66c55721621511300300511511822c78c79c7ac69c69c57a46c6ac6ac69c7ac8bc7ac7bc8bd9dd9dd9dd9dd9dd9dd9dd9ddaddaddadd9d",
  "c80c80c80c70c70c70d71c60c60c61c61c60c60c61c64c76c77c77c89c89c78c78c77c77c77832931710720c75d86c75e86f97fa7fa7f97f97fa7fa7fa7fa7fa8fa8fa8fa8fa8fa8fa8fa8fa9fa8fa9fa9fa9fa9fa9fbafbafbafbbfcbfcbfbbfbafbafaafaafa9fa9ea9e87d76d65d76c65c64c54c54c54c55c65c76d87d87e97e98f98f98fa8fa9fa9fa9fa9fa9fa9fa9f99e98e98e98e87c76c66c65822611721511200511611612c67c79c7ac7ac7ac79c69c69c7ac79936c7bc7bc7ac8bd8cd9dd9dd9dd9dd9dd9ddaddaddadd9dd9c",
  "c80c80c80c80c80c71d82c71c70c70c60c70c60c61c74c77c88c77c78c88c77b54a43832b54c53b41920610c64c76d75e86f97fa8fa8fa7fa7fa7f97f97fa7fa7fa7fa8fa8fa8fa8fa8fa8fa8fa8fa8fa9fa9fbafbafbafbafbafbbfbbfbbfbbfbbfbafbafaafa9fa9e98e87d76d86e87e86c65c65c65c66c76c76d87d88e98e98e98f98f98f98fa8fa8f98f98f98f98f98e98e98e88e88d87c66c64c64b54732722521300933933833c79c68c69c7ac7ac6ac6ac69c69c69845c7ac8bc7ac8bc8bd8cd8cd9dd9dd9dd9ddadeadeadd9dd9c",
  "c80c80c80e91ec6fd9fd9fc6ea2d80d70c70c70c70c61c75c87c88c88c77c76c53931620510920b31b40b41c64c75e85e86f97fa8fa8fa8fa7fa7fa7fa7fa7fa7fa8fa8fa8fa8fa8fa8fa8fa8fa8fa9fa9fa9fa9fa9fa9fa9fbafbafbafbafbafbafaafaafa9f99f98f98f88e87e87f98e88e87d76c76c76c87d87d88e98e98e98e98e98f98f98f98f98f98f98f97e97e87e87e87e87e87c76c65c75c77c78a55c66a32933c67c67c55c68c69c69c6ac7ac69c7ac6ac69c68522b69c7bc7ac7ac7bd8cd8dd9dd9de9dd9dd9dd9dd9dd9dd9c",
  "c90c80d80fc6ffeffffffffefd6d80c70c70c70c60c50c62c75c76c89c88c65c54c53920610510930a41920a30c64e85f96f97fa8fa8fa8fa8fa8fa8fa8fa8fa8fa8fa8fa8fa8fa8fa8fa8fa8fa8fa9fa9fa8f98f98f98f98fa9fa9fa9f98f88e77e66e66e66e56e66e56e56e66e56e55e55e56d66d77d87d87d87d88d98e98e98e98e98e97e97e97e87e87e87e87e87e86e87e87d87d76c75c75c76c77c78b55c66c53c66c79c79c66c67c69c7ad7ac7ac6ac7ad8bc69c47522c6ac7ac7ac7ac7bd8cd8de9de9dd9dd8dd9dd9dd8dd8cd8d",
  "c93c80c80fb2fd8febfebfd9fb3d80c70c70c71c60c60c61c63c65c77c88c77b43c42b31820510820b30930820c53d75e86f97fa7fa8fa8fa8fa8fa8fa8fa8fa8fa8fa8fa8fa8fa8fa8fa9fa9fa8fa8fa8f98e87e87c65c55d65e55d44d23c23d23d34d34c23d24d24d24d24d34d34c34c34c44c44c44d66d77d87d87d87d87e98e98e97e87e87e87e86e86e86e86e76d76d76d76d76c75c75c75c65c76c76c56c78c65c65c77c79c78c68c69c69c69c69c6ac6ac7ac6ac69834c69c7ac7ac7ac7bd8cd8dd8dd8dd8dd8dd8dd8dd8dd8dd8d",
  "c94c91c80c80c81d82e92d81c70c70c70c71c72c62c60c61c62c63c52c63c63c52820930a30920610930930930820c64e85f96f97fa7fa8fa8fa8fa8fa8fa8fa8fa8fa8fa8fa8fa8fa8fa8fa8fa8fa8f98e97e87e87d76c55d45d45e55e56e56e56e56e56d45d45c45c34c23c23c23c23c23c13c23c23c34c45d66d76d76d76d87e87e87e86e86e86e86e86e76e76e76d76d76d76c65c75c75c75c64c65c65c66c68c78c76c66c67c69c79c79c69c6ac6ac6ac7ac6ad7bc69934c59c7ac7ac7ac7bd8dd8dd8dd8dd8dd8dd8dd8cd8dd8dd8d",
  "ca3c92c82c82c82c83c83c81c71c70c70c70c71c61c61c61c61c62c62c62c51c51930720b30b30710930c50b40c51c51c74e86f96f97fa7fa7fa8fa8fa8fa8fa8fa8fa8fa8fa8fa8fa8fa8fa8fa8f98f98f98f98fa9fa9fa9f99f88f77f67f67f67f78f78f89f78f67f67f56f56e56d45c34c34c23c12c13c23c44c65c65d76d76d76d86d76e86e76e76d76d75d76d76d76c65c65c76d87d98d98c76c64c65c66c77c78c77c66c77c78c79c79c69c7bc7bc7ad7bc6ac69c58a46c6ac6ac6ac7bd8cd8cd8cd8cd8dd8dd8dd8dd8cd8cd8cd8c",
  "ca1c91ca2c92c92c83c73c71c70c80c80c80c71c61c72c71c60c62c63c63c61c50c50b41710b40720930c51c62c51c50c51c64e85f96f97f97fa7fa7fa7fa7fa7fa7fa8fa8fa8fa8fa7f97f97f97f98fa8fa9fa9fb9fbafbafa9fa8f98f87f76f76f56f55f46f46f45f46f46f56f57f56f46f46e45d45c34c23c33c54c65d76d76d76d76d76e86d76d76d75d65d65c64c54c65c76d98ea9eaaea9e99c87c76c76c76c77c66c66c77c67c67c68c69c7bc7bc7bc6ac6ac58c59c69c6ac6ac6ad7cd8cd8cd8cd8cd8cd8cd8cd8cd8cd8cd8cd8c",
  "ca0cb1cc1cb1ca2c83c83c72c80c81c90c90c70c72c83c83c71c61c62c63c61c61c50c52a42930520941c62c62c62c50a40c52d74f86f97f97f97f97f97f97f97fa7fa7fa7fa7fa7fa7fa7f97fa8fa8fa8fa9fa9fa9fb9fb9fa9fa9fa8e98e87e86e75e65e54e44e44e44f45f45f45e34e34d34c34c44d55c65c66c65c65d76d76d76d76d76d76d76d75d65c64c54c54c65c65d87ea9eaaebaebaeaada9da9ea9c87c75c75c65c65c65c55c56c69c8bc8cc7bc6ac69c69c6ac6ac6ac6ad7bd7cd8cd8cd8cd7cd8cd8cd8cd8cd8cd8cd8cd8c",
  "cc0cc1cc1cb1ca2c84c84c92ca0c91c81c81c71c72c72c73c72c61c72c62c61c61c62c64c53720820c51c61c51b40820510620c63e75f86f96f96f97f97f97f97f97f97f97f97f97fa7fa8fa8fa8fa8fa8fa9fa9fa9fa9fa9fa9fa9fa9fa8fa8e97e86d75d65c54c54c54c54c44c54d54c54c54c54c65c65d76d76d76d76d76d76d76d76d76d75d65c65c54c54c65c76c65c75e98ea9fbafbaebaebaea9dbadbbd99c87c76c75c64c64c66c67c69c8bc7bc7bc6ac69c69c69c6ad7bd7cd7cd7cd7cd7cd7cd7cd7cd7cd7cd8cd7cd8cd8cd8c",
  "bb0cb0ca0c91c92c85c85c82c90c91c92c72c71c72c83c73c72c72c72c72c61c61c63c65b42820c40c50a30b40510620c50b50c52c64d74e85f86f96f97f97f97f97f97f97f97fa7fa8fa8fa8fa8fa8fa9fb9fb9fb9fb9fb9fbafb9fb9fb9fa9fa8f98e87e86e86d76d75d65c64c54c54c64c65c65d76d76d76d76d86d76d76d76d65d65d65c64c54c54c64c76c76d87d87ea9ebafbafbafcbebaeaaea9daaebbdaac88c86c86c76c78c8ac8ba69c8bc7ac8bc7ac6ac6ac6ac6bd7bd7bd7cd7bd7cd7cd7cd7cd7cd7cd7cd7cd7cd7cd7cd7c",
  "cb0cb0ca0c90c91c94c84c81c80c90c81c71c72c82c81c72c72c61c72c72c61c62c75c64c42c41c74c62c61b51a40830930a40c51c63c64d64e75f85f86f96f96f96f97f97f97f97fa7fa7fa8fa8fa8fb9fb9fb9fb9fbafbafcafcbfcbfcbfbafbafbafa9fa9fa8fa8f98e97e87e86e86e86d86d87d87d87d76d76d76d76d75c65c64c54c54c43c53c65c76d98ea9fbafbafcbfcbfcbfcbfcbebaea9d98ebaecbebac88c86c86c89c8bc8bc8bc8cc8cc8bc8ac79c6ac6ac6ac6bd7bd7bd7bd7bd7bd7bd7bd7bd7bd7bd7bd7bd7bd7bd7bd9c",
  "cb1cb0cb0ca0c90c83c83c71c70c80c81c81c82c92c92c71c72c61c61c62c62c75c66c65c63c61c62c73c73c63b62720720820b41c64d74d74d64e74e75f85f85f86f96f96f96f97f97f97fa7fa8fa8fa9fb9fb9fb9fbafcafcbfcbfcbfcbfcbfcbfcbfbbfbafbafbafbafa9fa9fa9ea9e98e98e98e97e87d87d76d76d75c65c64c54c54c43c54c76d98fbafcbfcbfcbfcbfccfcbfcbfcbfcbfbaea9d99eaaebbda9c98c88c99c9bc9cc9cc9cc8cc8cc89c87c87c78c69c69c6ac6ac6bc6bc7bc7bc7bc7bd7bd7bc7bc7bc7bc7bc7bd9bebc",
  "cb0ca0ca0ca0c90c83c83c81c80c70c81c81c82c82c82c71c72c72c71c62c64c76c77c76c74c72c72c72c72c73c73c62c51720721c64d75d75d74d64d64e64e74e75f85f85f86f86f86f97f97fa7fa8fa8fa8fa9fb9fb9fbafbafcbfcbfcbfcbfcbfcbfbafbafbafbafbafbafbafa9fa9fa9ea9e98e98e87d87d76d76c65c65c54c54c76c88ebbfccfccfccfdcfccfccfccfccfcbfcbfcbfcbfbaeaad99d99eaad99d99c88c8ac9bc8bc8bc8bc8bc88c86c86c96c96a75c75c66c78c7ac7ac7bc7bc6bc6bc6ac6ac6bc6bc7bc7ad9bebcecc",
  "ca0c90c80c80c81c82c82c70c70c70c70c70c71c71c81c71c73c73c73c75c76c77c76c64c62c71c71c82c82c71c72c72c72c62c62c64d85e85e85d75d64d64d64d64e64e74e75e75e85f86f96f97f97fa7fa8fa8fa8fb9fb9fb9fbafbafbafbafbafbafb9fa9fa9fa9fa9fa9fa9fa9fa9fa9e98e98e98e87d87d76c65c65c76d98ebbfccfccfdcfdcfddfdcfdcfdcfdcfdcfccfcbfcbfcbfbafb9ea9d98d98d99d98d99c87c78c79c7ac8bc9bc99c86c86ca7cb7aa6763963a63c85cb6ab68a5895a98caac9bc9bc8bc8bc8ac89ebbebcecc",
  "c91c81c81c81d81ea3fb4fb4ea2e90d80c70c71c71c80c71c73c74c75c76c76c75c74c72c82c82c83c83c82c71c82c82c71c71c61c64e85e85e85e86e85d75d64d64d64d64d64e64e75e75e75e86f86f97f97fa7fa8fa8fa8fa8fa8fa9fa9fa9fa9fa9fa8fa8fa8fa8fa9fa8fa8fa8f98e98e98e87e87e87d76c65c87ebafccfdcfdcfddfddfddfddfddfdcfdcfdcfdcfdcfcbfcbfbafb9ea8e98e87d87d98d98d98c98c76c66c78c79c89c88c86c96ca7bc7ab7995773b74c85ca6bc7ac68a46837937a58b79c89c8ac8ca8da9ecbebbecc",
  "c82c81c80e90fc4fecffefffffdfc5e90c70c70c80c80c71c74c75c76c76c75c73c72c82ca3c93c82c82c71c82c93c82c71c70c60c63d75e85e96f96e96e86e75e74d64d64d64d64d64d64e64e64e75e75f86f86f97f97f97f97f97f97f97f97f97f97f97f97f98f98f98f98f98f97f97e87e87e87e86d75d87fcbfdcfdcfdcfddfddfddfddfddfddfdcfdcfdcfcbfcbfcbfcafbaea9e98e97d87d76d87d98d99d88c87c54c76c65b54c76c86c96ca7c96985985753963b74c85c96cc79a56837949c79c88b78b69b7cb9c99dbaebbebcebc",
  "c94c82c81e91fc4febffeffefecfc5e90d80c70c70c72c74c64c64c74c84c93c83c72c82c93c93c82c72c72c93c81b70c81c81c71c63e75e85e96f97f97f96e96e85e75e75d64d64d64d64d64d64d64d64d64e64e75e75e75f86f86f86f86f86f86f86f86f86f87f87f87f87f86e86e86e86e76e76e98fbbfccfdcfddfddfddfddfddfddfddfdcfdcfdcfcbfcbfcbfcafbafb9ea9e98e97e97d87d87e97d87d87c87c87c65c65831a53c86c86c96ba6a74c75c75853752651b94c95cb5993983aa4bc7ac79a5984a95c98ca9ebbebbebbebc",
  "ca3c92c91c80d91ea2ea2ea2d91e90d80c70c71c73c74c64c72c72c92ca3ca3ca3ca3c93c83c83c82c83c83c72c61c60c70c70c71c73e85e85e96f97fa7fa7f97f96e96e86e85d75d64d64d54d64d64d64d64d64d64d54d54d64d64e64e64e64e64e65e75e75e75e75e75e75e75e75e65d65e87fcbfdcfdcfdcfddfddfddfddfddfddfdcfdcfdcfcbfcbfcafbafbafbaea9ea8e98e97e97d87d87d86d76d75c65c76c76c54a42621c76c86c96c96a74953a53a53742421431ca5c95ca5b93b93cb5cc7bc8aa5972c95c98daaebbebbebbecc",
  "ca0ca0c90c81c82c83c81c80c80c70c70c62c63c73c73c72c71c82ca3cb4ca4c92cb1cc2ca1c81c71c83c72c71c71c60c60c60c61c74e85e85f96f97fa7fa7fa7fa7f97f96e86e86e75d75d64d64c53c53d54d64d64d64d54d53c53c53c53c53d53d53d54d54d54d54d54c54c53d64e97fcbfccfdcfdcfdcfddfddfddfddfdcfdcfdcfccfcbfcbfcafbafb9ea9ea9ea8e98e97d87d87d87d86d76d76c65c65c65c76c87c75832621c76c87ca7ba6a73952531632c54b53b73c95ca5cb4882983cb6cc8cc8a95972c96c98daaebaebbebbebb",
  "ca0ca0c90c90c82c83c81c90c80c70c62c63c72c71c70c60c60c82ca4ca4c95cb4cb1aa0ba0c80c71c71c71a70a80c80c60c60c72d74e85e96f96f97f97fa7fa7fa8fa8fa7f97e96e96e86e85d75d64d64c53c53c53c53c53c53c53c53c53c53c53c53c53c53c43c42c42c65ea8fbafcbfdcfdcfdcfdcfdcfdcfdcfdcfdcfdcfcbfcbfcbfcafbafbaeb9ea8e98e98e97d87d87d87d86d76d75d75d65c65c65c76d77d87c76a42511c66c76c86ba5b84c84852852a53c64c74c95ca5983752862a94ba5cb5ba4ba4c95c97da9ebaebbebbebb",
  "ca0ba0cb0cb0c93c84c82c80c71c62c62c72c80c90c70c60c60c60c80c81c91c90c90a90980980c70c60960860970970c71c73d74d74e85e96f97f97f97fa7fa7fa8fa8fa8fa8fa7f97e96e86e86e75d75d64c54c53c53c43c43c42c42c43c43c43c42c42c42c42c54e98fbafcbfccfdcfdcfdcfdcfdcfdcfdcfdcfdcfdcfccfcbfcbfcafbaeb9ea9ea8e98e97d87d87d87d86d76d76d65c65d75d75d75d65c65c65c65c76c75932c55c77c76c86c86873873862641962c84c85c95862641641641651872ba4bb4ca6c98da9ebaebaebbebb",
  "a90ba0cb0ca0c83c84c81c80c71c71c71c71c80c80c60c60c60c60c61c71c80b80b80a80870970c70b70c70c70b70c81c83c74e85e85e85e86f96f97fa7fa7fa7fa8fa8fa8fa8fa8fa8fa7f97e97e86e75d75d64d64c54c53c53c53c53c43c42c42c41c41c42c53e98fbafcbfcbfccfccfdcfdcfdcfddfddfdcfdcfdcfdcfccfcbfcbfbaeb9ea9e98e97d87d87d86d86d76d75c65c65d65d65d65d65c65c54c54c54c75c86c86c75c67c79c88c76c75b74b74862962b72c74c74b84762761872a82a82a82a92981ca5c97da9daaebaebbebb",
  "c90ca0cb0ca0c93c94c92c70c71c71c90c90c80c71c60c60c60c60c60c61c70970860860860b70c80a80c80c70c72c73d84d85e85e85e85e96f96f97fa7fa7fa7fa8fa8fa8fa8fa8fa7fa7fa7f97f97f97e86e86e86d75c64c54c54c53c53c53c42c42c42c53d86fb9fb9fcafcbfcbfdcfdcfdcfdcfddfddfdcfdcfdcfdcfcbfcbfbaeb9ea9e98e97d87d86d76d76d75c65c65c65c65c65c65c54c54c54c65c76c75c86c75c74c75c76c68c78c78c66c75c75c74c63c73c74c74972761982ca4ca5ca4c93c91ca2ca3c85ea8da9dbaebaebb",
  "ca0ca0cb0cb0c93c84ca1c70c71c80c90c90c70c60c60c60c60c61c60c61c60b70960860860c82c72c73c74c74d85e95e95e85e96e96e86e96f97fa7fa7fa7fa7fa8fa8fa8fa8fa8fa7fa7fa7fa7f97f97f97e96e86e86d75d75c64c64c64c54c53c53c53c64fa8fb9fb9fbafcbfcbfdcfdcfdcfddfddfdcfdcfdcfdcfcbfcbfcafbaea9e98e97d87d87d86d75d65c65c65c65c65c54c54c54c54c65d65d76c75c64c64c74c74c75c85c76c76c66c66c65c64c74c74c74c73c73c82c82c81c92c94c94c83c82c93cb4ca5c97da9daadaaeba",
  "ca0ca0cb0ca0c82c83c91c80c71c80c81c71c71c72d82e82f92e62c42c42c32c32c53c74c85d85e85e85e85e85e96ea6ea6e85e96e96e96e96f97fa7fa7fa7fa7fa7fa8fa7fa7fa7fa7fa7fa7fa7f97f97f97e96e86e86e86d75d75c64c64c64c64c64c64f97fb9fbafcafbafcbfcbfdcfdcfdcfdcfdcfdcfdcfdcfccfcbfbafbaea9ea8e98d87d87d87d76d75d65c64c54c54c54c54c54c54c54c54c54c54c74c73c63c63c75c75c85c84c74c64c64c64c63c62c72c73c73c72c82c82c80c70c81c82c82b72b92cb4ca4c96d98da9daadaa",
  "c81c81c90c91fc3fd5fd5fc5fb5fb5fb6fa6f96f97f96f96f85f33f34e44e75e96e97ea7ea7ea7e97e96e96e96e96e97fb7ea6e96f97f96f96f97fa7fa7fa8fa8fa8fb8fa8fa8fa8fa7fa7f97f97f97f97f96e96e96e86e86e85d75d75d64c64c64c64e87fa8fb9fcafcafbafcafcbfdcfdcfdcfdcfdcfdcfdcfdcfccfcbfbafbaea9ea8d98d87d87d86d75c65c54c54c53c43c43c54c44c43c43c43c64ca6b95c95c73c74c74c74c64c73c74c73c73c83c73c73c72c71c71c71c71c70c70c70c81c82a82862872ca3ca3c94ea6ea8da9daa",
  "f95fb4fc4ed4ed5fd7fa9f78f98f97fb8fb8f97f87f87f77f45f23e55e97fa8fa8fa8fa8fa7fa7fa7ea7e97fa7fa7fa7e96fb7ea7fa7fa7f96f96f97fa7fa7fa8fb8fb8fb8fb8fb8fb8fa8fa8fa8f97f97f97e96e96e86e86e85d75d75d75d75d75d86ea8fa8fb9fcafcbfcafcbfdcfdcfdcfdcfdcfdcfdcfdcfdcfdcfcbfcbfbaebaea9ea9d87d87d76c65c54c43c43c43c43c43c43c43c54c66c76c76c86c96ca5c73c74c73c63c63c74c74c72c72c82c82c71c71d81fb4fb4e80c60c70c70c82c93b83861861ca2ca3ca3c95c97da9da9",
  "fc7fc6fd5fc4fc4fc9f89f99fc8fc5fb7fb8f98f87f88f98e66d54ea8fb9fb8fb8fb8fa8fa8fa8fa7fa8fa7fa7fa7fa7fa7fa7fb7fb7fa6fa7f97f97fa7fa7fa8fa8fa8fb8fb8fb9fb9fb8fb8fa8fa8fa8fa8fa8fa7f97f97e97e96e96e96e96e97e96f97fa8fb9fcafcafbafcbfdbfdcfdcfdcfdcfdcfdcfdcfdcfdcfcbfcbfcbfcbfcbebad98d87d76c54c43c43c43c43c43c43c55c66c77c77c77c77c77c87c77c76c76c75c74c74c74c74c84c83c82c82ea2fd9ec7d83fd8fb2c70c70c70c81c82c81950960c93c94ca4cb4c96d97da8",
  "f89f99fbbfdbfbaf99f79fcbfc9f99f88f78f56f56f56f55d43d76fa8fb9fb9fb9fb8fb8fb8fb8fb8fb8fa8fa8fa8fa7fa8fa8fa7fc8ea6fa7fa7fa7fa7fa7fa7fa8fa8fa8fa8fa8fa8fa8fa8fa8fa8fa8fa8fa8fa7fa7f97f97e97e97e97e97e97e97e97fb8fb9fcafcbfbafcafcbfdcfdcfdcfdcfdcfdcfdcfdcfdcfcbfcbfcbfcbfcbfcbfbad87c54c44c43c43c44c55c66c77c77c77c77c77c77c77c77c87d88d88d98d99d98c87c86c86c85c83c83c72e81fb3fb3c70d80d80c70c60c70c71c71a51730851ca4cb6cb5882a83c85d97",
  "fbbf89f78f78f68f67f68f89faafa9fb7fb8fa9fa9fbae98c54e86fa8fb9fb9fb9fb9fb9fb9fb9fb9fb8fb8fb8fb8fb8fb8fa8fa7ea7fb7fc7fc9fb9fb8fa8fa7fa8fa8fa8fa8fa8fa8fa8fa8fb8fa8fa8fa8fa7fa7fa7fa7fa7f97f97e97ea7e97e97e97fb9fb9fcafcbfcafcafcbfdcfdcfdcfdcfdcfdcfdcfdcfdcfcbfcbfcbfcbfcbfcbfbae98c54c54c65c76c77c77c77c77c77c77c77c77c77c77d87d88d88d98d99d99d99d99d99d99d99c87d85c73c72c70c70c61c42c42d43d43c43c42c42c42c42b52c94cb5873431531a73c96",
  "faaf79f89fbafbbf78f68faafbbfbafa9f88f78f77f66e55d64e86ea8fb9fb9fb9fb9fb9fb9fb9fb9fb9fb9fb8fb9fb9fb9fb8fb8fb9fc9fb6fc8fb7fc9fc9f96fa7fa8fa8fa8fa8fa8fb8fc8fdbfcbfa8fa7fa7fa7fa7fa7fa7fa7fa7eb8ea7e96ea6e96fa8fb9fcafcafcafbafcbfdcfdcfdcfdcfdcfdcfdcfdcfdcfcbfcbfcbfcbfcbfcbfbae98c76c77c77c77c77c77c77c77c77c77c77c87d87d87d87d88d98d98e99d99d99d99daadaadaad9ae99f88f77f54f43f45f35f35f35f45f46f46f46f56e46e45d45c44c44c34c44c53c94",
  "f89fa9fc8fd7fc6fb9f99f78f78f78f88f88f88f88f78f66d54e86ea8fb9fb9fb9fb9fb9fb9fb9fb9fb9fb9fb9fb9fb9fb9fb8fb8fb8fcafdaeb7fb7fa6fc9ea6fb7fa7fb8fb8fa8fb8fb6fcafedfeeecae86fa8fb9fb9fa7fa8fb8fb8fb7f94e95ea6ea6fa7fb9fbafcafcafcafcbfdcfdcfdcfdcfdcfdcfdcfdcfdcfdbfdbfdbfcbfcbfcbfbaea9d87c77c77c77c77c77c77c77c77c77c87d87d87d88d88d98d98d98d98d98d98e99ea9e89e67f46f35f35f35f24f35f35f35f35f35f45f45f46f46f46f46f46f46f46f46f56f56f56e56",
  "fc5fc3fc3fc4fb5fa6fb8fb9fb9fbafb9fa8f97f97f86f76e65e86e97fa8fb9fb9fb9fb9fb9fb9fb9fb9fb9fb9fb9fb9fb9fb9fb9fb8fb9eb7da8da7fb7fa5fa6ea6ea6fdbfedfdcfcafb7ea7ea6eb8fcaea8fecfedfdbfcbea7ea6fa6fc8fb8eb7fa6e96fa7fb8fb9fcafcafcafcbfdcfdcfdcfdcfddfdcfdcfdcfdcfdcfdcfdcfdbfcbfcbfcbfbaea9c77c77c77c77c77c77c77c87c87d87d88d88d88d98d98d98d98d88d88e88e77f56f45f35f34f34f24f24f24f35f46f35f45f45f45f45f46f46f46f46f46f46f46f46f46f56f56f56",
];

// "HAPPY BIRTHDAY" aur naam ka ASCII banner. Naam badalna ho to mujhe bol dena, naya bana dunga.
const BANNER_TOP: string[] = [
  " _   _    _    ____  ______   __  ____ ___ ____ _____ _   _ ____    _ __   __",
  "| | | |  / \\  |  _ \\|  _ \\ \\ / / | __ )_ _|  _ \\_   _| | | |  _ \\  / \\\\ \\ / /",
  "| |_| | / _ \\ | |_) | |_) \\ V /  |  _ \\| || |_) || | | |_| | | | |/ _ \\\\ V / ",
  "|  _  |/ ___ \\|  __/|  __/ | |   | |_) | ||  _ < | | |  _  | |_| / ___ \\| |  ",
  "|_| |_/_/   \\_\\_|   |_|    |_|   |____/___|_| \\_\\|_| |_| |_|____/_/   \\_\\_|  ",
];
const BANNER_NAME: string[] = [
  "  _____  ____  _     _    _ ",
  " / ____|/ __ \\| |   | |  | |",
  "| |  __| |  | | |   | |  | |",
  "| | |_ | |  | | |   | |  | |",
  "| |__| | |__| | |___| |__| |",
  " \\_____|\\____/|______\\____/ ",
];
const NAME_SCALE = 1.45; // naam ka size (upar wali line se kitna bada)

// cake: har row (text, kis type ki row hai)
const CAKE_ROWS: [string, string][] = [
  ["          !   !   !          ", "candle"],
  ["          |   |   |          ", "candle"],
  ["       (~~~~~~~~~~~~~)       ", "frost"],
  ["       | * o * o * o |       ", "deco"],
  ["       '-------------'       ", "base"],
  ["   (~~~~~~~~~~~~~~~~~~~~~)   ", "frost"],
  ["   | o ~ o ~ o ~ o ~ o ~ |   ", "deco"],
  ["   |#####################|   ", "sponge"],
  ["   '---------------------'   ", "base"],
  ["\\___________________________/", "plate"],
];
const CANDLE_OFFS = [-4, 0, 4]; // candles cake ke beech se kitne akshar door hain
const CAKE_W = 29;

type Props = {
  caption?: string;
  color?: string;
  background?: string;
  petals?: number;
  className?: string;
  music?: string; // public folder wali mp3 ka path
};

function startAscii(
  canvas: HTMLCanvasElement,
  opts: {
    background: string;
    petals: number;
    audio: HTMLAudioElement | null;
  },
): () => void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return () => {};
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const FONT =
    'ui-monospace, "DejaVu Sans Mono", Menlo, Consolas, "Courier New", monospace';
  const PINKS = [
    "#ffc2d9",
    "#ff8fb8",
    "#ffd9e6",
    "#fff0f5",
    "#ff6fa5",
    "#f9a8d4",
  ];
  const PETAL_CH = ["*", "o", "@", "%", "&", "~", "°", "•"];
  const DECODE = "01#%&@*+=<>?/\\|{}[]ABCDEFGHJKLMNPQRSTUVWXYZ";
  const ASPECT = (COLS * 0.6) / (ROWS * 1.09);
  const BCOLORS = [
    "#ff4d86",
    "#ffb869",
    "#7fd6ff",
    "#b69cff",
    "#ffe27a",
    "#ff8fb8",
    "#7dffb2",
  ];
  const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
  const audio = opts.audio;
  const tryPlay = () => {
    if (!audio || !audio.paused) return;
    audio.play().catch(() => {
      audio.muted = true; // muted autoplay hamesha allowed hai
      audio.play().catch(() => {});
    });
  };

  // ---- har akshar ka rang (data me hi baked hai)
  const flat = COLORS.join("");
  const colorStr: string[] = [];
  const litIdx: number[] = [];
  for (let i = 0; i < COLS * ROWS; i++) {
    const r = flat[i * 3];
    const g = flat[i * 3 + 1];
    const b = flat[i * 3 + 2];
    colorStr.push(`#${r}${r}${g}${g}${b}${b}`);
    if (LINES[(i / COLS) | 0][i % COLS] !== " ") litIdx.push(i);
  }

  const base = document.createElement("canvas");
  const bctx = base.getContext("2d")!;
  let W = 0,
    H = 0,
    ox = 0,
    oy = 0,
    pw = 0,
    ph = 0;
  let cw = 0,
    ch = 0,
    dpr = 1,
    fs = 10;
  let raf = 0,
    alive = true,
    visible = false,
    t0 = 0,
    last = 0,
    tNow = 0;

  const rand = (i: number) => {
    const s = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
    return s - Math.floor(s);
  };

  // ---- petals + dil
  type P = {
    x: number;
    y: number;
    z: number;
    vy: number;
    ph: number;
    sw: number;
    c: string;
    ch: string;
    heart: boolean;
  };
  let ps: P[] = [];
  const spawn = (p: P | null, anywhere: boolean, heart = false): P => {
    const o: P = p ?? {
      x: 0,
      y: 0,
      z: 0,
      vy: 0,
      ph: 0,
      sw: 0,
      c: "",
      ch: "",
      heart,
    };
    o.heart = heart;
    o.z = 0.45 + Math.random() * 0.55;
    o.x = Math.random() * W;
    o.y = heart
      ? H + 10 + Math.random() * H * 0.5
      : anywhere
        ? Math.random() * H
        : -10 - Math.random() * H * 0.3;
    o.vy = heart ? -(14 + Math.random() * 22) : 10 + Math.random() * 26 * o.z;
    o.ph = Math.random() * 6.28;
    o.sw = 6 + Math.random() * 16;
    o.c = heart
      ? Math.random() < 0.5
        ? "#ff4d86"
        : "#ff9ec4"
      : PINKS[(Math.random() * PINKS.length) | 0];
    o.ch = heart ? "♥" : PETAL_CH[(Math.random() * PETAL_CH.length) | 0];
    return o;
  };
  const buildParticles = () => {
    const n = Math.round((opts.petals * W) / 560);
    ps = [];
    for (let i = 0; i < n; i++) ps.push(spawn(null, true));
    if (opts.petals > 0)
      for (let i = 0; i < 7; i++) ps.push(spawn(null, true, true));
  };

  type S = { i: number; born: number; life: number };
  const sparks: S[] = [];

  let px = -999,
    py = -999,
    pStrength = 0,
    pTarget = 0;

  const font = (size: number, weight = 600) => `${weight} ${size}px ${FONT}`;

  const drawBase = () => {
    bctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    bctx.clearRect(0, 0, pw, ph);
    bctx.font = font(fs);
    bctx.textAlign = "center";
    bctx.textBaseline = "middle";
    for (const i of litIdx) {
      bctx.fillStyle = colorStr[i];
      bctx.fillText(
        LINES[(i / COLS) | 0][i % COLS],
        (i % COLS) * cw + cw / 2,
        ((i / COLS) | 0) * ch + ch / 2,
      );
    }
  };

  // ---- ballons (ASCII)
  const BALLOON = [
    "   ,@@@,   ",
    " ,@@@@@@@, ",
    " @@@@@@@@@ ",
    " @@@@@@@@@ ",
    " `@@@@@@@' ",
    "   `@@@'   ",
    "     V     ",
    "     }     ",
    "     {     ",
    "     }     ",
  ];
  type B = {
    x: number;
    y: number;
    vy: number;
    ph: number;
    sw: number;
    s: number;
    c: string;
  };
  let bs: B[] = [];
  const spawnBalloon = (b: B | null, anywhere: boolean): B => {
    const o: B = b ?? { x: 0, y: 0, vy: 0, ph: 0, sw: 0, s: 1, c: "" };
    o.s = 0.8 + Math.random() * 0.7;
    // beech me chehra hai, isliye ballon zyadatar dono kinaron par
    o.x =
      Math.random() < 0.5
        ? W * (0.05 + Math.random() * 0.2)
        : W * (0.75 + Math.random() * 0.2);
    o.y = anywhere ? Math.random() * H : H + 60 + Math.random() * H * 0.4;
    o.vy = -(18 + Math.random() * 26);
    o.ph = Math.random() * 6.28;
    o.sw = 8 + Math.random() * 14;
    o.c = BCOLORS[(Math.random() * BCOLORS.length) | 0];
    return o;
  };
  const buildBalloons = () => {
    const n = W < 600 ? 6 : 10;
    bs = [];
    for (let i = 0; i < n; i++) bs.push(spawnBalloon(null, true));
  };
  const drawBalloons = (t: number, dt: number) => {
    const fsb = Math.max(11, ch * 1.5);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (const b of bs) {
      b.y += b.vy * dt;
      const size = fsb * b.s;
      if (b.y < -size * BALLOON.length - 20) spawnBalloon(b, false);
      const x = b.x + Math.sin(t * 0.8 + b.ph) * b.sw;
      ctx.font = font(size, 700);
      const a = 0.9 * Math.min(1, t / 1.5);
      for (let i = 0; i < BALLOON.length; i++) {
        ctx.globalAlpha = i < 7 ? a : a * 0.6;
        ctx.fillStyle = i < 7 ? b.c : "#f3e6c8";
        ctx.fillText(BALLOON[i], x, b.y + i * size);
      }
      ctx.globalAlpha = a * 0.75;
      ctx.fillStyle = "#fff";
      ctx.fillText("o", x - size * 1.7, b.y + size * 1.2);
    }
    ctx.globalAlpha = 1;
  };

  // ---- HAPPY BIRTHDAY GOLU banner
  const BTW = BANNER_TOP[0].length;
  const BNW = BANNER_NAME[0].length;
  const BUW = Math.max(BTW, BNW * NAME_SCALE); // chaudai (akshar units me)
  const BUH = BANNER_TOP.length + 0.8 + BANNER_NAME.length * NAME_SCALE; // unchai (rows me)
  let bx = 0,
    by = 0,
    bcw = 1,
    bch = 1,
    bw = 0;
  const drawBanner = (t: number) => {
    const a0 = clamp01((t - 2) / 1.4);
    if (a0 <= 0) return;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const groups = [
      { rows: BANNER_TOP, s: 1 },
      { rows: BANNER_NAME, s: NAME_SCALE },
    ];
    let yy = by;
    groups.forEach((g, gi) => {
      const cwG = bcw * g.s;
      const chG = bch * g.s;
      const n = g.rows[0].length;
      const xG = bx + (bw - n * cwG) / 2;
      ctx.font = font(cwG * 1.7, 800);
      for (let r = 0; r < g.rows.length; r++) {
        for (let k = 0; k < n; k++) {
          const chr = g.rows[r][k];
          if (chr === " ") continue;
          const u = k / n;
          const sh = 0.6 + 0.4 * Math.sin(t * 2.2 - u * 7 + r * 0.3 + gi);
          ctx.globalAlpha = a0 * (0.6 + 0.4 * sh);
          ctx.fillStyle = `hsl(${(330 + u * 90 + gi * 20) % 360}, 95%, ${70 + sh * 12}%)`;
          ctx.fillText(chr, xG + k * cwG + cwG / 2, yy + r * chG + chG / 2);
        }
      }
      yy += g.rows.length * chG + (gi === 0 ? bch * 0.8 : 0);
    });
    ctx.globalAlpha = 1;
  };

  // ---- cake + candles + confetti + cake cutting
  let fsC = 12,
    cwC = 7,
    lhC = 13;
  const cake = { top: 0, h: 0, x0: 0, y0: 0, x1: 0, y1: 0 };
  let tapAt = -1, // kis time par tap hua (-1 = abhi nahi)
    revealAt = -1, // portrait reveal kab shuru
    splitBurst = false;
  const CUT_DELAY = 1.1; // candles bujhne ke kitni der baad kaatna shuru
  const CUT_TIME = 0.8; // knife upar se neeche
  const SPLIT_TIME = 1.2; // cake ke do tukde alag hote hain
  const REVEAL_GAP = 3.0; // tap ke kitni der baad portrait reveal
  const CANDLE_COL = ["#ff9ec4", "#fff4f8", "#9fd8ff"];
  const colorFor = (kind: string, k: number, chr: string): string => {
    switch (kind) {
      case "candle": {
        const i = CANDLE_OFFS.indexOf(k - (CAKE_W - 1) / 2);
        return CANDLE_COL[(i < 0 ? 0 : i) % CANDLE_COL.length];
      }
      case "frost":
        return k % 2 ? "#fff0f6" : "#ffc2d9";
      case "deco":
        return "|()'".includes(chr) ? "#ffe0ee" : BCOLORS[k % BCOLORS.length];
      case "sponge":
        return chr === "#" ? "#e8a860" : "#ffe0ee";
      case "base":
        return "#d9965a";
      default:
        return "#cfc4d6";
    }
  };

  type C = {
    x: number;
    y: number;
    vx: number;
    vy: number;
    life: number;
    max: number;
    c: string;
    ch: string;
    s: number;
  };
  let conf: C[] = [];
  const CONF_CH = ["*", "+", "o", "♥", "~", "•", "%"];
  const burst = (x: number, y: number) => {
    if (reduce) return;
    for (let i = 0; i < 80; i++) {
      const ang = -Math.PI / 2 + (Math.random() - 0.5) * 2.6;
      const sp = 140 + Math.random() * 340;
      conf.push({
        x,
        y,
        vx: Math.cos(ang) * sp,
        vy: Math.sin(ang) * sp,
        life: 0,
        max: 1.6 + Math.random() * 1.2,
        c: BCOLORS[(Math.random() * BCOLORS.length) | 0],
        ch: CONF_CH[(Math.random() * CONF_CH.length) | 0],
        s: 10 + Math.random() * 10,
      });
    }
  };
  const drawConfetti = (dt: number) => {
    if (!conf.length) return;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (let i = conf.length - 1; i >= 0; i--) {
      const p = conf[i];
      p.life += dt;
      if (p.life >= p.max) {
        conf.splice(i, 1);
        continue;
      }
      p.vy += 520 * dt;
      p.vx *= 0.992;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      ctx.globalAlpha = clamp01(1 - p.life / p.max);
      ctx.fillStyle = p.c;
      ctx.font = font(p.s, 700);
      ctx.fillText(p.ch, p.x, p.y);
    }
    ctx.globalAlpha = 1;
  };

  const drawCake = (t: number) => {
    const aIn = clamp01((t - 0.4) / 1.0);
    if (aIn <= 0) return;
    const blown = tapAt >= 0;
    const cutStart = tapAt + CUT_DELAY;
    const splitStart = cutStart + CUT_TIME;
    const cutP = blown ? clamp01((t - cutStart) / CUT_TIME) : 0;
    const splitP = blown ? clamp01((t - splitStart) / SPLIT_TIME) : 0;
    if (splitP >= 1) return;
    const ease = splitP * splitP;
    const a = aIn * (1 - clamp01((splitP - 0.35) / 0.65));
    const cx = W / 2;
    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.globalAlpha = a;
    ctx.font = font(fsC, 700);
    for (let r = 0; r < CAKE_ROWS.length; r++) {
      const [txt, kind] = CAKE_ROWS[r];
      const y = cake.top + r * lhC + lhC / 2 + ease * lhC * 2;
      for (let k = 0; k < txt.length; k++) {
        const chr = txt[k];
        if (chr === " ") continue;
        const dx = k - (txt.length - 1) / 2;
        const side = dx <= 0 ? -1 : 1;
        ctx.fillStyle = colorFor(kind, k, chr);
        ctx.fillText(chr, cx + dx * cwC + side * ease * cwC * 7, y);
      }
    }
    // flames (jalti hui) ya dhuan (bujhne ke baad)
    const fy = cake.top - lhC * 0.1;
    for (let i = 0; i < CANDLE_OFFS.length; i++) {
      const x = cx + CANDLE_OFFS[i] * cwC;
      if (!blown) {
        const f1 = Math.sin(t * 11 + i * 1.9);
        const f2 = Math.sin(t * 17 + i * 3.1);
        const s = fsC * (1.5 + f1 * 0.18);
        ctx.shadowColor = "#ff9a3c";
        ctx.shadowBlur = fsC * 1.2;
        ctx.fillStyle = "#ffcf4a";
        ctx.font = font(s, 800);
        ctx.globalAlpha = a;
        ctx.fillText("^", x + f2 * cwC * 0.12, fy - s * 0.35);
        ctx.shadowBlur = 0;
        ctx.fillStyle = "#fff6c8";
        ctx.font = font(s * 0.55, 800);
        ctx.fillText("'", x + f2 * cwC * 0.1, fy - s * 0.2);
      } else if (t - tapAt < 2.2) {
        const e = t - tapAt;
        for (let j = 0; j < 3; j++) {
          ctx.globalAlpha = a * Math.max(0, 1 - e / 2.2) * 0.55;
          ctx.fillStyle = "#cfc7d8";
          ctx.font = font(fsC * (0.9 + j * 0.2), 600);
          ctx.fillText(
            j % 2 ? "~" : ".",
            x + Math.sin(e * 4 + i + j) * cwC * 0.7,
            fy - e * 34 - j * 9,
          );
        }
      }
    }
    ctx.shadowBlur = 0;
    // knife: beech se upar se neeche cheerta hai
    if (blown && cutP > 0 && splitP < 0.3) {
      const endY = cake.top + cutP * cake.h;
      ctx.font = font(fsC, 800);
      ctx.fillStyle = "#ffffff";
      ctx.shadowColor = "#ffd9e6";
      ctx.shadowBlur = fsC * 0.9;
      ctx.globalAlpha = 1 - splitP / 0.3;
      for (let y = cake.top - lhC; y < endY; y += lhC * 0.8) {
        ctx.fillText("|", cx, y);
      }
      ctx.fillText("v", cx, endY + lhC * 0.2);
      ctx.shadowBlur = 0;
    }
    // hint (tap se pehle)
    if (!blown) {
      ctx.font = `italic 600 ${Math.max(12, fsC * 0.95)}px Georgia, serif`;
      ctx.shadowColor = "#000";
      ctx.shadowBlur = 6;
      ctx.fillStyle = "#ffd9e6";
      ctx.globalAlpha = a * (0.65 + 0.35 * Math.sin(t * 2.4));
      ctx.fillText(" Cake Er Upor Tap kor✨", cx, cake.top - lhC * 2.4);
    }
    ctx.restore();
  };

  const layout = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = canvas.clientWidth;
    H = canvas.clientHeight;
    if (!W || !H) return;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);

    if (W / H > ASPECT) {
      ph = H;
      pw = H * ASPECT;
    } else {
      pw = W;
      ph = W / ASPECT;
    }
    ox = (W - pw) / 2;
    oy = (H - ph) / 2;

    base.width = Math.round(pw * dpr);
    base.height = Math.round(ph * dpr);
    cw = pw / COLS;
    ch = ph / ROWS;
    fs = ch * 0.92;
    drawBase();
    buildParticles();
    buildBalloons();

    // banner: portrait ke neeche, caption ke upar wali khaali jagah me
    const freeBot = H - 52; // caption ke upar
    let freeTop = oy + ph + 6; // portrait khatam hone ke baad
    // jagah bahut kam ho (jaise desktop) to portrait ke neeche ke khaali rows use karo
    if (freeBot - freeTop < 70) freeTop = oy + ph - ch * 8;
    const avail = Math.max(40, freeBot - freeTop);
    bcw = Math.min((W * 0.96) / BUW, avail / (BUH * 1.8));
    bch = bcw * 1.8;
    bw = BUW * bcw;
    bx = (W - bw) / 2;
    by = freeTop + Math.max(0, (avail - BUH * bch) / 2);

    // cake: poori screen ke beech me (cake-cutting intro)
    fsC = Math.max(
      11,
      Math.min(
        24,
        (W * 0.9) / (CAKE_W * 0.6),
        H / ((CAKE_ROWS.length + 6) * 1.05),
      ),
    );
    ctx.font = font(fsC, 700);
    cwC = ctx.measureText("M").width;
    lhC = fsC * 1.05;
    const cakeH = CAKE_ROWS.length * lhC;
    cake.h = cakeH;
    cake.top = H / 2 - cakeH / 2 + lhC;
    cake.x0 = W / 2 - (CAKE_W * cwC) / 2 - 24;
    cake.x1 = W / 2 + (CAKE_W * cwC) / 2 + 24;
    cake.y0 = cake.top - lhC * 3;
    cake.y1 = cake.top + cakeH + 24;
  };

  const REVEAL = 3.4;
  const frame = (now: number) => {
    if (!alive) return;
    raf = requestAnimationFrame(frame);
    if (!visible || !W) return;
    if (!t0) t0 = now;
    const t = (now - t0) / 1000;
    tNow = t;
    const dt = Math.min((now - (last || now)) / 1000, 0.05);
    last = now;
    if (tapAt >= 0 && !splitBurst && t >= tapAt + CUT_DELAY + CUT_TIME) {
      splitBurst = true;
      burst(W / 2, cake.top + cake.h / 2);
    }
    const rt = revealAt >= 0 ? t - revealAt : -1; // portrait reveal ka clock

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
    ctx.fillStyle = opts.background;
    ctx.fillRect(0, 0, W, H);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    if (!reduce) drawBalloons(t, dt); // portrait ke peeche

    const rev = rt < 0 ? 0 : reduce ? 2 : rt / REVEAL;

    ctx.save();
    ctx.translate(ox, oy);

    if (rt < 0) {
      // cake stage: portrait abhi nahi dikhega
    } else if (rev < 1) {
      const e = 1 - Math.pow(1 - rev, 2.2);
      const scanY = e * (ph + ch * 8);
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, pw, Math.max(0, scanY - ch * 6));
      ctx.clip();
      ctx.drawImage(base, 0, 0, pw, ph);
      ctx.restore();
      ctx.font = font(fs);
      const r0 = Math.max(0, Math.floor((scanY - ch * 6) / ch));
      const r1 = Math.min(ROWS - 1, Math.floor(scanY / ch));
      for (let r = r0; r <= r1; r++) {
        const k = (r - r0) / Math.max(1, r1 - r0);
        for (let c = 0; c < COLS; c++) {
          const i = r * COLS + c;
          if (LINES[r][c] === " ") continue;
          const flip = rand(i + Math.floor(t * 18)) < 0.55 * k + 0.1;
          ctx.fillStyle =
            k > 0.8
              ? "#fff"
              : flip
                ? PINKS[(i + Math.floor(t * 20)) % PINKS.length]
                : colorStr[i];
          ctx.globalAlpha = 0.35 + 0.65 * (1 - k * 0.3);
          ctx.fillText(
            flip
              ? DECODE[(rand(i * 3 + Math.floor(t * 25)) * DECODE.length) | 0]
              : LINES[r][c],
            c * cw + cw / 2,
            r * ch + ch / 2,
          );
        }
      }
      ctx.globalAlpha = 1;
    } else {
      ctx.drawImage(base, 0, 0, pw, ph);
    }

    if (rev >= 1 && !reduce) {
      const cyc = 6.5;
      const phs = ((rt - REVEAL) % cyc) / cyc;
      if (phs < 0.4) {
        const pos = -20 + (phs / 0.4) * (COLS + ROWS * 0.4 + 40);
        ctx.globalCompositeOperation = "lighter";
        ctx.font = font(fs);
        for (let r = 0; r < ROWS; r++) {
          const cc = pos - r * 0.4;
          for (
            let c = Math.max(0, Math.floor(cc - 9));
            c <= Math.min(COLS - 1, Math.ceil(cc + 9));
            c++
          ) {
            if (LINES[r][c] === " ") continue;
            const f = 1 - Math.abs(c - cc) / 9;
            ctx.globalAlpha = f * f * 0.75;
            ctx.fillStyle = "#ffe3ef";
            ctx.fillText(LINES[r][c], c * cw + cw / 2, r * ch + ch / 2);
          }
        }
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = "source-over";
      }

      if (litIdx.length && sparks.length < 36 && Math.random() < 0.6) {
        sparks.push({
          i: litIdx[(Math.random() * litIdx.length) | 0],
          born: t,
          life: 0.5 + Math.random() * 0.9,
        });
      }
      ctx.globalCompositeOperation = "lighter";
      for (let k = sparks.length - 1; k >= 0; k--) {
        const s = sparks[k];
        const a = (t - s.born) / s.life;
        if (a >= 1) {
          sparks.splice(k, 1);
          continue;
        }
        const x = (s.i % COLS) * cw + cw / 2;
        const y = ((s.i / COLS) | 0) * ch + ch / 2;
        ctx.globalAlpha = Math.sin(a * Math.PI);
        ctx.fillStyle = "#fff4f8";
        ctx.font = font(fs * (1 + Math.sin(a * Math.PI) * 0.6), 700);
        ctx.fillText(a < 0.5 ? "+" : "*", x, y);
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
    }

    pStrength += (pTarget - pStrength) * Math.min(1, dt * 8);
    if (pStrength > 0.02 && rev >= 1) {
      const R = 7;
      const gc = (px - ox) / cw,
        gr = (py - oy) / ch;
      ctx.font = font(fs, 700);
      for (
        let r = Math.max(0, Math.floor(gr - R));
        r <= Math.min(ROWS - 1, Math.ceil(gr + R));
        r++
      ) {
        for (
          let c = Math.max(0, Math.floor(gc - R));
          c <= Math.min(COLS - 1, Math.ceil(gc + R));
          c++
        ) {
          const dx = c + 0.5 - gc,
            dy = (r + 0.5 - gr) * 1.8;
          const d = Math.hypot(dx, dy) / R;
          if (d >= 1 || LINES[r][c] === " ") continue;
          const f = Math.pow(1 - d, 2) * pStrength;
          const i = r * COLS + c;
          const x = c * cw + cw / 2,
            y = r * ch + ch / 2;
          ctx.fillStyle = opts.background;
          ctx.fillRect(c * cw - 0.5, r * ch - 0.5, cw + 1, ch + 1);
          const nx = dx / (d * R + 0.001),
            ny = dy / (d * R + 0.001);
          ctx.fillStyle = colorStr[i];
          ctx.globalAlpha = 1 - f * 0.4;
          ctx.fillText(
            LINES[r][c],
            x + nx * f * cw * 2.6,
            y + ny * f * ch * 0.9,
          );
          ctx.globalCompositeOperation = "lighter";
          ctx.globalAlpha = f * 0.9;
          ctx.fillStyle = "#ffd6e7";
          ctx.fillText(
            LINES[r][c],
            x + nx * f * cw * 2.6,
            y + ny * f * ch * 0.9,
          );
          ctx.globalCompositeOperation = "source-over";
        }
      }
      ctx.globalAlpha = 1;
    }

    ctx.restore();

    drawBanner(rt);

    if (!reduce) {
      const wind = Math.sin(t * 0.35) * 14 + Math.sin(t * 0.9) * 5;
      for (const p of ps) {
        p.y += p.vy * dt * (W / 560);
        p.x += (wind * p.z + Math.cos(t * 1.3 + p.ph) * p.sw * 0.6) * dt;
        if (pStrength > 0.05) {
          const ddx = p.x - px,
            ddy = p.y - py,
            dd = Math.hypot(ddx, ddy);
          if (dd < 70) {
            p.x += (ddx / (dd + 1)) * 90 * dt;
            p.y += (ddy / (dd + 1)) * 90 * dt;
          }
        }
        if (p.heart ? p.y < -12 : p.y > H + 12) spawn(p, false, p.heart);
        if (p.x < -12) p.x = W + 8;
        if (p.x > W + 12) p.x = -8;
        const edge = p.heart
          ? Math.min(1, Math.max(0, p.y / (H * 0.25)))
          : Math.min(1, (H - p.y) / (H * 0.12));
        ctx.globalAlpha =
          Math.max(0, Math.min(1, edge)) *
          (p.heart ? 0.9 : 0.55 + p.z * 0.45) *
          Math.min(1, t / 1.2);
        ctx.fillStyle = p.c;
        ctx.font = font(ch * (p.heart ? 1.5 : 0.9 + p.z * 1.3), 700);
        ctx.fillText(
          p.ch,
          p.x + (p.heart ? Math.sin(t * 2 + p.ph) * 6 : 0),
          p.y,
        );
      }
      ctx.globalAlpha = 1;
    }

    drawCake(t);
    drawConfetti(dt);
  };

  const onMove = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    px = ((e.clientX - r.left) / r.width) * W;
    py = ((e.clientY - r.top) / r.height) * H;
    pTarget = 1;
  };
  // cake par tap: music shuru + candles bujhao + cake kaato + phir reveal
  const onDown = (e: PointerEvent) => {
    onMove(e);
    tryPlay(); // user gesture hai, isliye browser music allow karta hai
    if (tapAt >= 0 || tNow < 1.2) return; // cake abhi aa hi raha hai / ho chuka
    if (px >= cake.x0 && px <= cake.x1 && py >= cake.y0 && py <= cake.y1) {
      tapAt = tNow;
      revealAt = tNow + REVEAL_GAP;
      burst(W / 2, cake.top);
    }
  };
  const onLeave = () => {
    pTarget = 0;
  };
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointerleave", onLeave);
  canvas.addEventListener("pointerup", onLeave);
  const ro = new ResizeObserver(layout);
  ro.observe(canvas);
  // is page par pahunchte hi animation shuru (neeche scroll karke aane par intro dikhe)
  const io = new IntersectionObserver(
    (en) => {
      const v = en[0].isIntersecting;
      if (v && !visible) {
        t0 = 0;
        last = 0;
        sparks.length = 0;
        tapAt = -1;
        revealAt = -1;
        splitBurst = false;
        conf = [];
        tryPlay(); // autoplay: awaaz ke saath, warna muted
      }
      if (!v && visible && audio) audio.pause();
      visible = v;
    },
    { threshold: 0.5 },
  );
  io.observe(canvas);

  layout();
  raf = requestAnimationFrame(frame);

  return () => {
    alive = false;
    cancelAnimationFrame(raf);
    ro.disconnect();
    io.disconnect();
    canvas.removeEventListener("pointermove", onMove);
    canvas.removeEventListener("pointerdown", onDown);
    canvas.removeEventListener("pointerleave", onLeave);
    canvas.removeEventListener("pointerup", onLeave);
  };
}

export default function AsciiPortrait({
  color = "#f3e6c8",
  background = "#0c0710",
  petals = 70,
  className = "",
  music = "/ami-dur-hote.mp3",
}: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const mutedRef = useRef(false);
  const [muted, setMuted] = useState(false);
  useEffect(() => {
    if (!ref.current) return;
    let audio: HTMLAudioElement | null = null;
    if (music) {
      audio = new Audio(music);
      audio.loop = true;
      audio.preload = "auto";
      audio.volume = 0.8;
      audioRef.current = audio;
      OWN.add(audio);
    }
    patchPlay();
    // AUTOPLAY unlock: user ka pehla touch/click/key aate hi gana unmute hokar chalne lagta hai
    // Sirf tab jab ye section screen par ho. Dusre page/section par tap se gana nahi chalega.
    let onScreen = false;
    const vis = new IntersectionObserver(
      (en) => {
        const v = en[0].isIntersecting;
        if (v && !onScreen) takeOver(); // aate hi baaki gane pause
        if (!v && onScreen) giveBack(); // jaate hi wapas chalu
        onScreen = v;
      },
      { threshold: 0.5 },
    );
    vis.observe(ref.current);

    const events = ["pointerup", "touchend", "keydown", "click"] as const;
    const unlock = () => {
      if (!audio || !onScreen) return;
      audio.muted = mutedRef.current; // user ne mute button dabaya ho to uska hukm
      audio
        .play()
        .then(() => {
          events.forEach((ev) => window.removeEventListener(ev, unlock));
        })
        .catch(() => {});
    };
    events.forEach((ev) =>
      window.addEventListener(ev, unlock, { passive: true }),
    );

    const stop = startAscii(ref.current, { background, petals, audio });
    return () => {
      stop();
      vis.disconnect();
      if (onScreen) {
        onScreen = false;
        giveBack();
      }
      events.forEach((ev) => window.removeEventListener(ev, unlock));
      if (audio) {
        audio.pause();
        audio.src = "";
      }
      audioRef.current = null;
    };
  }, [background, petals, music]);
  const toggleMute = () => {
    const next = !muted;
    mutedRef.current = next;
    if (audioRef.current) audioRef.current.muted = next;
    setMuted(next);
  };

  return (
    <div
      className={className}
      style={{ position: "absolute", inset: 0, background, overflow: "hidden" }}
    >
      <style>{`
        @keyframes ascii-twinkle { 0%,100% { opacity: .75; text-shadow: 0 0 6px rgba(255,160,200,.3) } 50% { opacity: 1; text-shadow: 0 0 14px rgba(255,160,200,.8) } }
        @media (prefers-reduced-motion: reduce) { .ascii-cap { animation: none !important } }
      `}</style>
      <canvas
        ref={ref}
        role="img"
        aria-label="Birthday cake cutting intro, then a colourful ASCII art portrait with Happy Birthday banner and balloons"
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          display: "block",
          // pan-y: mobile par ungli se upar-neeche scroll chalta rahe (touchAction none se scroll atak jata tha)
          touchAction: "pan-y",
          userSelect: "none",
        }}
      />
      {music && (
        <button
          type="button"
          onClick={toggleMute}
          onPointerDown={(e) => e.stopPropagation()}
          aria-label={muted ? "Music chalu karo" : "Music mute karo"}
          style={{
            position: "absolute",
            top: "max(12px, env(safe-area-inset-top))",
            right: 12,
            zIndex: 2,
            width: 36,
            height: 36,
            borderRadius: "50%",
            border: "1px solid rgba(255,200,220,.35)",
            background: "rgba(12,7,16,.55)",
            color: "#ffd9e6",
            fontSize: 16,
            lineHeight: 1,
            cursor: "pointer",
          }}
        >
          {muted ? "🔇" : "🔊"}
        </button>
      )}
    </div>
  );
}
