import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
const en={nav:{features:'Features',blog:'Blog',shots:'Screenshots',install:'Install',download:'Download',tag:'Markdown to X Articles'},
hero:{t1:'Wrote it in Markdown?',t2a:'Put it in ',t2b:'X Articles',sub:'No more copy-pasting paragraph by paragraph. Title, formatting, images and cover go in, in the order you wrote them. Crop and Publish stay your clicks.',dl:'Download the zip',steps:'Install steps',meta:'Chrome extension v1.0.0 · Free · Runs locally · Collects nothing · Never publishes for you'},
shots:{title:'What it looks like',sub:'A side panel, any width. Edit, cover, progress, settings.'},
features:{title:'What it does',sub:'X replaced the Articles editor in December 2026 and the old tools stopped working. This one is built for the new editor. It checks the page first, and if the structure does not match, it stops.'},
install:{title:'Install',sub:'Not in the Chrome Web Store yet. Load it in developer mode, four steps.',noteH:'Two things first: ',note:'importing clears whatever is already in the editor, so start a new draft if you want to keep the old one. Images go in one at a time, 1–6 seconds apart by default. Too slow? Change it in settings.',
steps:[['Download and unzip','Download the zip and unzip it somewhere permanent.'],['Open the extensions page','Go to chrome://extensions and turn on Developer mode.'],['Load it','Click "Load unpacked" and pick the unzipped folder.'],['Use it','Open an X Articles editor, click the extension icon, pick your .md, connect the image folder, hit Import.']]},
blog:{title:'Blog',sub:'How to use it, and why it works the way it does.',read:'Read',more:'Keep reading',back:'← Blog',all:'All posts',layout:'Layout',grid:'Grid',list:'List',masonry:'Masonry'},
faq:{title:'Questions',items:[['Why do I have to connect a folder?','Browsers do not let extensions read your files quietly. You approve the folder once, it remembers, and the picker opens at your .md file\'s folder after that.'],['Will images go in twice?','There is one upload path and each image is sent once. After each insert it counts, and removes extras if any show up.'],['What if X changes the editor again?','It checks the editor structure first. If it does not match, it stops and tells you. Your draft stays intact.'],['Where does my data go?','Nowhere. It all stays in your browser. Details in the privacy policy.']]},
dl2:'Download v1.0.0',
marquee:['.md in, article out','Images one at a time','1–6s random gap','You pick the cover','You click Crop','Never publishes for you','Runs locally','Stops if X redesigns'],
footer:{desc:'Markdown in, X Article out. Runs locally, collects nothing. Crop and Publish are your clicks.',notx:'v1.0.0 · Not affiliated with X Corp.',product:'Product',resources:'Resources',dlzip:'Download zip',privacy:'Privacy Policy',terms:'Terms of Service',disclaimer:'Disclaimer',fine:'Independent tool, not an X product'},
carousel:{prev:'Previous',next:'Next'}}
const zh={nav:{features:'功能',blog:'博客',shots:'截图',install:'安装',download:'下载',tag:'Markdown → X 文章'},
hero:{t1:'Markdown 写好了？',t2a:'导进 ',t2b:'X 长文',sub:'不用再一段一段复制粘贴。标题、格式、图片、封面按原文顺序进编辑器。Crop 和发布，你自己点。',dl:'下载插件 zip',steps:'安装步骤',meta:'Chrome 扩展 v1.0.0 · 免费 · 在本地跑 · 不收集数据 · 不替你发布'},
shots:{title:'长这样',sub:'侧边栏，拖多宽都行。下面是编辑、封面、进度、设置四页。'},
features:{title:'它能做什么',sub:'2026 年 12 月 X 换了编辑器，旧工具都失效了。这个是按新版重写的，导之前先检查，结构对不上就不导。'},
install:{title:'安装',sub:'还没上架商店，用开发者模式加载，四步。',noteH:'两件事先说清：',note:'导入会清空编辑器里已有的内容，旧草稿先另存。图片一张一张传，默认间隔 1–6 秒随机，嫌慢可以在设置里改。',
steps:[['下载解压','下载 zip，解压到一个固定文件夹，别删。'],['打开扩展页','地址栏输入 chrome://extensions，打开开发者模式。'],['加载','点「加载已解压的扩展程序」，选刚解压的文件夹。'],['开始用','打开 X 长文编辑页，点插件图标，选 .md，连上图片文件夹，点导入。']]},
blog:{title:'博客',sub:'用法和一些说明。',read:'阅读全文',more:'继续阅读',back:'← 博客',all:'全部文章',layout:'布局',grid:'网格',list:'列表',masonry:'瀑布流'},
faq:{title:'常见问题',items:[['图片为什么要连接文件夹？','浏览器不让插件偷偷读你的文件夹。第一次授权一次，之后它记得，弹窗直接定位到 .md 所在目录。'],['会不会每张图传两次？','只用一个上传入口，每张图只传一次。传完数一下，多了自动删掉。'],['X 再改版怎么办？','先检查编辑器结构，对不上就停下告诉你，不会把草稿导坏。'],['数据去哪了？','都在你电脑上，不收集、不上传。细节看隐私政策。']]},
dl2:'下载 v1.0.0',
marquee:['.md 直接导入','图片一张一张传','间隔 1–6 秒随机','封面自己选','Crop 自己点','不替你发布','在本地跑','X 改版就停下'],
footer:{desc:'Markdown 写好，导进 X 长文。在本地跑，不收集数据，Crop 和发布你自己点。',notx:'v1.0.0 · 与 X Corp. 无关',product:'产品',resources:'资源与协议',dlzip:'下载插件 zip',privacy:'隐私政策',terms:'服务条款',disclaimer:'免责声明',fine:'独立第三方工具，非 X 官方产品'},
carousel:{prev:'上一张',next:'下一张'}}
if(!i18n.isInitialized){i18n.use(initReactI18next).init({lng:'en',fallbackLng:'en',resources:{en:{translation:en},zh:{translation:zh}},interpolation:{escapeValue:false}})}
export function initLang(){try{const s=localStorage.getItem('md2x-lang');if(s==='zh'||s==='en')i18n.changeLanguage(s)}catch{}}
export default i18n
