
export const BASE='/md2x-articles'
export const features=[
 {en:{t:'Formatting, as written',d:'Headings, bold, lists, quotes, links. What you wrote is what goes in. Anything that cannot go in is named in the report.'},zh:{t:'格式照原样',d:'标题、粗体、列表、引用、链接，写成什么样导进去什么样。导不进去的，报告里会写明。'}},
 {en:{t:'Images, one at a time',d:'Connect the image folder and relative paths match up. One image finishes before the next starts, 1–6 seconds apart.'},zh:{t:'图片一张一张传',d:'连上图片文件夹，相对路径自动对上。一张传完再传下一张，间隔 1–6 秒随机。'}},
 {en:{t:'You pick the cover',d:'First image by default. Pick another one, or no cover at all.'},zh:{t:'封面自己选',d:'默认用第一张图。也可以换一张，或者不要封面。'}},
 {en:{t:'Checks before it imports',d:'Open the panel and it looks at the editor first. If X redesigned it and things do not match, it stops.'},zh:{t:'先检查再导',d:'打开侧边栏先看编辑器对不对。X 改版了、结构对不上，就停下，不硬传。'}},
 {en:{t:'You can see where it is',d:'Progress bar, percentage, which image it is on. Stop it whenever.'},zh:{t:'导到哪看得见',d:'进度条显示百分比和第几张图。想停随时停。'}},
 {en:{t:'Logs when it breaks',d:'Errors only by default. Copy the log and the problem is usually obvious.'},zh:{t:'出错有日志',d:'默认只显示错误。出问题复制一份日志，就能定位。'}},
]
export const shots=[
 {src:'demo-edit',en:{t:'Edit, with auto-check',d:'Draft, image matching and connection status, all on this page.'},zh:{t:'编辑与自动预检',d:'草稿、图片对上没、连上编辑器没，都在这页。'}},
 {src:'demo-cover',en:{t:'Pick a cover',d:'From the article images, or a separate file.'},zh:{t:'封面选择',d:'从文章图片里挑，或另外选一张。'}},
 {src:'demo-progress',en:{t:'Import progress',d:'Percentage, image count, seconds left to wait.'},zh:{t:'导入进度',d:'百分比、第几张图、还要等几秒。'}},
 {src:'demo-settings',en:{t:'Settings',d:'Image gap and writing speed, both adjustable.'},zh:{t:'设置',d:'图片间隔、正文速度，都能改。'}},
]
export type Post={slug:string;title:string;desc:string;date:string;img:string;body:{h?:string;p?:string;list?:string[]}[]}
export const posts:Post[]=[
{slug:'markdown-to-x-articles-guide',title:'怎么把 Markdown 导进 X 长文',desc:'连图片文件夹、选封面、导入，就这几步。',date:'2026-12-28',img:'demo-edit',body:[
{p:'X 的长文（Articles）编辑器只接受在网页里逐段粘贴，Markdown 写好的稿子搬过去，标题层级、图片位置、链接经常全乱。md2x-articles 把 Markdown 按原文顺序导入：标题、粗体、列表、引用、链接、图片、封面一次落入。'},
{h:'第一步：准备 Markdown 和图片文件夹',p:'一级标题作文章标题，## 是小节标题，图片用相对路径引用，图片说明会写进 X 的 caption 字段。把 .md 和图片文件夹放在一起，结构不用改。'},
{h:'第二步：打开编辑页，导入 .md',p:'新建 Article 草稿，点插件图标打开侧边栏，打开时自动预检。点「导入 .md」选文件，再连接图片文件夹授权——首次必须你授权一次，之后记住，弹窗定位到 Markdown 所在目录。'},
{h:'第三步：选封面',p:'默认首图作封面，也可从已匹配图片挑一张、单独选本地文件，或不用封面。封面图默认不在正文重复。'},
{h:'第四步：导入，Crop 自己点',p:'正文慢速写入，图片严格串行、间隔 1–6 秒随机。Crop 确认框由你自己点 Save，插件暂停等待。有进度条，随时停止。'},
{h:'导入后检查再发布',p:'通读标题层级、图片顺序、链接。报告逐项标明格式落入与降级。最后 Publish 你自己点，插件永不自动发布。'},
{h:'常见问题',list:['图片没匹配上：确认文件夹已连接、相对路径一致。','编辑器已有内容：导入先全删再写入，重要草稿先备份。','结构对不上：预检停下报告，不盲目上传。']}]},
{slug:'pacing-and-intervals',title:'图片为什么一张一张传',desc:'串行、间隔 1–6 秒随机，原因很简单：顺序不会乱。',date:'2026-12-28',img:'demo-settings',body:[
{p:'图片一张接一张串行落入编辑器，顺序和裁剪确认都更可控。默认串行、间隔随机且可在设置调整。'},
{h:'图片：严格串行，1–6 秒均匀随机',p:'一张落入、CROP 确认完成才下一张，绝不并行。等待是 1–6 秒均匀随机，设置可调上下限。每图只给一个上传入口赋值一次，增量大于 1 自动删多余。'},
{h:'正文：分段慢速，快慢随机',p:'按段落组写入，组间随机停顿，默认慢速。富文本粘贴保留格式，不逐字模拟打字。'},
{h:'不做的事',list:['只操作你已打开的编辑器页面。','不批量、不自动发布，Crop 自己点。','平台提示停队列；连续失败自动停止。','距上次导入不到 10 分钟再次导入弹窗提醒。']},
{h:'间隔是用户设置',p:'串行与随机间隔让顺序稳定，上下限可改。导入前确认内容与账号使用符合平台规则。'}]},
{slug:'x-articles-lexical-redesign',title:'X 改版后，旧导入工具为什么不能用了',desc:'编辑器换成 Lexical，旧工具找不到正文框了。',date:'2026-12-28',img:'demo-progress',body:[
{p:'2026 年 12 月，X 把 Articles 开放给所有账号，编辑器换成 Lexical。靠旧结构工作的导入工具失效：找不到正文框、图片传两次、格式全丢。'},
{h:'旧与新的区别',p:'旧版基于 Draft.js，工具可拿实例直写。新版 Lexical 正文是带 data-article-part="body" 的 contenteditable，标题是独立 textarea，老办法全部落空。'},
{h:'三个典型故障',list:['格式丢失：逐段纯文本被合并。连续正文合并一次富文本粘贴并逐项检测。','图片两次：两个相同媒体入口，多通道叠加重复。只保留单通道、赋值一次、增量验证。','封面找不到：入口在标题上方隐藏文件框，按结构精确定位。']},
{h:'改版保护',p:'打开先预检结构指纹，对不上停止导入并报告。导入前备份已有草稿到内存，页面错误立即停队列。'},
{h:'建议',p:'改版后先短文试导入再导长文。日志默认 ERROR，出问题复制诊断定位。'}]},
]
export const legal:Record<string,{title:string;sections:{h:string;p:string}[]}> = {
privacy:{title:'隐私政策 Privacy Policy',sections:[
{h:'一句话版本',p:'md2x-articles 在浏览器本地运行，不收集、不上传、不出售任何数据。没有账号、遥测、广告、第三方分析。Runs locally; collects, uploads and sells no data.'},
{h:'本地处理 Local processing',p:'解析、转换、图片匹配都在扩展内完成，内容只写入你已打开登录的 X Articles 编辑页。Never sent to developer or third-party servers.'},
{h:'本地存储 Local data',p:'草稿与导入记录（最近 50 条）、设置、授权文件夹句柄（IndexedDB）、运行日志（不记文章全文）。卸载或清理即删除。'},
{h:'权限 Permissions',p:'sidePanel 显示界面；storage 保存本地数据；scripting 注入自身内容脚本；x.com 站点权限定位编辑区写入。不读 cookie、密码、令牌。'},
{h:'网络 Network',p:'不向开发者服务器发请求。仅 Markdown 引用远程图片时从原链接下载（不带凭据）。生效日期 2026-12-28。'}]},
terms:{title:'服务条款 Terms of Service',sections:[
{h:'服务内容',p:'把 Markdown 写入 X Articles 编辑器的扩展。永不自动发布，Crop 与发布由你操作。'},
{h:'你的责任',p:'对内容权利与合法性负责，遵守 X 条款与法律，不发垃圾、不骚扰、不违规自动化。发布前自行检查导入结果。'},
{h:'自动化风险自担',p:'自动写入可能触发平台限流、限制或账号处置。间隔是用户可调节奏选项，不承诺检测结果，后果自担。'},
{h:'可用性与责任限制',p:'X 结构变更可能使扩展失效，不保证更新兼容。法律允许范围内不对直接间接损失负责。生效日期 2026-12-28。'}]},
disclaimer:{title:'免责声明 Disclaimer',sections:[
{h:'非官方产品',p:'独立第三方工具，与 X Corp. 无关，未经认可、赞助或背书。Not affiliated with X Corp.'},
{h:'商标',p:'X、Twitter 及相关标志是 X Corp. 商标，Markdown 是其权利人商标。提及仅说明兼容对象。名称与图标为原创。'},
{h:'无担保',p:'按「现状」提供，不担保适销性、格式保真、持续可用。导入前备份，导入会删除编辑器已有内容。'},
{h:'平台风险',p:'自动化写入可能违反平台规则导致账号限制，风险使用者自担。生效日期 2026-12-28。'}]},
}

