import { create } from 'zustand';

/* Single Zustand store: draft / view / theme / settings / report.
   Persistence is handled by hooks (useDraft/useTheme) via Md2xShared.store,
   so the store itself stays synchronous and testable. */
export const useStore = create((set) => ({
  md: '',
  view: 'draft',            // draft | history | settings  (side panel: state switch, no router needed)
  editMode: 'edit',         // edit | preview
  capOpen: false,
  theme: 'minimal',         // minimal | console | paper | glass
  appearance: 'light',      // light | dark (console fixed dark, paper fixed light)
  lang: 'zh',
  fontSize: 'md',           // sm | md | lg
  wrap: true,
  h1Title: true,
  coverAuto: true,        // cover via precise sr-only input; not found = skip, no error
  coverKeepInBody: false, // also keep cover image in body (default: cover only, no duplicate)
  coverChoice: null,      // null=default first image | {kind:'none'} | {kind:'image',src,name} | {kind:'file',name,dataUrl}
  captionOn: true,          // write image alt as caption line under image
  tableToImage: true,       // render GFM tables to PNG instead of text
  uploadIntervalMin: 1,   // seconds, randomized pacing between image uploads
  uploadIntervalMax: 6,  // user: image interval 1-6s uniform random
  textSpeed: 'slow',      // text group pacing: slow=0.8-2.5s random
  folderName: '',           // connected local image folder
  autoFolderMatch: true,    // auto-match remembered folder from Markdown image paths
  defaultFolderName: '',    // settings: default image folder (remembered handle)
  rememberedFolders: [],    // [{name, dir, at}] from IndexedDB
  folderRestore: null,      // {dir, name} remembered but permission needs one click
  mdFileHint: '',           // dir hint from imported .md file path when browser exposes it
  mdFileName: '',           // imported .md file name; its handle locates the folder picker at its directory
  localTick: 0,
  verboseLog: true,       // detailed import log on/off
  logLevel: 'ERROR',       // DEBUG | INFO | WARN | ERROR
  lastLog: [],            // lines from most recent import
  imgProgress: null,        // {index,total,name,status,attempt}
  lastSegments: null,       // resolved segments of last import (for single-image retry)             // bump when local image registry changes
  report: null,             // {items, channel, ok} | null
  precheck: null,           // probe result shown as 预检结果 card
  history: [],
  search: '',
  toast: '',
  set: (patch) => set(patch),
}));