export const postsEn:Record<string,{title:string;desc:string;body:{h?:string;p?:string;list?:string[]}[]}>={
'markdown-to-x-articles-guide':{title:'How to get Markdown into X Articles',desc:'Connect the image folder, pick a cover, import. That is most of it.',body:[
{p:'The X Articles editor expects you to paste things in by hand. Move a finished Markdown draft over that way and the headings, image positions and links usually end up scrambled. md2x-articles puts it in in order: title, formatting, images, cover.'},
{h:'1. Keep the .md and the images together',p:'The first H1 becomes the title, ## are section headings, images use relative paths, and image alt text goes into X\'s caption field. No need to rearrange your folders.'},
{h:'2. Open the editor, load the file',p:'Start a new Article draft and open the side panel. It checks the editor right away. Load your .md, then connect the image folder. You approve it once; after that it remembers, and the picker opens at the .md file\'s folder.'},
{h:'3. Pick a cover',p:'First image by default. Pick a different matched image, choose a file from disk, or skip the cover. The cover image is not repeated in the body unless you ask for it.'},
{h:'4. Import. Crop is your click',p:'Text goes in slowly, in sections. Images go one at a time, 1–6 seconds apart. When X asks you to confirm a crop, you click Save and the import waits. There is a progress bar, and a stop button.'},
{h:'Read it before you publish',p:'Check the headings, image order and links. The report lists what went in and what was downgraded. Publish is your click. The extension never publishes for you.'},
{h:'Common problems',list:['Image not matched: check the folder is connected and the relative path is right.','Editor already has content: import clears it first. Save old drafts elsewhere.','Structure does not match: the check stops the import instead of guessing.']}]},
'pacing-and-intervals':{title:'Why images go in one at a time',desc:'One at a time, 1–6 seconds apart. Simple reason: the order stays right.',body:[
{p:'Images land in the editor one after another, so the order and the crop confirmations stay manageable. The gap is random, and you can change it in settings.'},
{h:'Images: strictly one at a time, 1–6s random',p:'One image goes in, you confirm the crop, then the next. Never in parallel. The wait is a uniform random 1–6 seconds, adjustable. Each image is sent through one upload path, once, and if an extra copy appears it gets removed.'},
{h:'Text: in sections, uneven pace',p:'Paragraphs go in as groups with random pauses between them, slow by default. Rich-text paste keeps the formatting. It does not fake typing character by character.'},
{h:'What it does not do',list:['Only touches the editor page you already have open.','No bulk posting, no auto-publish. Crop is your click.','If X shows a warning, the queue stops. Repeated failures stop it too.','Importing again within 10 minutes pops a reminder first.']},
{h:'The gap is your setting',p:'Serial uploads with a random gap keep the order stable. The bounds are yours to change. Before importing, make sure your content and account use follow the platform rules.'}]},
'x-articles-lexical-redesign':{title:'X redesigned Articles. The old tools broke.',desc:'The editor moved to Lexical, and tools built for the old one cannot find the text box.',body:[
{p:'In December 2026 X opened Articles to every account and replaced the editor with Lexical. Import tools built for the old editor stopped working: no text box found, images inserted twice, formatting gone.'},
{h:'What changed',p:'The old editor was Draft.js, and tools could write into its instance directly. The new one is a Lexical contenteditable marked data-article-part="body", with the title in a separate textarea. The old tricks find nothing.'},
{h:'Three ways it broke',list:['Formatting lost: pasting paragraph by paragraph got merged. Fix: paste continuous text as one rich-text block, then check each element.','Images twice: two identical media inputs, multiple paths stacking. Fix: one path, send once, verify the count.','Cover not found: the input hides above the title. Fix: locate it by structure.']},
{h:'If X redesigns again',p:'The panel checks the editor structure when it opens. If it does not match, import stops and says so. Your existing draft is backed up in memory before importing, and a page error stops the queue.'},
{h:'Practical advice',p:'After a redesign, try a short article before a long one. Logs show errors by default; copy the diagnostics if something looks off.'}]},
}
